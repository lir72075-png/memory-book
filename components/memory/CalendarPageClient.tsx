"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar as CalendarIcon } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { CalendarDay } from "@/components/CalendarDay";
import { DriedFlower } from "@/components/DriedFlower";
import { MobileShell } from "@/components/MobileShell";
import { PaperBackground } from "@/components/PaperBackground";
import { PolaroidPhoto } from "@/components/PolaroidPhoto";
import { ensurePageForDate, getAllDiaryPages, getBooks } from "@/src/lib/memoryStorage";
import { useMemorySnapshot } from "@/src/lib/useMemoryStorage";
import type { CalendarDayData } from "@/data/mock";

const weekdays = ["日", "一", "二", "三", "四", "五", "六"];
const month = "2025-06";

export function CalendarPageClient() {
  const router = useRouter();
  const [pages] = useMemorySnapshot(getAllDiaryPages);
  const [books] = useMemorySnapshot(getBooks);
  const [selectedDate, setSelectedDate] = useState("2025-06-18");

  const pagesByDate = useMemo(() => {
    return pages.reduce<Record<string, typeof pages>>((grouped, page) => {
      if (!page.date) {
        return grouped;
      }

      grouped[page.date] = grouped[page.date] ? [...grouped[page.date], page] : [page];
      return grouped;
    }, {});
  }, [pages]);

  const calendarDays = useMemo<CalendarDayData[]>(() => {
    return Array.from({ length: 30 }, (_, index) => {
      const day = index + 1;
      const date = `${month}-${String(day).padStart(2, "0")}`;
      const hasEntry = Boolean(pagesByDate[date]?.length);

      return {
        day,
        hasEntry,
        selected: date === selectedDate,
        marker: hasEntry ? markerForDay(day) : undefined,
        image: pagesByDate[date]?.[0]?.images[0]?.src,
        excerpt: pagesByDate[date]?.[0]?.content
      };
    });
  }, [pagesByDate, selectedDate]);

  const selectedPages = pagesByDate[selectedDate] ?? [];
  const selectedPage = selectedPages[0];

  function handleDayClick(day: number) {
    const date = `${month}-${String(day).padStart(2, "0")}`;
    const dayPages = pagesByDate[date] ?? [];
    setSelectedDate(date);

    if (dayPages[0]) {
      router.push(`/book/${dayPages[0].bookId}/page/${dayPages[0].id}/edit`);
      return;
    }

    if (books[0]) {
      const page = ensurePageForDate(books[0].id, date);
      router.push(`/book/${books[0].id}/page/${page.id}/edit`);
      return;
    }

    router.push(`/editor?date=${date}`);
  }

  return (
    <MobileShell className="paper-texture text-ink">
      <PaperBackground className="h-[100svh] overflow-hidden" variant="linen">
        <header className="flex items-center justify-between px-6 pt-3">
          <h1 className="journal-heading text-[25px]">2025年6月⌄</h1>
          <button type="button" className="grid h-10 w-10 place-items-center rounded-full text-ink-soft">
            <CalendarIcon size={22} />
          </button>
        </header>

        <section className="mt-6 px-6">
          <div className="caption-type grid grid-cols-7 pb-3 text-center text-xs text-ink-soft">
            {weekdays.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-y-3">
            {calendarDays.map((day) => (
              <CalendarDay key={day.day} day={day} onClick={() => handleDayClick(day.day)} />
            ))}
          </div>
        </section>

        <section className="paper-sheet relative mx-5 mt-8 overflow-hidden rounded-[10px] bg-[#f2e2c6]/75 p-4">
          <div className="pointer-events-none absolute inset-0 paper-texture opacity-30 mix-blend-multiply" />
          <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#d7ad7b]/15 blur-xl" />
          <div className="relative z-10">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="journal-heading text-lg">{formatCalendarTitle(selectedDate)}</h2>
                <p className="caption-type text-[11px] text-ink-soft">{selectedPage?.title ?? "还没有记录"}</p>
              </div>
              <DriedFlower size="sm" tone="daisy" />
            </div>
            {selectedPage ? (
              <div className="flex gap-4">
                {selectedPage.images[0]?.src ? (
                  <PolaroidPhoto image={selectedPage.images[0].src} className="w-[92px] shrink-0" caption={selectedPage.title || "memory"} rotate="left" />
                ) : null}
                <div className="pt-1">
                  <p className="note-type text-[15px] leading-7 text-ink">{truncate(selectedPage.content)}</p>
                  <span className="caption-type mt-4 inline-flex rounded-full bg-[#d8b56f]/20 px-3 py-1 text-[10px] text-ink-soft">
                    {selectedPage.images.length}张照片
                  </span>
                </div>
              </div>
            ) : (
              <div className="paper-recess flex min-h-[108px] items-center justify-center rounded-[8px] px-6 text-center">
                <p className="caption-type text-[12px] leading-5 text-ink-soft">这一天还没有记录。点击日期可以写下新页面。</p>
              </div>
            )}
          </div>
        </section>

        <BottomNav />
      </PaperBackground>
    </MobileShell>
  );
}

function markerForDay(day: number): CalendarDayData["marker"] {
  const markers: CalendarDayData["marker"][] = ["wash", "flower", "tape", "ink"];
  return markers[day % markers.length];
}

function formatCalendarTitle(date: string) {
  const parsed = new Date(`${date}T00:00:00`);
  const weekday = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][parsed.getDay()];
  return `${parsed.getMonth() + 1}月${parsed.getDate()}日 ${weekday}`;
}

function truncate(text: string) {
  return text.length > 42 ? `${text.slice(0, 42)}...` : text;
}
