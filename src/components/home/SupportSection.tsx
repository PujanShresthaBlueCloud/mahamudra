import Link from "next/link";
import { UserPlus, HandCoins, Hammer, ArrowRight } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";

const WAYS_TO_SUPPORT = [
  {
    icon: UserPlus,
    title: "Join us",
    body: "Register for the 10-day Mahamudra retreat and experience the practice firsthand.",
    cta: "Join us",
    href: "/registration",
  },
  {
    icon: HandCoins,
    title: "Donate",
    body: "Courses run on donations alone — your gift helps a future student attend.",
    cta: "Donate",
    href: "/support-us",
  },
  {
    icon: Hammer,
    title: "Volunteer",
    body: "Offer your time in the kitchen, with transportation, or wherever it's needed.",
    cta: "Volunteer",
    href: "/registration?course=volunteer",
  },
];

export default function SupportSection() {
  return (
    <section className="mx-auto max-w-content px-6 py-16 lg:px-10 lg:py-20">
      <SectionHeading
        eyebrow="Get involved"
        title="Support Us"
        description="Help us spread the timeless teachings of Mahamudra."
      />

      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        {WAYS_TO_SUPPORT.map((way) => (
          <div
            key={way.title}
            className="flex flex-col rounded-xl2 border border-line bg-white p-7"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-saffron/10">
              <way.icon className="h-5 w-5 text-saffron" />
            </span>
            <h3 className="mt-4 font-display text-lg text-ink">{way.title}</h3>
            <p className="mt-2 flex-1 font-body text-sm leading-relaxed text-ink-soft">
              {way.body}
            </p>
            <Link
              href={way.href}
              className="mt-5 flex items-center gap-1.5 font-body text-sm font-medium text-pine hover:text-pine-light"
            >
              {way.cta}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
