import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { formatMonthTitle } from "./calendarUtils";

type CalendarMonthNavigatorProps = {
  month: string;
  bookTitle: string;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
};

export function CalendarMonthNavigator({ month, bookTitle, onPrev, onNext, onToday }: CalendarMonthNavigatorProps) {
  return (
    <div className="relative z-10 px-5">
      <div className="flex items-start justify-between gap-2">
        <button type="button" onClick={onPrev} className="grid h-10 w-9 shrink-0 place-items-center rounded-full text-ink-soft" aria-label="上个月">
          <ChevronLeft size={26} strokeWidth={1.7} />
        </button>
        <div className="min-w-0 flex-1 text-center">
          <h1 className="text-[30px] font-medium leading-[1.2] tracking-normal text-ink">{formatMonthTitle(month)}</h1>
          <p className="mt-1 truncate text-[13px] font-normal leading-[1.4] text-[#7E6A57]/60">{bookTitle}</p>
        </div>
        <button type="button" onClick={onNext} className="grid h-10 w-9 shrink-0 place-items-center rounded-full text-ink-soft" aria-label="下个月">
          <ChevronRight size={26} strokeWidth={1.7} />
        </button>
        <button
          type="button"
          onClick={onToday}
          className="caption-type inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full bg-[#f4e6cb]/55 px-3 text-[12px] text-ink-soft shadow-[inset_0_0_0_1px_rgba(107,78,47,0.16)]"
        >
          <CalendarDays size={14} />
          <span>今天</span>
        </button>
      </div>
    </div>
  );
}
