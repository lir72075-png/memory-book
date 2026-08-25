import { CalendarDayCell } from "./CalendarDayCell";
import type { CalendarCellData } from "./calendarUtils";

type CalendarGridProps = {
  cells: CalendarCellData[];
  onSelectDate: (date: string) => void;
};

const weekdays = ["日", "一", "二", "三", "四", "五", "六"];

export function CalendarGrid({ cells, onSelectDate }: CalendarGridProps) {
  return (
    <section className="relative z-10 mt-5 px-5">
      <div className="caption-type grid grid-cols-7 pb-3 text-center text-[15px] text-ink-soft">
        {weekdays.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 overflow-hidden border-l border-t border-[#8b6a45]/13 bg-[#f3dfbe]/16 shadow-[inset_0_0_24px_rgba(118,76,37,0.05)]">
        {cells.map((cell) => (
          <CalendarDayCell key={cell.date} cell={cell} onSelect={onSelectDate} />
        ))}
      </div>
    </section>
  );
}
