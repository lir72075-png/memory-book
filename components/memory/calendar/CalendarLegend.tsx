export function CalendarLegend() {
  return (
    <section className="relative z-10 mx-5 mt-5 flex items-center justify-between rounded-[3px] bg-[#ead7b6]/50 px-4 py-3 shadow-[inset_0_0_0_1px_rgba(120,85,48,0.08)]">
      <div className="caption-type flex items-center gap-4 text-[12px] text-ink-soft">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#7c5632]" />
          有日记
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-5 w-5 rounded-full shadow-[inset_0_0_0_1.5px_rgba(107,78,47,0.72)]" />
          今天
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-4 w-4 rounded-full bg-[#e0bd76]/55" />
          选中日期
        </span>
      </div>
      <span className="caption-type hidden text-[11px] text-ink-soft/70 min-[390px]:inline">点击日期查看日记</span>
    </section>
  );
}
