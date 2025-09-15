import PublicCollection from "@/components/publicCollection";

type PageProps = {
  params: {
    userId: string;
    category: string;
  };
};

export default async function Page({ params }: PageProps) {
  const { userId, category } = await params;
  console.log("Page params:", { userId, category });
  return <PublicCollection userId={userId} category={category} />;
}
