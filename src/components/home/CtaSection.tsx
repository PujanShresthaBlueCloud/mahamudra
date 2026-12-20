import Link from "next/link";
import { Sparkles, ArrowRight, ScrollText } from "lucide-react";

export default function CtaSection() {
  return (
    <section className="relative overflow-hidden bg-pine">
      <div
        aria-hidden
        className="absolute inset-0 bg-[url('/images/banner.webp')] bg-cover bg-center bg-fixed opacity-60"
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-pine/40" />
      <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-saffron/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-32 -right-16 h-80 w-80 rounded-full bg-pine-light/40 blur-3xl" />

      <div className="relative mx-auto max-w-content px-6 py-16 text-center lg:px-10 lg:py-20">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 font-body text-xs font-medium uppercase tracking-wide text-saffron">
          <Sparkles className="h-3.5 w-3.5" />
          Don&apos;t miss out
        </span>

        <h2 className="mx-auto mt-5 max-w-2xl font-display text-3xl font-medium text-white sm:text-4xl lg:text-5xl">
          Join the 10-day retreat
        </h2>
        <p className="mx-auto mt-4 max-w-xl font-body text-base leading-relaxed text-white/80">
          Explore Vajrayana Buddhist meditation practice, taught in the Kagyu
          Mahamudra tradition by H.E Chogyal Rinpoche.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/registration?course=mahamudra"
            className="inline-flex items-center gap-2 rounded-full bg-saffron px-7 py-3.5 font-body text-sm font-semibold text-white shadow-lg shadow-saffron/30 transition-all hover:-translate-y-0.5 hover:bg-saffron-dark hover:shadow-xl"
          >
            Register today
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/code-of-conduct"
            className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 font-body text-sm font-medium text-white transition-colors hover:border-white hover:bg-white/10"
          >
            <ScrollText className="h-4 w-4" />
            Code of conduct
          </Link>
        </div>
      </div>
    </section>
  );
}
