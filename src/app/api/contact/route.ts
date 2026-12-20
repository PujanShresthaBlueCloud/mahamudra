import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validation";
import { createContactMessage } from "@/server/services/contact.service";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyRecaptcha } from "@/lib/recaptcha";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const { allowed } = checkRateLimit(`contact:${getClientIp(request)}`, { max: 5, windowMs: 60_000 });
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests. Please try again in a minute." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const human = await verifyRecaptcha((body as { recaptchaToken?: unknown } | null)?.recaptchaToken, "contact");
  if (!human) {
    return NextResponse.json({ error: "Verification failed. Please try again." }, { status: 403 });
  }

  try {
    const contactMessage = await createContactMessage(parsed.data);
    return NextResponse.json({ contactMessage }, { status: 201 });
  } catch (err) {
    console.error("Failed to save contact message:", err);
    return NextResponse.json({ error: "Could not send your message." }, { status: 500 });
  }
}
