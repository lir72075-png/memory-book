import { normalizeMemoryDate } from "@/src/lib/memoryStorage";
import type { MemoryPage } from "@/src/types/memory";

export type CalendarCellData = {
  date: string;
  day: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  pages: MemoryPage[];
};

export function normalizeDate(value: string) {
  return normalizeMemoryDate(value);
}

export function todayIso() {
  const date = new Date();
  return toDateKey(date);
}

export function monthKeyFromDate(date: string) {
  return normalizeDate(date).slice(0, 7);
}

export function addMonths(month: string, amount: number) {
  const [year, monthNumber] = month.split("-").map(Number);
  const date = new Date(year, monthNumber - 1 + amount, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function buildPagesByDate(pages: MemoryPage[]) {
  return pages.reduce<Record<string, MemoryPage[]>>((grouped, page) => {
    if (!page.date) {
      return grouped;
    }

    const date = normalizeDate(page.date);
    grouped[date] = [...(grouped[date] ?? []), page].sort(byCreatedTimeAscending);
    return grouped;
  }, {});
}

export function buildCalendarCells(month: string, pagesByDate: Record<string, MemoryPage[]>, selectedDate: string): CalendarCellData[] {
  const [year, monthNumber] = month.split("-").map(Number);
  const monthStart = new Date(year, monthNumber - 1, 1);
  const firstCell = new Date(monthStart);
  firstCell.setDate(monthStart.getDate() - monthStart.getDay());
  const today = todayIso();

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(firstCell);
    date.setDate(firstCell.getDate() + index);
    const dateKey = toDateKey(date);

    return {
      date: dateKey,
      day: date.getDate(),
      inCurrentMonth: date.getMonth() === monthStart.getMonth(),
      isToday: dateKey === today,
      isSelected: dateKey === selectedDate,
      pages: pagesByDate[dateKey] ?? []
    };
  });
}

export function byCreatedTimeAscending(a: MemoryPage, b: MemoryPage) {
  return a.createdAt.localeCompare(b.createdAt) || a.updatedAt.localeCompare(b.updatedAt);
}

export function byLatestUpdate(a: MemoryPage, b: MemoryPage) {
  return b.updatedAt.localeCompare(a.updatedAt) || b.createdAt.localeCompare(a.createdAt);
}

export function formatMonthTitle(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  return `${year}年${monthNumber}月`;
}

export function formatDisplayDate(date: string) {
  const normalizedDate = normalizeDate(date);
  const [year, month, day] = normalizedDate.split("-");
  return `${year}.${month}.${day}`;
}

export function formatDateWithWeekday(date: string) {
  const normalizedDate = normalizeDate(date);
  return `${formatDisplayDate(normalizedDate)} ${getWeekday(normalizedDate)}`;
}

export function getWeekday(date: string) {
  const parsed = new Date(`${normalizeDate(date)}T00:00:00`);
  return ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][parsed.getDay()];
}

export function formatEntryTime(value: string) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return "--:--";
  }

  return parsed.toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
}

export function truncateText(text: string, length = 48) {
  const normalizedText = text.trim().replace(/\s+/g, " ");
  return normalizedText.length > length ? `${normalizedText.slice(0, length)}...` : normalizedText;
}

function toDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
