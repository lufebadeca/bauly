// lib/firebase/profileService.ts
import { db } from "./client";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { User } from "@supabase/supabase-js";
import { UserProfile } from "./types";

// Sincronizar perfil de usuario al iniciar sesión
export async function syncUserProfile(user: User): Promise<UserProfile> {
  if (!user?.id) throw new Error("Usuario no válido");

  const userRef = doc(db, "users", user.id);
  const userDoc = await getDoc(userRef);

  const userProfile: UserProfile = {
    id: user.id,
    displayName: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Usuario',
    photoURL: user.user_metadata?.avatar_url || user.user_metadata?.picture,
    lastSeen: new Date().toISOString(),
  };

  if (!userDoc.exists()) {
    // Crear perfil si no existe
    await setDoc(userRef, {
      ...userProfile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    // Actualizar última vez visto
    await setDoc(
      userRef,
      {
        ...userProfile,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  }

  return userProfile;
}

// Obtener perfil de usuario
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const userRef = doc(db, "users", userId);
  const userDoc = await getDoc(userRef);
  return userDoc.exists() ? (userDoc.data() as UserProfile) : null;
}