"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { btnGhost, btnPrimary, inputCls } from "@/components/ui";
import { selectCls } from "@/components/data-toolbar";
import { useToast } from "@/components/toast";
import { apiSend } from "@/lib/api";
import { qk } from "@/lib/queries";
import type { Unit } from "@/lib/types";

export default function AddUnitForm({
  buildings,
  onClose,
}: {
  buildings: string[];
  onClose: () => void;
}) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [newBuilding, setNewBuilding] = useState(false);

  const create = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      apiSend<Unit>("/api/units", "POST", body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.units });
      toast.success("Unit added.");
      onClose();
    },
    onError: (err: Error) => setError(err.message),
  });

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const buildingChoice = String(form.get("buildingChoice") ?? "");
    const building = newBuilding
      ? String(form.get("newBuildingName") ?? "").trim()
      : buildingChoice;
    if (!building) {
      setError("Choose a building or enter a new one.");
      return;
    }
    create.mutate({
      building,
      floor: Number(form.get("floor")),
      number: form.get("number"),
      type: form.get("type"),
      squareMeters: Number(form.get("squareMeters")),
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 rounded-xl border border-gold/30 bg-sand/50 p-5"
    >
      <h3 className="mb-4 text-sm font-semibold text-ink">Add unit</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <label className="text-xs font-medium text-taupe">
          Building
          <select
            name="buildingChoice"
            value={newBuilding ? "__new__" : undefined}
            onChange={(e) => setNewBuilding(e.target.value === "__new__")}
            className={selectCls}
            required={!newBuilding}
          >
            {buildings.map((b) => (
              <option key={b} value={b}>
                Building {b}
              </option>
            ))}
            <option value="__new__">+ Add a new building…</option>
          </select>
        </label>
        {newBuilding && (
          <label className="text-xs font-medium text-taupe">
            New building name
            <input
              name="newBuildingName"
              required
              autoFocus
              className={inputCls}
              placeholder="C"
            />
          </label>
        )}
        <label className="text-xs font-medium text-taupe">
          Unit number
          <input
            name="number"
            required
            className={inputCls}
            placeholder="109"
          />
        </label>
        <label className="text-xs font-medium text-taupe">
          Floor
          <input
            name="floor"
            type="number"
            min={0}
            required
            className={inputCls}
            placeholder="1"
          />
        </label>
        <label className="text-xs font-medium text-taupe">
          Type
          <input name="type" required className={inputCls} placeholder="2B" />
        </label>
        <label className="text-xs font-medium text-taupe">
          Area (m²)
          <input
            name="squareMeters"
            type="number"
            min={1}
            required
            className={inputCls}
            placeholder="72"
          />
        </label>
      </div>
      {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
      <div className="mt-4 flex gap-2">
        <button type="submit" disabled={create.isPending} className={btnPrimary}>
          {create.isPending ? "Saving…" : "Add unit"}
        </button>
        <button type="button" onClick={onClose} className={btnGhost}>
          Cancel
        </button>
      </div>
    </form>
  );
}
