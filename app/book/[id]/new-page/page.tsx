import { MemoryPageEditor } from "@/components/memory/MemoryPageEditor";

type NewPageProps = {
  params: {
    id: string;
  };
  searchParams?: {
    date?: string;
    returnTo?: string;
  };
};

export default function NewPage({ params, searchParams }: NewPageProps) {
  return (
    <MemoryPageEditor
      bookId={params.id}
      initialDate={searchParams?.date}
      returnTo={searchParams?.returnTo}
    />
  );
}
