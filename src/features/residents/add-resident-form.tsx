"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Resident, Unit } from "@/lib/types";
import { btnGhost, btnPrimary, inputCls } from "@/components/ui";
import { useToast } from "@/components/toast";
import { apiSend } from "@/lib/api";
import { qk } from "@/lib/queries";
import AvatarUpload from "@/components/avatar-upload";

export default function AddResidentForm({
  units,
  onClose,
}: {
  units: Unit[];
  onClose: () => void;
}) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);

  const create = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      apiSend<Resident>("/api/residents", "POST", body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.residents });
      queryClient.invalidateQueries({ queryKey: qk.units });
      toast.success("Resident added.");
      onClose();
    },
    onError: (err: Error) => setError(err.message),
  });

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    create.mutate({
      firstName: form.get("firstName"),
      lastName: form.get("lastName"),
      email: form.get("email"),
      phone: form.get("phone"),
      unitId: form.get("unitId"),
      photo,
      emergencyContact: {
        name: form.get("emergencyName"),
        phone: form.get("emergencyPhone"),
      },
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 rounded-xl border border-gold/30 bg-sand/50 p-5"
    >
      <h3 className="mb-4 text-sm font-semibold text-ink">Add resident</h3>
      <div className="mb-4">
        <span className="text-xs font-medium text-taupe">Photo</span>
        <div className="mt-1">
          <AvatarUpload value={photo} onChange={setPhoto} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <label className="text-xs font-medium text-taupe">
          First name
          <input name="firstName" required className={inputCls} placeholder="Jane" />
        </label>
        <label className="text-xs font-medium text-taupe">
          Last name
          <input name="lastName" required className={inputCls} placeholder="Doe" />
        </label>
        <label className="text-xs font-medium text-taupe">
          Email
          <input
            name="email"
            type="email"
            required
            className={inputCls}
            placeholder="jane@example.com"
          />
        </label>
        <label className="text-xs font-medium text-taupe">
          Phone
          <input name="phone" required className={inputCls} placeholder="+1-555-0000" />
        </label>
        <label className="text-xs font-medium text-taupe">
          Unit
          <select name="unitId" required className={inputCls}>
            <option value="">Select unit…</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.number} ({u.type})
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-taupe">
          Emergency contact name
          <input name="emergencyName" required className={inputCls} placeholder="John Doe" />
        </label>
        <label className="text-xs font-medium text-taupe">
          Emergency contact phone
          <input name="emergencyPhone" required className={inputCls} placeholder="+1-555-1111" />
        </label>
      </div>
      {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
      <div className="mt-4 flex gap-2">
        <button type="submit" disabled={create.isPending} className={btnPrimary}>
          {create.isPending ? "Saving…" : "Add resident"}
        </button>
        <button type="button" onClick={onClose} className={btnGhost}>
          Cancel
        </button>
      </div>
    </form>
  );
}
