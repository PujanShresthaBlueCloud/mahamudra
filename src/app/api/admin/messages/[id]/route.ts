import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { messageUpdateSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { logAdminAction } from "@/lib/audit";
import { handleApiError, noStore } from "@/lib/api-helpers";
export const dynamic = "force-dynamic";
type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  try {
    const { userId, email } = await requireAdmin();
    const { id } = await params;

    const { allowed } = checkRateLimit(`messages:write:${userId}`);
    if (!allowed) return NextResponse.json({ error: "Too many requests." }, { status: 429 });

    const json = await req.json();
    const parsed = messageUpdateSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input.", details: parsed.error.flatten() }, { status: 400 });
    }
    const message = await prisma.contactMessage.update({ where: { id }, data: parsed.data });

    await logAdminAction({
      actorId: userId,
      actorEmail: email,
      action: "message.updateStatus",
      targetId: id,
      metadata: { isRead: parsed.data.isRead },
    });

    return noStore(NextResponse.json({ message }));
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  try {
    const { userId, email } = await requireAdmin();
    const { id } = await params;

    const { allowed } = checkRateLimit(`messages:write:${userId}`);
    if (!allowed) return NextResponse.json({ error: "Too many requests." }, { status: 429 });

    await prisma.contactMessage.delete({ where: { id } });
    await logAdminAction({ actorId: userId, actorEmail: email, action: "message.delete", targetId: id });

    return noStore(NextResponse.json({ success: true }));
  } catch (err) {
    return handleApiError(err);
  }
}
