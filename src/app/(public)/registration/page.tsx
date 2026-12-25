import { Suspense } from "react";
import { Clock3 } from "lucide-react";
import RegistrationForm from "@/components/forms/RegistrationForm";
import { getActivePrograms } from "@/server/services/program.service";
import type { ProgramCardData } from "@/types";

export const metadata = {
  title: "Registration — Mahamudra",
};
const FALLBACK_IMAGE = "/images/logo.png";

const DAILY_SCHEDULE = [
  { time: "4:30 am", task: "Morning wake-up bell" },
  { time: "5:00 am – 7:30 am", task: "Meditate in the hall or in your room" },
  { time: "7:30 am – 8:30 am", task: "Breakfast break" },
  { time: "8:30 am – 11:30 am", task: "Group meditation in the hall" },
  { time: "11:30 am – 1:00 pm", task: "Lunch break" },
  { time: "1:00 pm – 3:00 pm", task: "Group meditation" },
  { time: "3:00 pm – 3:30 pm", task: "Rest" },
  { time: "3:30 pm – 5:30 pm", task: "Meditate in the hall or in your room" },
  { time: "6:00 pm – 8:00 pm", task: "Discourse" },
  { time: "8:00 pm – 9:00 pm", task: "Question & answer session" },
  { time: "9:30 pm", task: "Retire to your own room — lights out" },
];
export default async function RegistrationPage() {
  const programs = await getActivePrograms();
  const programCards: ProgramCardData[] = programs.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    summary: p.summary,
    imageUrl: p.imageUrl ?? FALLBACK_IMAGE,
    location: p.location,
    durationDays: p.durationDays,
    level: p.level,
  }));

  return (
    <main className="mx-auto max-w-content px-6 py-16 lg:px-10 lg:py-20">
      <div className="flex flex-col items-start gap-3">
        {/* <span className="flex h-11 w-11 items-center justify-center rounded-full bg-saffron/10">
          <CalendarHeart className="h-5 w-5 text-saffron" />
        </span> */}
        <h1 className="font-display text-4xl font-medium text-ink sm:text-5xl">
          Register for a retreat
        </h1>
        <p className="max-w-lg font-body text-base leading-relaxed text-ink-soft">
          Please fill in your details below and choose a program. We will follow up by email within few
          business days.
        </p>  
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:items-start lg:gap-16">
        <Suspense fallback={<p>Loading registration form...</p>}>
          <RegistrationForm programs={programCards} />
        </Suspense>

        <div className="rounded-xl2 border border-line bg-white">
          <div className="flex items-center gap-3 border-b border-line px-6 py-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pine/10">
              <Clock3 className="h-4 w-4 text-pine" />
            </span>
            <div>
              <h2 className="font-display text-xl text-ink">Daily schedule</h2>
              <p className="font-body text-xs text-ink-soft">
                A typical day during the 10-day Mahamudra retreat
              </p>
            </div>
          </div>
          <div className="divide-y divide-line">
            {DAILY_SCHEDULE.map((row) => (
              <div key={row.time} className="flex flex-col gap-1 px-6 py-3.5 sm:flex-row sm:items-baseline sm:gap-4">
                <span className="font-body text-sm font-medium text-pine sm:w-44 sm:shrink-0">
                  {row.time}
                </span>
                <span className="font-body text-sm text-ink-soft">{row.task}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
