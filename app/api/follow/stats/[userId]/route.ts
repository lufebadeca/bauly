import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: { userId: string } }
) {
  const supabase = await createClient();

  const [followers, following] = await Promise.all([
    supabase
      .from('follows')
      .select('follower_id', { count: 'exact' })
      .eq('following_id', params.userId),
    supabase
      .from('follows')
      .select('following_id', { count: 'exact' })
      .eq('follower_id', params.userId)
  ]);

  return NextResponse.json({
    followersCount: followers.count || 0,
    followingCount: following.count || 0
  });
}
