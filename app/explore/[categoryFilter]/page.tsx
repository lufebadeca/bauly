// app/explore/[categoryFilter]/page.tsx
import ExplorePage from '@/components/explore'; // Assuming you have a separate ExplorePage component
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Explore',
  description: 'Explore treasures and favorite collectibles from collectors around the world',
};

interface Props {
  params: Promise<{
    categoryFilter: string;
  }>;
}

export default async function Page({ params }: Props) {
  const { categoryFilter } = await params;
  return <ExplorePage categoryFilter={categoryFilter} />;
}