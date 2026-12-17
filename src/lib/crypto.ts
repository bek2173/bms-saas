import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  scrypt,
  timingSafeEqual,
} from "node:crypto";

/*
 * Pure crypto helpers (no Next.js imports) so they can be unit-tested in a
 * plain Node environment. Sessions are HMAC-signed (tamper-proof) and
 * passwords are hashed with scrypt (memory-hard, resistant to brute force).
 */

function scryptHash(password: string, salt: string): Promise<string> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, (err, key) => {
      if (err) reject(err);
      else resolve(key.toString("hex"));
    });
  });
}

function safeEqual(a: Buffer, b: Buffer): boolean {
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Salt + scrypt hash for a new password (used for seeds and admin-set passwords). */
export async function createPasswordHash(
  password: string
): Promise<{ salt: string; passwordHash: string }> {
  const salt = randomBytes(16).toString("hex");
  return { salt, passwordHash: await scryptHash(password, salt) };
}

/** Constant-time password verification against a stored scrypt hash. */
export async function verifyPasswordHash(
  password: string,
  salt: string,
  passwordHash: string
): Promise<boolean> {
  const computed = await scryptHash(password, salt);
  return safeEqual(
    Buffer.from(computed, "hex"),
    Buffer.from(passwordHash, "hex")
  );
}

/**
 * Session tokens look like `<base64url payload>.<base64url hmac>`. The HMAC
 * makes the payload tamper-proof: a forged cookie fails verification.
 */
export function signSessionPayload(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function verifySessionToken(
  token: string,
  secret: string
): { uid: string; exp: number } | null {
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (
    !safeEqual(
      Buffer.from(sig),
      Buffer.from(signSessionPayload(payload, secret))
    )
  ) {
    return null;
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf-8")
    ) as { uid?: unknown; exp?: unknown };
    if (typeof parsed.uid !== "string" || typeof parsed.exp !== "number") {
      return null;
    }
    if (parsed.exp < Date.now()) return null;
    return { uid: parsed.uid, exp: parsed.exp };
  } catch {
    return null;
  }
}

export function createSessionToken(
  userId: string,
  ttlMs: number,
  secret: string,
  now = Date.now()
): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, exp: now + ttlMs })
  ).toString("base64url");
  return `${payload}.${signSessionPayload(payload, secret)}`;
}

/*
 * Recoverable (encrypted-at-rest) secrets. Used so a super admin can view the
 * password they set for a staff member. The ciphertext is useless without the
 * app secret, and login still verifies against the scrypt hash. Format:
 * `iv:authTag:ciphertext`, all base64.
 */

function encryptionKey(secret: string): Buffer {
  return createHash("sha256").update(secret).digest();
}

export function encryptSecret(text: string, secret: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(secret), iv);
  const enc = Buffer.concat([cipher.update(text, "utf-8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64")}:${tag.toString("base64")}:${enc.toString("base64")}`;
}

export function decryptSecret(enc: string, secret: string): string | null {
  try {
    const [ivB64, tagB64, dataB64] = enc.split(":");
    if (!ivB64 || !tagB64 || !dataB64) return null;
    const decipher = createDecipheriv(
      "aes-256-gcm",
      encryptionKey(secret),
      Buffer.from(ivB64, "base64")
    );
    decipher.setAuthTag(Buffer.from(tagB64, "base64"));
    const plain = Buffer.concat([
      decipher.update(Buffer.from(dataB64, "base64")),
      decipher.final(),
    ]);
    return plain.toString("utf-8");
  } catch {
    return null;
  }
}
