import { NextResponse } from "next/server";
import { registrationSchema } from "@/lib/validation";
import { createRegistration } from "@/server/services/registration.service";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyRecaptcha } from "@/lib/recaptcha";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const { allowed } = checkRateLimit(`registrations:${getClientIp(request)}`, { max: 5, windowMs: 60_000 });
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests. Please try again in a minute." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = registrationSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const human = await verifyRecaptcha((body as { recaptchaToken?: unknown } | null)?.recaptchaToken, "register");
  if (!human) {
    return NextResponse.json({ error: "Verification failed. Please try again." }, { status: 403 });
  }

  try {
    const registration = await createRegistration(parsed.data);
    return NextResponse.json({ registration }, { status: 201 });
  } catch (err) {
    console.error("Failed to create registration:", err);
    return NextResponse.json({ error: "Could not save your registration." }, { status: 500 });
  }
}
