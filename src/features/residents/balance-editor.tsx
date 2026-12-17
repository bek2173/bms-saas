"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { formatMoney } from "@/components/ui";
import { useToast } from "@/components/toast";
import { apiSend } from "@/lib/api";
import { qk } from "@/lib/queries";
import type { Resident } from "@/lib/types";

export default function BalanceEditor({
  residentId,
  balance,
}: {
  residentId: string;
  balance: number;
}) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(String(balance));

  const save = useMutation({
    mutationFn: (amount: number) =>
      apiSend<Resident>("/api/residents", "PATCH", {
        id: residentId,
        balance: amount,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.residents });
      queryClient.invalidateQueries({ queryKey: qk.units });
      setEditing(false);
      toast.success("Balance updated.");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const color =
    balance > 0
      ? "text-rose-600"
      : balance < 0
        ? "text-emerald-600"
        : "text-taupe";

  if (!editing) {
    return (
      <button
        onClick={() => setEditing(true)}
        className={`font-medium ${color} hover:underline`}
        title="Click to edit balance"
      >
        {formatMoney(balance)}
      </button>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5">
      <input
        type="number"
        step="0.01"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="w-24 rounded-md border border-stone-soft px-2 py-1 text-xs focus:border-gold focus:outline-none"
        autoFocus
      />
      <button
        onClick={() => save.mutate(Number(value))}
        disabled={save.isPending}
        className="rounded-md bg-emerald-deep px-2 py-1 text-xs font-medium text-white disabled:opacity-50"
      >
        Save
      </button>
      <button
        onClick={() => {
          setEditing(false);
          setValue(String(balance));
        }}
        className="rounded-md border border-stone-soft px-2 py-1 text-xs text-taupe"
      >
        Cancel
      </button>
    </span>
  );
}
