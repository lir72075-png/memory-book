import { BookPageClient } from "@/components/memory/BookPageClient";

type BookPageProps = {
  params: {
    id: string;
  };
};

export default function BookPage({ params }: BookPageProps) {
  return <BookPageClient bookId={params.id} />;
}
