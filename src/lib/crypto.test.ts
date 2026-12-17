import { describe, expect, it } from "vitest";
import {
  createPasswordHash,
  createSessionToken,
  signSessionPayload,
  verifyPasswordHash,
  verifySessionToken,
} from "./crypto";

describe("password hashing", () => {
  it("hashes and verifies a password", async () => {
    const { salt, passwordHash } = await createPasswordHash("s3cret!");
    expect(salt).toHaveLength(32);
    expect(passwordHash).toHaveLength(128); // 64 bytes as hex
    expect(await verifyPasswordHash("s3cret!", salt, passwordHash)).toBe(true);
  });

  it("rejects a wrong password", async () => {
    const { salt, passwordHash } = await createPasswordHash("correct");
    expect(await verifyPasswordHash("wrong", salt, passwordHash)).toBe(false);
  });

  it("produces different salts for the same password", async () => {
    const a = await createPasswordHash("same");
    const b = await createPasswordHash("same");
    expect(a.salt).not.toBe(b.salt);
    expect(a.passwordHash).not.toBe(b.passwordHash);
  });
});

describe("session tokens", () => {
  const secret = "test-secret";

  it("round-trips a valid token", () => {
    const token = createSessionToken("u_admin", 60_000, secret);
    const parsed = verifySessionToken(token, secret);
    expect(parsed).toEqual({ uid: "u_admin", exp: expect.any(Number) });
  });

  it("rejects a tampered payload", () => {
    const token = createSessionToken("u_admin", 60_000, secret);
    const sig = token.split(".")[1];
    const swapped = Buffer.from(
      JSON.stringify({ uid: "u_other", exp: Date.now() + 60_000 })
    ).toString("base64url");
    expect(verifySessionToken(`${swapped}.${sig}`, secret)).toBeNull();
    expect(verifySessionToken(token, "different-secret")).toBeNull();
  });

  it("rejects an expired token", () => {
    const now = Date.now();
    const token = createSessionToken("u_admin", 60_000, secret, now);
    expect(verifySessionToken(token, secret)).not.toBeNull();
    // Expired 1ms ago
    const expired = createSessionToken("u_admin", -1, secret, now);
    expect(verifySessionToken(expired, secret)).toBeNull();
  });

  it("rejects malformed tokens", () => {
    expect(verifySessionToken("", secret)).toBeNull();
    expect(verifySessionToken("no-separator", secret)).toBeNull();
    expect(verifySessionToken("a.b", secret)).toBeNull();
  });

  it("signs deterministically", () => {
    expect(signSessionPayload("abc", secret)).toBe(signSessionPayload("abc", secret));
    expect(signSessionPayload("abc", secret)).not.toBe(
      signSessionPayload("abd", secret)
    );
  });
});
