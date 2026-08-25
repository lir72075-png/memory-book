import { MemoryPageEditor } from "@/components/memory/MemoryPageEditor";

type EditorPageProps = {
  searchParams?: {
    bookId?: string;
    date?: string;
  };
};

export default function EditorPage({ searchParams }: EditorPageProps) {
  return <MemoryPageEditor bookId={searchParams?.bookId} initialDate={searchParams?.date} />;
}
