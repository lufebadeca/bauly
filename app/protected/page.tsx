import { createClient } from "@/utils/supabase/server";
import { InfoIcon } from "lucide-react";
import { redirect } from "next/navigation";
import Dashboard from "@/components/dashboard/dashboard";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function ProtectedPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/login");
  }

  // Remove the redundant user check and redirect
  // if (user) {
  //   return redirect("/protected/profile");
  // }

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8">
      <div className="mb-8">
        <div className="bg-accent text-sm p-3 px-5 rounded-md text-foreground flex gap-3 items-center">
          {/* <InfoIcon size="16" strokeWidth={2} />
          <Dashboard /> */}
        </div>
      </div>

      <div className="flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
              Welcome to Your Dashboard
            </h2>
            <p className="mt-2 text-sm text-gray-600">Welcome back, user</p>
          </div>

          <div className="mt-8 space-y-4">
            <Button asChild className="w-full bg-[#E84E8A] hover:bg-[#D43D79]">
              <Link href="/protected/profile">View My Profile</Link>
            </Button>
            <Link href="/protected/loadPicture/4">
              <Button>Cargar Elemento</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
