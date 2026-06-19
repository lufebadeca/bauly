import { createClient } from "@/utils/supabase/server";

type GuardResult =
  | { ok: true; userId: string }
  | { ok: false; status: 401 | 403; error: string };

// Verifies the caller has a valid session and `rol === 'admin'`. Returns a
// discriminated union so route handlers can early-return with the right
// status code.
export async function requireAdmin(): Promise<GuardResult> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, status: 401, error: "Not authenticated" };
  }

  const { data: profile, error } = await supabase
    .from("usuarios")
    .select("rol")
    .eq("id", user.id)
    .single();

  if (error || profile?.rol !== "admin") {
    return { ok: false, status: 403, error: "Forbidden" };
  }

  return { ok: true, userId: user.id };
}
