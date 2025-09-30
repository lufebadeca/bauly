"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function followUser(followingId: string) {
  const supabase = await createClient();

  // Get the current user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Authentication required");
  }

  // Check if already following
  const { data: existingFollow } = await supabase
    .from("follows")
    .select()
    .eq("follower_id", user.id)
    .eq("following_id", followingId)
    .single();

  if (existingFollow) {
    throw new Error("Already following this user");
  }

  // Create follow relationship
  const { error } = await supabase.from("follows").insert({
    follower_id: user.id,
    following_id: followingId,
    created_at: new Date().toISOString(),
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath(`/profile/${followingId}`);
  revalidatePath("/explore");
  return { success: true };
}

export async function unfollowUser(followingId: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Authentication required");
  }

  const { error } = await supabase
    .from("follows")
    .delete()
    .eq("follower_id", user.id)
    .eq("following_id", followingId);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath(`/profile/${followingId}`);
  revalidatePath("/explore");
  return { success: true };
}

export async function getFollowStats(userId: string) {
  const supabase = await createClient();

  const [followers, following] = await Promise.all([
    supabase
      .from("follows")
      .select("follower_id", { count: "exact" })
      .eq("following_id", userId),
    supabase
      .from("follows")
      .select("following_id", { count: "exact" })
      .eq("follower_id", userId),
  ]);

  return {
    followersCount: followers.count || 0,
    followingCount: following.count || 0,
  };
}

export async function getFollowStatus(targetUserId: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return false;

  const { data } = await supabase
    .from("follows")
    .select()
    .eq("follower_id", user.id)
    .eq("following_id", targetUserId)
    .single();

  return !!data;
}

interface UserData {
  id: string;
  nombre: string;
  apellido: string;
  photo_profile?: string;
}

interface FollowWithUser {
  follower_id: string;
  usuarios: UserData;
}

interface FollowWithFollowing {
  following_id: string;
  usuarios: UserData;
}

export async function getFollowers(userId: string): Promise<UserData[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("follows")
    .select(
      `
      follower_id,
      usuarios!follow_follower_id_fkey (
        id,
        nombre,
        apellido,
        photo_profile
      )
    `
    )
    .eq("following_id", userId);

  if (error) throw new Error(error.message);

  const typedData = data as unknown as FollowWithUser[];
  return typedData.map((follow) => follow.usuarios);
}

export async function getFollowing(userId: string): Promise<UserData[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("follows")
    .select(
      `
      following_id,
      usuarios!follow_following_id_fkey (
        id,
        nombre,
        apellido,
        photo_profile
      )
    `
    )
    .eq("follower_id", userId);

  if (error) throw new Error(error.message);

  const typedData = data as unknown as FollowWithFollowing[];
  console.log(`📡 Fetching followers for user: ${userId}`);
  const response = await fetch(`/api/followers/${userId}`);
  console.log('Followers API response status:', response.status);
  return response.json();
  return typedData.map((follow) => follow.usuarios);
  
}
