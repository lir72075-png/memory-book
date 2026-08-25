import { BookOpen, ChevronLeft } from "lucide-react";

type CalendarHeaderProps = {
  showAllPages: boolean;
  onBack: () => void;
  onToggleAllPages: () => void;
};

export function CalendarHeader({ showAllPages, onBack, onToggleAllPages }: CalendarHeaderProps) {
  return (
    <header className="relative z-20 mx-3 pt-3">
      <div className="relative min-h-[76px] rounded-t-[20px] bg-[#5a3924] px-5 py-4 shadow-[inset_0_0_0_1px_rgba(255,236,197,0.08),0_18px_34px_rgba(30,16,8,0.2)]">
        <div className="pointer-events-none absolute inset-0 rounded-t-[20px] wood-texture opacity-70" />
        <div className="relative z-10 flex items-center justify-between">
          <button type="button" onClick={onBack} className="reader-back-tab caption-type text-[12px]" aria-label="返回">
            <ChevronLeft size={18} />
            <span>返回</span>
          </button>
          <button
            type="button"
            onClick={onToggleAllPages}
            className="reader-bookmark-strip caption-type min-h-[34px] text-[12px]"
            aria-pressed={showAllPages}
          >
            <BookOpen size={17} />
            <span>全部页面</span>
          </button>
        </div>
      </div>
    </header>
  );
}
