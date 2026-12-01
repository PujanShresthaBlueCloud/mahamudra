import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { handleApiError, noStore } from "@/lib/api-helpers";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const { userId } = await requireAdmin();

    const { allowed } = checkRateLimit(`messages:list:${userId}`);
    if (!allowed) return NextResponse.json({ error: "Too many requests." }, { status: 429 });

    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
    });

    return noStore(NextResponse.json({ messages }));
  } catch (err) {
    return handleApiError(err);
  }
}
