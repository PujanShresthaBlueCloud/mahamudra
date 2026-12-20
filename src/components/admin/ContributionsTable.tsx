"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { ContributionFormDialog } from "./ContributionFormDialog";

export type ContributionRow = {
  id: string;
  name: string;
  email: string;
  amount: number;
  message: string | null;
  createdAt: Date;
};

const currency = new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" });

export function ContributionsTable({ initialContributions }: { initialContributions: ContributionRow[] }) {
  const [contributions, setContributions] = useState<ContributionRow[]>(initialContributions);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ContributionRow | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(contribution: ContributionRow) {
    setEditing(contribution);
    setDialogOpen(true);
  }

  function handleSaved(saved: ContributionRow) {
    setContributions((prev) => {
      const exists = prev.some((c) => c.id === saved.id);
      return exists ? prev.map((c) => (c.id === saved.id ? { ...c, ...saved } : c)) : [saved, ...prev];
    });
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this contribution? This cannot be undone.")) return;

    setDeleteError(null);
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/contributions/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete.");
      setContributions((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Failed to delete.");
    } finally {
      setDeletingId(null);
    }
  }

  const total = contributions.reduce((sum, c) => sum + c.amount, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-stone-500">
          {contributions.length} contribution(s) · {currency.format(total)} total
        </p>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Log contribution
        </Button>
      </div>

      {deleteError && <p className="text-sm text-rose-600">{deleteError}</p>}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Donor</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Note</TableHead>
            <TableHead>Received</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {contributions.map((c) => (
            <TableRow key={c.id}>
              <TableCell>
                <p className="font-medium text-stone-900">{c.name}</p>
                <p className="text-xs text-stone-500">{c.email}</p>
              </TableCell>
              <TableCell className="font-medium text-stone-900">{currency.format(c.amount)}</TableCell>
              <TableCell className="max-w-xs">
                <p className="truncate text-stone-600">{c.message || "—"}</p>
              </TableCell>
              <TableCell className="whitespace-nowrap text-stone-500">
                {new Date(c.createdAt).toLocaleDateString(undefined, { dateStyle: "medium" })}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button size="icon" variant="ghost" onClick={() => openEdit(c)} aria-label={`Edit contribution from ${c.name}`}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => handleDelete(c.id)}
                    disabled={deletingId === c.id}
                    aria-label={`Delete contribution from ${c.name}`}
                    className="hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
          {contributions.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="py-10 text-center text-stone-400">
                No contributions logged yet.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <ContributionFormDialog open={dialogOpen} onOpenChange={setDialogOpen} contribution={editing} onSaved={handleSaved} />
    </div>
  );
}
