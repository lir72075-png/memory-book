import { cn } from "@/lib/cn";
import type { CalendarCellData } from "./calendarUtils";

type CalendarDayCellProps = {
  cell: CalendarCellData;
  onSelect: (date: string) => void;
};

export function CalendarDayCell({ cell, onSelect }: CalendarDayCellProps) {
  const firstImage = cell.pages[0]?.images[0]?.src;
  const hasEntry = cell.pages.length > 0;
  const isWeekend = new Date(`${cell.date}T00:00:00`).getDay() % 6 === 0;

  return (
    <button
      type="button"
      onClick={() => onSelect(cell.date)}
      aria-label={`${cell.date} ${hasEntry ? `${cell.pages.length}篇日记` : "无日记"}`}
      className={cn(
        "relative h-[76px] border-b border-r border-[#8b6a45]/13 bg-[#f7ead2]/22 p-1.5 text-left transition active:scale-[0.99]",
        !cell.inCurrentMonth ? "bg-[#ead7b6]/14 text-ink-soft/38" : "",
        cell.isSelected ? "bg-[#ead19f]/52 shadow-[inset_0_0_0_1px_rgba(151,105,55,0.22)]" : ""
      )}
    >
      <span
        className={cn(
          "caption-type relative z-10 grid h-7 w-7 place-items-center rounded-full text-[17px] leading-none",
          cell.inCurrentMonth ? "text-ink" : "text-ink-soft/38",
          isWeekend && cell.inCurrentMonth ? "text-[#b86f51]" : "",
          cell.isToday && !cell.isSelected ? "shadow-[inset_0_0_0_1.5px_rgba(107,78,47,0.72)]" : "",
          cell.isSelected ? "bg-[#e0bd76]/45 font-semibold text-ink shadow-[inset_0_0_0_1px_rgba(107,78,47,0.38)]" : ""
        )}
      >
        {cell.day}
      </span>

      {firstImage ? (
        <span className="absolute left-1/2 top-[29px] z-10 block h-[30px] w-[27px] -translate-x-1/2 rotate-[-2deg] bg-[#fff8e8] p-[2px] pb-[5px] shadow-[0_3px_7px_rgba(68,45,24,0.22)]">
          <img src={firstImage} alt="" className="h-full w-full object-cover sepia-[0.12] saturate-[0.78]" />
          <span className="absolute -right-1 -top-1 h-2.5 w-4 rotate-12 bg-[#c7a06a]/45" />
        </span>
      ) : null}

      {hasEntry ? <span className="absolute bottom-2 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#7c5632]" /> : null}
    </button>
  );
}
