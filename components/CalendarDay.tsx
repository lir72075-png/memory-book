import type { CalendarDayData } from "@/data/mock";
import { cn } from "@/lib/cn";

type CalendarDayProps = {
  day: CalendarDayData;
  onClick?: () => void;
  ariaLabel?: string;
};

const markers = {
  wash: "before:bg-[#d9a08f]/45",
  flower: "before:bg-[#c7b96d]/45 after:bg-[#d6a99b]",
  tape: "before:bg-[#c19b65]/45 before:rotate-[-10deg]",
  ink: "before:bg-[#5b371e] text-linen"
};

export function CalendarDay({ day, onClick, ariaLabel }: CalendarDayProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={cn(
        "caption-type relative grid h-10 place-items-center rounded-full text-[13px] text-ink transition active:scale-95",
        day.hasEntry
          ? "before:absolute before:left-1/2 before:top-1/2 before:z-0 before:h-8 before:w-8 before:-translate-x-1/2 before:-translate-y-1/2 before:rounded-full before:content-['']"
          : "",
        day.marker ? markers[day.marker] : "",
        day.marker === "flower"
          ? "after:absolute after:right-1 after:top-1.5 after:h-2 after:w-2 after:rounded-full after:content-['']"
          : "",
        day.selected ? "font-semibold" : ""
      )}
    >
      {day.day}
    </button>
  );
}
