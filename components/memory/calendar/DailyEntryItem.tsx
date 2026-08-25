import { ChevronRight } from "lucide-react";
import type { MemoryPage } from "@/src/types/memory";
import { formatEntryTime, truncateText } from "./calendarUtils";

type DailyEntryItemProps = {
  page: MemoryPage;
  onOpen: (pageId: string) => void;
};

export function DailyEntryItem({ page, onOpen }: DailyEntryItemProps) {
  const firstImage = page.images[0]?.src;

  return (
    <button
      type="button"
      onClick={() => onOpen(page.id)}
      aria-label={`打开 ${page.title || "未命名的一页"}`}
      className="grid w-full grid-cols-[58px_1fr_18px] items-center gap-3 border-t border-[#8a6339]/14 py-3 text-left"
    >
      <span className="block h-[50px] w-[50px] bg-[#fff8e8] p-1 shadow-[0_3px_8px_rgba(68,45,24,0.16)]">
        {firstImage ? (
          <img src={firstImage} alt="" className="h-full w-full object-cover sepia-[0.12] saturate-[0.78]" />
        ) : (
          <span className="block h-full w-full bg-[#ead7b6]/75 paper-texture" />
        )}
      </span>
      <span className="min-w-0">
        <span className="caption-type mb-1 block text-[12px] text-ink-soft">{formatEntryTime(page.createdAt)}</span>
        <span className="journal-heading block truncate text-[16px] leading-5 text-ink">{page.title || "未命名的一页"}</span>
        <span className="note-type mt-1 block overflow-hidden text-[13px] leading-5 text-ink-soft [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical]">
          {truncateText(page.content || "还没有正文")}
        </span>
      </span>
      <ChevronRight size={19} className="text-ink-soft" />
    </button>
  );
}
