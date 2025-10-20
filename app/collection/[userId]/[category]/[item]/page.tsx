// app/collection/[userId]/[category]/[item]/page.tsx

import PublicItem from "@/components/publicItem";

type PageProps = {
  params: Promise<{
    userId: string;
    category: string;
    item: string;
  }>;
};

export default async function Page({ params }: PageProps) {
  const { userId, category, item } = await params;
  return <PublicItem userId={userId} category={category} item={item} />;
}
