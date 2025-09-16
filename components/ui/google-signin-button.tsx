"use client";

import { Button } from "./button";
import { FaGoogle } from "react-icons/fa";
import { createClient } from "@/utils/supabase/client";

export function GoogleSignInButton() {
  const supabase = createClient();

  const handleGoogleSignIn = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) throw error;
    } catch (error) {
      console.error('Error al iniciar sesión con Google:', error);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground hover:bg-secondary"
      onClick={handleGoogleSignIn}
    >
      <FaGoogle className="h-4 w-4" />
      <span>Continuar con Google</span>
    </Button>
  );
}
