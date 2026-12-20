import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-stone px-6 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-pine/10">
        <Compass className="h-5 w-5 text-pine" strokeWidth={1.75} />
      </span>
      <h1 className="font-display text-3xl font-medium text-ink">Page not found</h1>
      <p className="max-w-sm font-body text-sm leading-relaxed text-ink-soft">
        The page you&apos;re looking for doesn&apos;t exist or may have moved.
      </p>
      <Link
        href="/"
        className="mt-2 rounded-full bg-saffron px-5 py-2.5 font-body text-sm font-medium text-white transition-colors hover:bg-saffron-dark"
      >
        Return home
      </Link>
    </div>
  );
}
