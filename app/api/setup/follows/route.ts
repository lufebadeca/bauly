import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const supabase = await createClient();

    try {
      // Crear la tabla follows
      const { error: createTableError } = await supabase
        .from('follows')
        .insert({
          follower_id: '00000000-0000-0000-0000-000000000000',
          following_id: '00000000-0000-0000-0000-000000000000',
          created_at: new Date().toISOString()
        })
        .select();

      if (createTableError && !createTableError.message.includes('duplicate key value')) {
        throw createTableError;
      }

      // Habilitar RLS
      const { error: rlsError } = await supabase.rpc('enable_rls', { table_name: 'follows' });
      if (rlsError) throw rlsError;

      // Crear políticas
      const policies = [
        {
          name: 'Users can follow others',
          definition: '(auth.uid() = follower_id)',
          operation: 'INSERT'
        },
        {
          name: 'Users can unfollow others',
          definition: '(auth.uid() = follower_id)',
          operation: 'DELETE'
        },
        {
          name: 'Anyone can read follows',
          definition: 'true',
          operation: 'SELECT'
        }
      ];

      for (const policy of policies) {
        const { error: policyError } = await supabase.rpc('create_policy', {
          table_name: 'follows',
          policy_name: policy.name,
          policy_definition: policy.definition,
          policy_operation: policy.operation
        });
        if (policyError) throw policyError;
      }

      return NextResponse.json({ success: true });
    } catch (error: any) {
      console.error('Error setting up follows table:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error in setup follows:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
