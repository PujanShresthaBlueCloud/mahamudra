import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { contributionCreateSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { logAdminAction } from "@/lib/audit";
import { handleApiError, noStore } from "@/lib/api-helpers";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { userId } = await requireAdmin();

    const { allowed } = checkRateLimit(`contributions:list:${userId}`);
    if (!allowed) return NextResponse.json({ error: "Too many requests." }, { status: 429 });

    const contributions = await prisma.contribution.findMany({
      orderBy: { createdAt: "desc" },
    });

    return noStore(NextResponse.json({ contributions }));
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId, email } = await requireAdmin();

    const { allowed } = checkRateLimit(`contributions:write:${userId}`);
    if (!allowed) return NextResponse.json({ error: "Too many requests." }, { status: 429 });

    const json = await req.json();
    const parsed = contributionCreateSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input.", details: parsed.error.flatten() }, { status: 400 });
    }

    const contribution = await prisma.contribution.create({ data: parsed.data });

    await logAdminAction({
      actorId: userId,
      actorEmail: email,
      action: "contribution.create",
      targetId: contribution.id,
    });

    return noStore(NextResponse.json({ contribution }, { status: 201 }));
  } catch (err) {
    return handleApiError(err);
  }
}
