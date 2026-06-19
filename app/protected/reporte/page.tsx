import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import ReporteClient from "./ReporteClient";

export default async function ReportePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/sign-in");
  }

  const { data: profile, error } = await supabase
    .from("usuarios")
    .select("rol")
    .eq("id", user.id)
    .single();

  // Treat any failure to confirm admin (including RLS-blocked reads) as
  // "not admin" and bounce to home rather than reveal the dashboard.
  if (error || profile?.rol !== "admin") {
    redirect("/");
  }

  return <ReporteClient />;
}
