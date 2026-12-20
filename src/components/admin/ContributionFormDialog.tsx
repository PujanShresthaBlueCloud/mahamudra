"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ContributionRow } from "./ContributionsTable";

export function ContributionFormDialog({
  open,
  onOpenChange,
  contribution,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contribution: ContributionRow | null; // null = logging a new contribution
  onSaved: (contribution: ContributionRow) => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const payload = {
      name: String(form.get("name") || ""),
      email: String(form.get("email") || ""),
      amount: Number(form.get("amount") || 0),
      message: String(form.get("message") || "") || undefined,
    };

    try {
      const url = contribution ? `/api/admin/contributions/${contribution.id}` : "/api/admin/contributions";
      const method = contribution ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save contribution.");

      onSaved(data.contribution);
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{contribution ? "Edit contribution" : "Log a contribution"}</DialogTitle>
          <DialogDescription>
            {contribution
              ? "Update the details of this contribution."
              : "Record a donation received outside the app (e.g. bank transfer)."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label htmlFor="name">Donor name</Label>
              <Input id="name" name="name" defaultValue={contribution?.name} required minLength={2} className="mt-1.5" />
            </div>

            <div className="col-span-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                defaultValue={contribution?.email}
                required
                className="mt-1.5"
              />
            </div>

            <div className="col-span-2">
              <Label htmlFor="amount">Amount (USD)</Label>
              <Input
                id="amount"
                name="amount"
                type="number"
                min={0.01}
                step="0.01"
                defaultValue={contribution?.amount}
                required
                className="mt-1.5"
              />
            </div>

            <div className="col-span-2">
              <Label htmlFor="message">Note (optional)</Label>
              <Textarea id="message" name="message" defaultValue={contribution?.message ?? ""} className="mt-1.5" />
            </div>
          </div>

          {error && <p className="text-sm text-rose-600">{error}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : contribution ? "Save changes" : "Log contribution"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
