'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';

export default function Dashboard() {

  const supabase = createClient();
  const [profile, setProfile] = useState(null);

  // Fetch user profile
  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      // 1) Obtener usuario autenticado
      const {
        data: { user },
        error: authError
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) {
        console.log('No hay usuario autenticado');
        return;
      }

      console.log('Auth user:', user);

      // 2) Traer perfil de la tabla usuarios, donde id === user.id
      const {
        data: profileData,
        error: profileError
      } = await supabase
        .from('usuarios')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileError) throw profileError;

      setProfile(profileData);
      console.log('Profile:', profileData);

    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-h1">Dashboard</h1>
    </div>
  );
}
