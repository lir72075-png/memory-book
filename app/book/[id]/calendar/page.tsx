import { BookCalendarPageClient } from "@/components/memory/BookCalendarPageClient";

type BookCalendarPageProps = {
  params: {
    id: string;
  };
  searchParams?: {
    date?: string;
    pageId?: string;
  };
};

export default function BookCalendarRoute({ params, searchParams }: BookCalendarPageProps) {
  return <BookCalendarPageClient bookId={params.id} initialDate={searchParams?.date} initialPageId={searchParams?.pageId} />;
}
