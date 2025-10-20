// app/profile/[userId]/page.tsx

import { getUserData } from '@/lib/supabase/server';
import PublicProfile from '@/components/publicProfile';
import StoreProfile from '@/components/StoreProfile'; 


type PageProps = {
  params: Promise<{
    userId: string;
  }>;
};

export default async function Page({ params }: PageProps) {
  const { userId} = await params;
  const userData = await getUserData(userId);

  if (userData.rol === 'tienda') {
    return <StoreProfile storeData={userData} />;
  }
  
  return <PublicProfile userId={userId} />;
}