import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: { userId: string } }
) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    return NextResponse.json(false);
  }

  const { data } = await supabase
    .from('follows')
    .select()
    .eq('follower_id', user.id)
    .eq('following_id', params.userId)
    .single();

  return NextResponse.json(!!data);
}
