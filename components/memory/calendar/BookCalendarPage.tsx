"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { MobileShell } from "@/components/MobileShell";
import { PaperBackground } from "@/components/PaperBackground";
import { ensurePageForDate, getBookById, getDiaryPagesByBookId, getPagesByBookId } from "@/src/lib/memoryStorage";
import { useMemorySnapshot } from "@/src/lib/useMemoryStorage";
import { CalendarGrid } from "./CalendarGrid";
import { CalendarHeader } from "./CalendarHeader";
import { CalendarLegend } from "./CalendarLegend";
import { CalendarMonthNavigator } from "./CalendarMonthNavigator";
import { DailyEntryList } from "./DailyEntryList";
import {
  addMonths,
  buildCalendarCells,
  buildPagesByDate,
  byCreatedTimeAscending,
  byLatestUpdate,
  monthKeyFromDate,
  normalizeDate,
  todayIso
} from "./calendarUtils";

type BookCalendarPageProps = {
  bookId: string;
  initialDate?: string;
  initialPageId?: string;
};

export function BookCalendarPage({ bookId, initialDate, initialPageId }: BookCalendarPageProps) {
  const router = useRouter();
  const [snapshot] = useMemorySnapshot(() => ({
    book: getBookById(bookId),
    pages: getPagesByBookId(bookId),
    diaryPages: getDiaryPagesByBookId(bookId)
  }));
  const [hasSyncedInitialDate, setHasSyncedInitialDate] = useState(false);
  const firstDate = normalizeDate(initialDate || snapshot.diaryPages[0]?.date || todayIso());
  const [currentMonth, setCurrentMonth] = useState(() => monthKeyFromDate(firstDate));
  const [selectedDate, setSelectedDate] = useState(firstDate);
  const [showAllPages, setShowAllPages] = useState(false);

  const pagesByDate = useMemo(() => buildPagesByDate(snapshot.diaryPages), [snapshot.diaryPages]);
  const selectedPages = pagesByDate[selectedDate] ?? [];
  const allPages = useMemo(() => [...snapshot.diaryPages].sort(byCreatedTimeAscending), [snapshot.diaryPages]);
  const cells = useMemo(() => buildCalendarCells(currentMonth, pagesByDate, selectedDate), [currentMonth, pagesByDate, selectedDate]);

  useEffect(() => {
    if (hasSyncedInitialDate) {
      return;
    }

    const normalizedDate = normalizeDate(initialDate || snapshot.diaryPages[0]?.date || todayIso());
    setCurrentMonth(monthKeyFromDate(normalizedDate));
    setSelectedDate(normalizedDate);
    setHasSyncedInitialDate(true);
  }, [hasSyncedInitialDate, initialDate, snapshot.diaryPages]);

  function handleSelectDate(date: string) {
    const normalizedDate = normalizeDate(date);
    const targetPage = ensurePageForDate(bookId, normalizedDate);
    router.push(`/book/${bookId}/page/${targetPage.id}/edit`);
  }

  function handleToday() {
    const today = todayIso();
    setCurrentMonth(monthKeyFromDate(today));
    setSelectedDate(today);
    setShowAllPages(false);
  }

  function getReturnTo(date?: string) {
    return `/book/${bookId}/calendar${date ? `?date=${normalizeDate(date)}` : ""}`;
  }

  function handleBackToDiary() {
    const sourcePage = initialPageId ? snapshot.pages.find((page) => page.id === initialPageId) : undefined;
    const selectedPage = [...selectedPages].sort(byLatestUpdate)[0];
    const latestPage = snapshot.pages[snapshot.pages.length - 1];
    const targetPage = sourcePage ?? selectedPage ?? latestPage;

    if (targetPage) {
      router.push(`/book/${bookId}/page/${targetPage.id}/edit`);
      return;
    }

    router.push(`/book/${bookId}/new-page`);
  }

  if (!snapshot.book) {
    return (
      <MobileShell className="dark-wood text-ink">
        <PaperBackground variant="darkWood" className="h-[100svh] overflow-hidden">
          <div className="flex min-h-[100svh] flex-col items-center justify-center px-8 text-center text-linen">
            <p className="note-type text-[15px] leading-7 text-linen/80">找不到这本回忆书。</p>
            <Link href="/books" className="reader-back-tab caption-type mt-5">
              返回书架
            </Link>
          </div>
        </PaperBackground>
      </MobileShell>
    );
  }

  return (
    <MobileShell className="dark-wood text-ink">
      <PaperBackground variant="darkWood" className="h-[100svh] overflow-y-auto pb-6">
        <CalendarHeader
          showAllPages={showAllPages}
          onBack={handleBackToDiary}
          onToggleAllPages={() => setShowAllPages((current) => !current)}
        />

        <main className="paper-sheet relative mx-3 -mt-1 min-h-[calc(100svh-106px)] overflow-hidden rounded-b-[20px] px-0 pb-6 pt-5">
          <div className="pointer-events-none absolute inset-0 paper-texture opacity-25 mix-blend-multiply" />
          <div className="pointer-events-none absolute inset-x-4 top-4 h-px bg-[#8a6339]/18" />
          <CalendarMonthNavigator
            month={currentMonth}
            bookTitle={snapshot.book.title}
            onPrev={() => setCurrentMonth((month) => addMonths(month, -1))}
            onNext={() => setCurrentMonth((month) => addMonths(month, 1))}
            onToday={handleToday}
          />
          <CalendarGrid cells={cells} onSelectDate={handleSelectDate} />
          <CalendarLegend />
          <DailyEntryList
            selectedDate={selectedDate}
            pages={selectedPages}
            allPages={showAllPages ? [...allPages].sort(byLatestUpdate) : allPages}
            showAllPages={showAllPages}
            onOpenPage={(pageId) => router.push(`/book/${bookId}/page/${pageId}/edit`)}
            onCreateForDate={(date) =>
              router.push(
                `/book/${bookId}/page/${ensurePageForDate(bookId, normalizeDate(date)).id}/edit?returnTo=${encodeURIComponent(getReturnTo(date))}`
              )
            }
            onCreateFirstPage={() =>
              router.push(`/book/${bookId}/page/${ensurePageForDate(bookId, todayIso()).id}/edit?returnTo=${encodeURIComponent(getReturnTo())}`)
            }
          />
          <p className="caption-type relative z-10 mt-4 text-center text-[11px] text-ink-soft/75">小贴士：左右切换月份查看其他时间</p>
        </main>
      </PaperBackground>
    </MobileShell>
  );
}
