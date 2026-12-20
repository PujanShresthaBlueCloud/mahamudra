"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Unhandled page error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-stone px-6 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-saffron/10">
        <AlertTriangle className="h-5 w-5 text-saffron-dark" strokeWidth={1.75} />
      </span>
      <h1 className="font-display text-3xl font-medium text-ink">Something went wrong</h1>
      <p className="max-w-sm font-body text-sm leading-relaxed text-ink-soft">
        We hit an unexpected error loading this page. Please try again — if it keeps
        happening, let us know.
      </p>
      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-full bg-saffron px-5 py-2.5 font-body text-sm font-medium text-white transition-colors hover:bg-saffron-dark"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-full border border-line px-5 py-2.5 font-body text-sm font-medium text-ink transition-colors hover:border-pine hover:text-pine"
        >
          Return home
        </Link>
      </div>
    </div>
  );
}
