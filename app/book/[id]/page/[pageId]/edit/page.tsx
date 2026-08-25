import { MemoryPageEditor } from "@/components/memory/MemoryPageEditor";

type EditPageProps = {
  params: {
    id: string;
    pageId: string;
  };
  searchParams?: {
    returnTo?: string;
  };
};

export default function EditPage({ params, searchParams }: EditPageProps) {
  return <MemoryPageEditor bookId={params.id} pageId={params.pageId} returnTo={searchParams?.returnTo} />;
}
