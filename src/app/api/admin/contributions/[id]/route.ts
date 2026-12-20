import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { contributionUpdateSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { logAdminAction } from "@/lib/audit";
import { handleApiError, noStore } from "@/lib/api-helpers";
export const dynamic = "force-dynamic";
type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  try {
    const { userId, email } = await requireAdmin();
    const { id } = await params;

    const { allowed } = checkRateLimit(`contributions:write:${userId}`);
    if (!allowed) return NextResponse.json({ error: "Too many requests." }, { status: 429 });

    const json = await req.json();
    const parsed = contributionUpdateSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input.", details: parsed.error.flatten() }, { status: 400 });
    }

    const contribution = await prisma.contribution.update({ where: { id }, data: parsed.data });

    await logAdminAction({
      actorId: userId,
      actorEmail: email,
      action: "contribution.update",
      targetId: id,
      metadata: { fields: Object.keys(parsed.data) },
    });

    return noStore(NextResponse.json({ contribution }));
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  try {
    const { userId, email } = await requireAdmin();
    const { id } = await params;

    const { allowed } = checkRateLimit(`contributions:write:${userId}`);
    if (!allowed) return NextResponse.json({ error: "Too many requests." }, { status: 429 });

    await prisma.contribution.delete({ where: { id } });
    await logAdminAction({ actorId: userId, actorEmail: email, action: "contribution.delete", targetId: id });

    return noStore(NextResponse.json({ success: true }));
  } catch (err) {
    return handleApiError(err);
  }
}
