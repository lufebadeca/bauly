"use server";

import { createClient } from '@/utils/supabase/server';

export async function createFollowsTable() {
  const supabase = await createClient();

  const sql = `
    -- Crear la tabla follows si no existe
    CREATE TABLE IF NOT EXISTS follows (
      follower_id UUID NOT NULL REFERENCES usuarios(id),
      following_id UUID NOT NULL REFERENCES usuarios(id),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
      PRIMARY KEY (follower_id, following_id),
      CONSTRAINT follows_not_self CHECK (follower_id != following_id)
    );

    -- Crear índices para mejorar el rendimiento de las consultas
    CREATE INDEX IF NOT EXISTS follows_follower_id_idx ON follows(follower_id);
    CREATE INDEX IF NOT EXISTS follows_following_id_idx ON follows(following_id);

    -- Establecer políticas de seguridad RLS
    ALTER TABLE follows ENABLE ROW LEVEL SECURITY;

    -- Política para insertar: el usuario autenticado solo puede seguir a otros
    CREATE POLICY IF NOT EXISTS "Users can follow others"
    ON follows FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = follower_id);

    -- Política para eliminar: el usuario autenticado solo puede dejar de seguir a otros
    CREATE POLICY IF NOT EXISTS "Users can unfollow others"
    ON follows FOR DELETE
    TO authenticated
    USING (auth.uid() = follower_id);

    -- Política para leer: cualquier usuario autenticado puede ver quién sigue a quién
    CREATE POLICY IF NOT EXISTS "Anyone can read follows"
    ON follows FOR SELECT
    TO authenticated
    USING (true);
  `;

  const { error } = await supabase.rpc('exec_sql', { sql });
  
  if (error) {
    console.error('Error creating follows table:', error);
    throw error;
  }

  return { success: true };
}
