// app/profile/[userId]/page.tsx

import PublicProfile from '@/components/publicProfile';

type PageProps = {
  params: {
    userId: string;
  };
};

export default async function Page({ params }: PageProps) {
  const { userId } = await params;
  return <PublicProfile userId={userId} />;
}