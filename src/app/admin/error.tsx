"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Unhandled admin page error:", error);
  }, [error]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100">
        <AlertTriangle className="h-5 w-5 text-rose-600" strokeWidth={1.75} />
      </span>
      <h1 className="text-xl font-semibold text-stone-900">Something went wrong</h1>
      <p className="max-w-sm text-sm text-stone-600">
        This page hit an unexpected error loading its data. Try again, or head back to
        the dashboard.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700"
      >
        Try again
      </button>
    </main>
  );
}
