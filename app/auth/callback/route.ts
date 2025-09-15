import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next") || "/";
  const origin = requestUrl.origin;

  console.log(
    "[AUTH_CALLBACK] Iniciando callback con código:",
    code ? "código recibido" : "sin código"
  );

  if (!code) {
    console.error(
      "[AUTH_CALLBACK] Error: No se recibió código de autenticación"
    );
    return NextResponse.redirect(
      `${origin}/sign-in?error=No se pudo autenticar con Google`
    );
  }

  try {
    const supabase = await createClient();
    console.log("[AUTH_CALLBACK] Intercambiando código por sesión...");
    const {
      data: { user },
      error,
    } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      console.error(
        "[AUTH_CALLBACK] Error al intercambiar código por sesión:",
        error
      );
      throw error;
    }

    console.log("[AUTH_CALLBACK] Usuario autenticado:", user?.id);

    // Verificar si el usuario tiene un perfil en la base de datos
    if (user) {
      console.log("[AUTH_CALLBACK] Verificando perfil en la base de datos...");
      const { data: profile, error: profileError } = await supabase
        .from("usuarios")
        .select("id")
        .eq("id", user.id)
        .single();

      console.log("[AUTH_CALLBACK] Resultado de búsqueda de perfil:", {
        profile,
        profileError,
      });

      // Si el usuario no tiene perfil, crearlo
      if (!profile && profileError?.code === "PGRST116") {
        // PGRST116 es el código para "no se encontraron resultados"
        console.log("[AUTH_CALLBACK] Creando nuevo perfil de usuario...");
        const now = new Date().toISOString();
        const nameParts = (
          user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          ""
        ).split(" ");
        const nombre = nameParts[0] || "Usuario";
        const apellido =
          nameParts.length > 1 ? nameParts.slice(1).join(" ") : "";

        console.log("[AUTH_CALLBACK] Datos del nuevo perfil:", {
          id: user.id,
          nombre,
          apellido,
          email: user.email,
          photo_profile:
            user.user_metadata?.picture || user.user_metadata?.photo_profile,
        });

        const { data: newProfile, error: upsertError } = await supabase
          .from("usuarios")
          .insert({
            id: user.id,
            nombre: nombre,
            apellido: apellido,
            email: user.email || "",
            photo_profile:
              user.user_metadata?.picture ||
              user.user_metadata?.photo_profile ||
              null,
            photo_banner: null,
            bio: "",
            fecha_creacion: now,
            fecha_actualizacion: now,
            genero: "",
            fecha_nacimiento: null,
            pais: "",
            ciudad: "",
            rol: "usuario",
          })
          .select()
          .single();

        if (upsertError) {
          console.error(
            "[AUTH_CALLBACK] Error al crear perfil de usuario:",
            upsertError
          );
        } else {
          console.log(
            "[AUTH_CALLBACK] Perfil de usuario creado exitosamente:",
            newProfile
          );
        }
      } else if (profile) {
        console.log("[AUTH_CALLBACK] El perfil ya existe:", profile);
      }
    }

    console.log("[AUTH_CALLBACK] Redirigiendo a:", next);
    return NextResponse.redirect(new URL(next, origin));
  } catch (error) {
    console.error("[AUTH_CALLBACK] Error en la autenticación:", error);
    return NextResponse.redirect(
      `${origin}/sign-in?error=Error al iniciar sesión con Google. Por favor, inténtalo de nuevo.`
    );
  }
}
