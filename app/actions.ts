"use server";

import { encodedRedirect } from "@/utils/utils";
import { createClient } from "@/utils/supabase/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export const signUpAction = async (formData: FormData) => {
  const nombre = formData.get("name")?.toString() || "";
  const apellido = formData.get("lastName")?.toString() || "";
  const email = formData.get("email")?.toString() || "";
  const password = formData.get("password")?.toString() || "";

  const supabase = await createClient();
  const origin = (await headers()).get("origin");

  // First, create the auth user
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback`,
      data: {
        full_name: `${nombre} ${apellido}`,
      }
    },
  });

  if (authError) {
    console.error(authError.code + " " + authError.message);
    return encodedRedirect("error", "/sign-up", authError.message);
  }

  // Sign in immediately after signup
  if (authData.user) {
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      console.error("Sign in error:", signInError);
      return encodedRedirect("error", "/sign-up", "Account created but couldn't sign in automatically. Please try signing in manually.");
    }
    // Now that we're authenticated, store additional user data
    const { error: profileError } = await supabase
      .from('usuarios')
      .insert({
        id: authData.user.id,
        nombre,
        apellido,
        email,
      });


    if (profileError) {
      console.error("Profile creation error:", profileError);
      return encodedRedirect(
        "success",
        "/sign-up",
        "Account created! Please check your email for verification. Note: Some profile data may need to be re-entered.",
      );
    }
  }
  return encodedRedirect(
    "success",
    `/profile/${authData?.user?.id}`,
    "Thanks for signing up! Please check your email for a verification link.",
  );
}


export const signInAction = async (formData: FormData) => {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const supabase = await createClient();

  const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError) {
    return encodedRedirect("error", "/sign-in", signInError.message);
  }

  // Actualizar el contador de inicios de sesión
  try {
    const userId = authData.user?.id;
    console.log(`[DEBUG] Usuario autenticado con ID: ${userId}`);

    if (userId) {
      // Verificar si ya existe una entrada en estadísticas para este usuario
      const { data: stats, error: statsError } = await supabase
        .from('estadisticas_usuario')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (statsError) {
        console.error('[ERROR] Error al buscar estadísticas del usuario:', statsError);
      }

      if (stats) {
        const nuevosInicios = (stats.inicios_sesion || 0) + 1;
        console.log(`[DEBUG] Actualizando contador existente. Inicios anteriores: ${stats.inicios_sesion || 0}, Nuevo valor: ${nuevosInicios}`);

        const { error: updateError } = await supabase
          .from('estadisticas_usuario')
          .update({
            inicios_sesion: nuevosInicios,
            ultimo_inicio: new Date().toISOString()
          })
          .eq('id', stats.id);

        if (updateError) {
          console.error('[ERROR] Error al actualizar estadísticas:', updateError);
        } else {
          console.log('[DEBUG] Contador de inicios de sesión actualizado correctamente');
        }
      } else {
        console.log('[DEBUG] Creando nuevo registro de estadísticas para el usuario');
        const { error: insertError } = await supabase
          .from('estadisticas_usuario')
          .insert([{
            user_id: userId,
            inicios_sesion: 1,
            ultimo_inicio: new Date().toISOString()
          }]);

        if (insertError) {
          console.error('[ERROR] Error al crear estadísticas:', insertError);
        } else {
          console.log('[DEBUG] Nuevo registro de estadísticas creado correctamente');
        }
      }
    }
  } catch (error) {
    console.error('[ERROR] Error en el proceso de actualización de estadísticas:', error);
  }

  return redirect(`/profile/${authData?.user?.id}`);
};

export const forgotPasswordAction = async (formData: FormData) => {
  const email = formData.get("email")?.toString();
  const supabase = await createClient();
  const origin = (await headers()).get("origin");
  const callbackUrl = formData.get("callbackUrl")?.toString();

  if (!email) {
    return encodedRedirect("error", "/forgot-password", "Email is required");
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?redirect_to=/protected/reset-password`,
  });

  if (error) {
    console.error(error.message);
    return encodedRedirect(
      "error",
      "/forgot-password",
      "Could not reset password",
    );
  }

  if (callbackUrl) {
    return redirect(callbackUrl);
  }

  return encodedRedirect(
    "success",
    "/forgot-password",
    "Check your email for a link to reset your password.",
  );
};

export const resetPasswordAction = async (formData: FormData) => {
  const supabase = await createClient();

  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (!password || !confirmPassword) {
    encodedRedirect(
      "error",
      "/protected/reset-password",
      "Password and confirm password are required",
    );
  }

  if (password !== confirmPassword) {
    encodedRedirect(
      "error",
      "/protected/reset-password",
      "Passwords do not match",
    );
  }

  const { error } = await supabase.auth.updateUser({
    password: password,
  });

  if (error) {
    encodedRedirect(
      "error",
      "/protected/reset-password",
      "Password update failed",
    );
  }

  encodedRedirect("success", "/protected/reset-password", "Password updated");
};

export const signOutAction = async () => {
  const supabase = await createClient();
  await supabase.auth.signOut();
  return redirect("/");
}
