import type { MemoryPage } from "@/src/types/memory";
import { DailyEntryItem } from "./DailyEntryItem";
import { formatDateWithWeekday } from "./calendarUtils";

type DailyEntryListProps = {
  selectedDate: string;
  pages: MemoryPage[];
  allPages: MemoryPage[];
  showAllPages: boolean;
  onOpenPage: (pageId: string) => void;
  onCreateForDate: (date: string) => void;
  onCreateFirstPage: () => void;
};

export function DailyEntryList({
  selectedDate,
  pages,
  allPages,
  showAllPages,
  onOpenPage,
  onCreateForDate,
  onCreateFirstPage
}: DailyEntryListProps) {
  const visiblePages = showAllPages ? allPages : pages;
  const hasAnyPages = allPages.length > 0;

  return (
    <section className="paper-sheet relative mx-5 mt-4 overflow-hidden rounded-[8px] bg-[#f2e2c6]/82 p-4 pb-5">
      <span className="absolute left-2 top-5 bottom-5 w-2 rounded-full bg-[radial-gradient(circle,rgba(115,82,48,0.28)_0_3px,transparent_3.5px)] bg-[length:8px_22px]" />
      <div className="relative z-10 pl-5">
        <div className="mb-2 flex items-center justify-between gap-3">
          <h3 className="journal-heading rounded-[3px] bg-[#d8b56f]/34 px-3 py-1 text-[15px] leading-5 text-ink">
            {showAllPages ? "全部页面" : formatDateWithWeekday(selectedDate)}
          </h3>
          <span className="caption-type shrink-0 text-[12px] text-ink-soft">{visiblePages.length}篇日记</span>
        </div>

        {!hasAnyPages ? (
          <div className="flex min-h-[112px] flex-col items-center justify-center text-center">
            <p className="note-type text-[14px] leading-6 text-ink-soft">这本回忆书还没有记录</p>
            <button
              type="button"
              onClick={onCreateFirstPage}
              className="caption-type mt-4 rounded-full bg-[#5a3b22] px-5 py-2 text-[12px] text-[#f7ead2]"
            >
              写下第一页
            </button>
          </div>
        ) : visiblePages.length > 0 ? (
          <div>
            {visiblePages.map((page) => (
              <DailyEntryItem key={page.id} page={page} onOpen={onOpenPage} />
            ))}
          </div>
        ) : (
          <div className="flex min-h-[112px] flex-col items-center justify-center text-center">
            <p className="note-type text-[14px] leading-6 text-ink-soft">这一天还没有记录</p>
            <button
              type="button"
              onClick={() => onCreateForDate(selectedDate)}
              className="caption-type mt-4 rounded-full bg-[#5a3b22] px-5 py-2 text-[12px] text-[#f7ead2]"
            >
              写下这一天
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
