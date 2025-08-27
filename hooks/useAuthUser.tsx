// hooks/useAuthUser.ts
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client"; // Ajusta la ruta
import type { AuthProfile } from "@/types/types";

export function useAuthUser() {
  const supabase = createClient();
  const [authUser, setAuthUser] = useState<AuthProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchAuthUser = async () => {
      try {
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();

        if (!isMounted) return;

        if (error || !user) {
          setAuthUser(null);
          setError(error ?? new Error("User not found"));
        } else {
          setAuthUser(user);
        }
      } catch (err) {
        if (isMounted) {
          setError(err as Error);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchAuthUser();

    return () => {
      isMounted = false;
    };
  }, []);

  return { authUser, loading, error };
}
