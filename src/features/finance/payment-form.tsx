"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/toast";
import { apiSend } from "@/lib/api";
import { qk } from "@/lib/queries";
import type { FinanceRecord } from "@/lib/types";

export default function PaymentForm({
  month,
  remaining,
}: {
  month: string;
  remaining: number;
}) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState("");

  const pay = useMutation({
    mutationFn: (value: number) =>
      apiSend<FinanceRecord>("/api/finance", "PATCH", { month, amount: value }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.finance });
      setAmount("");
      toast.success("Payment recorded.");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    pay.mutate(Number(amount));
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
      <input
        type="number"
        min={1}
        max={Math.max(remaining, 1)}
        required
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder={`${remaining > 0 ? "$" : "paid"}`}
        disabled={remaining <= 0}
        className="w-20 rounded-md border border-stone-soft px-2 py-1 text-xs focus:border-gold focus:outline-none disabled:opacity-40"
      />
      <button
        type="submit"
        disabled={pay.isPending || remaining <= 0}
        className="rounded-md bg-emerald-deep px-2 py-1 text-xs font-medium text-white hover:bg-emerald-light disabled:opacity-40"
      >
        Pay
      </button>
    </form>
  );
}
