import { BookCalendarPage } from "./calendar/BookCalendarPage";

type BookCalendarPageClientProps = {
  bookId: string;
  initialDate?: string;
  initialPageId?: string;
};

export function BookCalendarPageClient({ bookId, initialDate, initialPageId }: BookCalendarPageClientProps) {
  return <BookCalendarPage bookId={bookId} initialDate={initialDate} initialPageId={initialPageId} />;
}
