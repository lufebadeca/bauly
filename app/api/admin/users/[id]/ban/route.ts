import { NextRequest } from "next/server";
import { requireAdmin } from "@/utils/admin-guard";
import { createAdminClient } from "@/utils/supabase/admin";

// POST → soft-ban the user. Optional body: { reason?: string }
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await requireAdmin();
  if (!guard.ok) {
    return Response.json({ error: guard.error }, { status: guard.status });
  }

  const { id } = await params;

  if (id === guard.userId) {
    return Response.json(
      { error: "Cannot ban yourself" },
      { status: 400 },
    );
  }

  let reason: string | null = null;
  try {
    const body = await req.json();
    if (typeof body?.reason === "string" && body.reason.trim()) {
      reason = body.reason.trim().slice(0, 500);
    }
  } catch {
    // No body or invalid JSON — proceed without reason.
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("usuarios")
    .update({
      banned_at: new Date().toISOString(),
      ban_reason: reason,
    })
    .eq("id", id);

  if (error) {
    console.error("Ban error:", error);
    return Response.json({ error: "Failed to ban user" }, { status: 500 });
  }

  return Response.json({ ok: true });
}

// DELETE → unban the user (clears banned_at and ban_reason).
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await requireAdmin();
  if (!guard.ok) {
    return Response.json({ error: guard.error }, { status: guard.status });
  }

  const { id } = await params;

  const admin = createAdminClient();
  const { error } = await admin
    .from("usuarios")
    .update({ banned_at: null, ban_reason: null })
    .eq("id", id);

  if (error) {
    console.error("Unban error:", error);
    return Response.json({ error: "Failed to unban user" }, { status: 500 });
  }

  return Response.json({ ok: true });
}
