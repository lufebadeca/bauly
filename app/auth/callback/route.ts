import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next") || "/";
  const origin = requestUrl.origin;

  if (!code) {
    return NextResponse.redirect(
      `${origin}/sign-in?error=No se pudo autenticar con Google`
    );
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    
    if (error) {
      console.error('Error exchanging code for session:', error);
      throw error;
    }

    // Redirigir a la página de destino después de un inicio de sesión exitoso
    return NextResponse.redirect(new URL(next, origin));
  } catch (error) {
    console.error('Error en la autenticación:', error);
    // Redirigir a la página de inicio de sesión con un mensaje de error
    return NextResponse.redirect(
      `${origin}/sign-in?error=Error al iniciar sesión con Google. Por favor, inténtalo de nuevo.`
    );
  }
}
