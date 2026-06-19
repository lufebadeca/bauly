import { NextRequest } from "next/server";
import { requireAdmin } from "@/utils/admin-guard";
import { createAdminClient } from "@/utils/supabase/admin";
import { categories } from "@/utils/categories/categories";

// Whitelist of valid category table names — guards against SQL injection
// via the dynamic `[category]` segment.
const VALID_CATEGORIES = new Set(categories.map((c) => c.name));

// DELETE → soft-delete the item (sets deleted_at).
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ category: string; id: string }> },
) {
  const guard = await requireAdmin();
  if (!guard.ok) {
    return Response.json({ error: guard.error }, { status: guard.status });
  }

  const { category, id } = await params;

  if (!VALID_CATEGORIES.has(category)) {
    return Response.json({ error: "Invalid category" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from(category)
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    console.error("Soft-delete error:", error);
    return Response.json({ error: "Failed to delete item" }, { status: 500 });
  }

  return Response.json({ ok: true });
}

// POST → restore (undelete) the item.
export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ category: string; id: string }> },
) {
  const guard = await requireAdmin();
  if (!guard.ok) {
    return Response.json({ error: guard.error }, { status: guard.status });
  }

  const { category, id } = await params;

  if (!VALID_CATEGORIES.has(category)) {
    return Response.json({ error: "Invalid category" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from(category)
    .update({ deleted_at: null })
    .eq("id", id);

  if (error) {
    console.error("Restore error:", error);
    return Response.json({ error: "Failed to restore item" }, { status: 500 });
  }

  return Response.json({ ok: true });
}
