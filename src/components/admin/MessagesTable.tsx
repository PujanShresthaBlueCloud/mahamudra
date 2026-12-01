"use client";

import { useState } from "react";
import { Mail, MailOpen, Reply, Send, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export type MessageRow = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
};

export function MessagesTable({ initialMessages }: { initialMessages: MessageRow[] }) {
  const [messages, setMessages] = useState(initialMessages);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selected, setSelected] = useState<MessageRow | null>(null);
  const [replyTo, setReplyTo] = useState<MessageRow | null>(null);
  const [replyBody, setReplyBody] = useState("");

  async function toggleRead(id: string, isRead: boolean) {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, isRead } : m)));
      setSelected((prev) => (prev?.id === id ? { ...prev, isRead } : prev));
    } catch {
      // In production, surface this with a toast component.
      alert("Failed to update message status.");
    } finally {
      setUpdatingId(null);
    }
  }

  function openMessage(m: MessageRow) {
    setSelected(m);
    if (!m.isRead) toggleRead(m.id, true);
  }

  function openReply(m: MessageRow) {
    setReplyBody("");
    setReplyTo(m);
  }

  function sendReply() {
    if (!replyTo) return;
    const subject = `Re: ${replyTo.subject}`;
    const mailto = `mailto:${encodeURIComponent(replyTo.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(replyBody)}`;
    window.location.href = mailto;
    setReplyTo(null);
  }

  async function deleteMessage(id: string) {
    if (!confirm("Delete this message? This cannot be undone.")) return;

    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      setSelected((prev) => (prev?.id === id ? null : prev));
    } catch {
      alert("Failed to delete message.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-10"></TableHead>
          <TableHead>From</TableHead>
          <TableHead>Subject</TableHead>
          <TableHead>Message</TableHead>
          <TableHead>Received</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {messages.map((m) => (
          <TableRow
            key={m.id}
            className={cn("cursor-pointer", !m.isRead && "bg-emerald-50/40")}
            onClick={() => openMessage(m)}
          >
            <TableCell onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                disabled={updatingId === m.id}
                onClick={() => toggleRead(m.id, !m.isRead)}
                title={m.isRead ? "Mark as unread" : "Mark as read"}
                className="text-stone-400 hover:text-emerald-700 disabled:opacity-50"
              >
                {m.isRead ? <MailOpen className="h-4 w-4" /> : <Mail className="h-4 w-4 text-emerald-700" />}
              </button>
            </TableCell>
            <TableCell>
              <p className={cn("font-medium text-stone-900", !m.isRead && "font-semibold")}>{m.name}</p>
              <p className="text-xs text-stone-500">{m.email}</p>
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                <span className={cn(!m.isRead && "font-semibold text-stone-900")}>{m.subject}</span>
                {!m.isRead && <Badge variant="default">New</Badge>}
              </div>
            </TableCell>
            <TableCell className="max-w-xs">
              <p className="truncate text-stone-600">{m.message}</p>
            </TableCell>
            <TableCell className="whitespace-nowrap text-stone-500">
              {new Date(m.createdAt).toLocaleString(undefined, {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </TableCell>
            <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                disabled={deletingId === m.id}
                onClick={() => deleteMessage(m.id)}
                title="Delete message"
                className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-2 py-1.5 text-xs text-stone-600 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {deletingId === m.id ? "Deleting…" : "Delete"}
              </button>
            </TableCell>
          </TableRow>
        ))}
        {messages.length === 0 && (
          <TableRow>
            <TableCell colSpan={6} className="py-10 text-center text-stone-400">
              No messages yet.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>

    <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
      <DialogContent>
        {selected && (
          <>
            <DialogHeader>
              <DialogTitle>{selected.subject}</DialogTitle>
              <DialogDescription>
                {selected.name} &lt;{selected.email}&gt; ·{" "}
                {new Date(selected.createdAt).toLocaleString(undefined, {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </DialogDescription>
            </DialogHeader>
            <p className="whitespace-pre-wrap text-sm text-stone-700">{selected.message}</p>
            <DialogFooter>
              <button
                type="button"
                onClick={() => deleteMessage(selected.id)}
                disabled={deletingId === selected.id}
                className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-3 py-1.5 text-xs text-stone-600 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {deletingId === selected.id ? "Deleting…" : "Delete"}
              </button>
              <Button type="button" size="sm" onClick={() => openReply(selected)}>
                <Reply className="mr-1.5 h-3.5 w-3.5" />
                Reply
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>

    <Dialog open={!!replyTo} onOpenChange={(open) => !open && setReplyTo(null)}>
      <DialogContent>
        {replyTo && (
          <>
            <DialogHeader>
              <DialogTitle>Reply to {replyTo.name}</DialogTitle>
              <DialogDescription>
                {replyTo.email} · Re: {replyTo.subject}
              </DialogDescription>
            </DialogHeader>
            <Textarea
              autoFocus
              rows={6}
              placeholder="Type your reply…"
              value={replyBody}
              onChange={(e) => setReplyBody(e.target.value)}
            />
            <DialogFooter>
              <Button type="button" onClick={sendReply} disabled={!replyBody.trim()}>
                <Send className="mr-1.5 h-3.5 w-3.5" />
                Send
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
    </>
  );
}
