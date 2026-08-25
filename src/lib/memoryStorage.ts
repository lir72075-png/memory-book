import { books as mockBooks, pages as mockPages } from "@/data/mock";
import { DEFAULT_PAPER_TYPE } from "@/src/types/memory";
import type { MemoryBook, MemoryImage, MemoryPage, PaperType } from "@/src/types/memory";

export const MEMORY_STORAGE_KEY = "memory-book-mvp-v1";
export const MEMORY_STORAGE_EVENT = "memory-book-storage";
let storageReadEnabled = false;

type MemoryState = {
  books: MemoryBook[];
  pages: MemoryPage[];
};

type StartDateSourcePage = {
  id?: string;
  date?: string;
  pageNumber?: number;
  title?: string;
  content?: string;
  images?: MemoryImage[];
};

type CreateBookInput = {
  title: string;
  subtitle?: string;
  coverImage?: string;
  theme?: string;
  startDate?: string;
};

type UpdateBookInput = Partial<Omit<MemoryBook, "id" | "createdAt" | "updatedAt">>;

type CreatePageInput = {
  bookId: string;
  pageNumber?: number;
  date?: string;
  weekday?: string;
  title?: string;
  content: string;
  images?: MemoryImage[];
  paperType?: PaperType;
};

type UpdatePageInput = Partial<Omit<MemoryPage, "id" | "bookId" | "createdAt" | "updatedAt">>;

export type RecentImageEntry = {
  image: MemoryImage;
  page: MemoryPage;
  book?: MemoryBook;
};

const mockDateByPageId = new Map(mockPages.map((page) => [page.id, normalizeMemoryDate(page.date)]));
const legacySubtitleByBookId = new Map(mockBooks.map((book) => [book.id, book.subtitle]));

function now() {
  return new Date().toISOString();
}

function makeId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function normalizeMemoryDate(date: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return date;
  }

  const parts = date.match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})/);
  if (!parts) {
    return new Date().toISOString().slice(0, 10);
  }

  return `${parts[1]}-${parts[2].padStart(2, "0")}-${parts[3].padStart(2, "0")}`;
}

export function addDaysToDate(dateString: string, amount: number): string {
  const normalized = normalizeMemoryDate(dateString);
  const [year, month, day] = normalized.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + amount);

  return formatLocalDate(date);
}

export function getDaysBetweenDates(startDate: string, targetDate: string) {
  const start = getLocalDateTime(normalizeMemoryDate(startDate));
  const target = getLocalDateTime(normalizeMemoryDate(targetDate));

  return Math.round((target - start) / 86400000);
}

export function getTodayMemoryDate() {
  const date = new Date();
  return formatLocalDate(date);
}

export function getChineseWeekday(date: string) {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return undefined;
  }

  return ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][parsed.getDay()];
}

function createInitialState(): MemoryState {
  const seedTime = "2025-06-18T09:00:00.000Z";
  const pagesByBookId = mockPages.reduce<Record<string, typeof mockPages>>((groups, page) => {
    groups[page.bookId] = [...(groups[page.bookId] ?? []), page];
    return groups;
  }, {});
  const books: MemoryBook[] = mockBooks.map((book) => ({
    startDate: getStartDateFromPages(pagesByBookId[book.id] ?? [], getTodayMemoryDate()),
    id: book.id,
    title: book.title,
    subtitle: book.subtitle,
    coverImage: book.coverImage,
    theme: book.decoration,
    createdAt: seedTime,
    updatedAt: seedTime
  }));

  const pages: MemoryPage[] = mockPages.map((page) => ({
    id: page.id,
    bookId: page.bookId,
    pageNumber: page.pageNumber,
    date: normalizeMemoryDate(page.date),
    weekday: page.weekday,
    title: page.title,
    content: page.text,
    paperType: DEFAULT_PAPER_TYPE,
    images: [
      {
        id: `${page.id}-image`,
        src: page.image,
        caption: page.title,
        bookId: page.bookId,
        pageId: page.id,
        createdAt: seedTime
      }
    ],
    createdAt: seedTime,
    updatedAt: seedTime
  }));

  return normalizeState({ books, pages });
}

export function enableMemoryStorageRead() {
  storageReadEnabled = true;
}

function canReadStorage() {
  return storageReadEnabled && typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function canWriteStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readState(): MemoryState {
  const initialState = createInitialState();

  if (!canReadStorage()) {
    return initialState;
  }

  const raw = window.localStorage.getItem(MEMORY_STORAGE_KEY);
  if (!raw) {
    return initialState;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<MemoryState>;
    const rawState = {
      books: Array.isArray(parsed.books) ? parsed.books : initialState.books,
      pages: Array.isArray(parsed.pages) ? parsed.pages : initialState.pages
    };
    const migratedState = normalizeState(rawState);

    if (canWriteStorage() && hasMigrationChanged(rawState, migratedState)) {
      writeState(migratedState);
    }

    return migratedState;
  } catch {
    return initialState;
  }
}

function normalizeBooks(books: MemoryBook[], pages: MemoryPage[]) {
  const pagesByBookId = pages.reduce<Record<string, MemoryPage[]>>((groups, page) => {
    groups[page.bookId] = [...(groups[page.bookId] ?? []), page];
    return groups;
  }, {});

  return books.map((book) => ({
    ...book,
    subtitle: book.subtitle === undefined ? legacySubtitleByBookId.get(book.id) : book.subtitle,
    startDate: getStartDateFromPages(pagesByBookId[book.id] ?? [], book.startDate || getTodayMemoryDate())
  }));
}

function normalizeState(state: MemoryState): MemoryState {
  const normalizedPages = normalizePages(state.pages);
  const normalizedBooks = normalizeBooks(state.books, normalizedPages);
  const datedPages = normalizePageDatesByBookStartDate(normalizedPages, normalizedBooks);

  return {
    books: normalizedBooks,
    pages: fillMissingPhysicalPages(datedPages, normalizedBooks)
  };
}

function normalizePages(pages: MemoryPage[]) {
  return normalizeDuplicatePageNumbers(migratePages(pages)).map((page) => {
    const date = page.date ? normalizeMemoryDate(page.date) : undefined;
    const paperType = page.paperType ?? DEFAULT_PAPER_TYPE;

    return {
      id: page.id,
      bookId: page.bookId,
      pageNumber: page.pageNumber,
      date,
      weekday: date ? getChineseWeekday(date) : page.weekday,
      title: page.title ?? "",
      content: page.content ?? "",
      paperType,
      images: normalizeImagesForPage(page),
      createdAt: page.createdAt,
      updatedAt: page.updatedAt
    };
  });
}

function normalizePageDatesByBookStartDate(pages: MemoryPage[], books: MemoryBook[]) {
  const startDateByBookId = new Map(books.map((book) => [book.id, book.startDate]));

  return pages.map((page) => {
    const startDate = startDateByBookId.get(page.bookId);
    if (!startDate) {
      return page;
    }

    const date = addDaysToDate(startDate, page.pageNumber - 1);

    return {
      ...page,
      date,
      weekday: getChineseWeekday(date)
    };
  });
}

function fillMissingPhysicalPages(pages: MemoryPage[], books: MemoryBook[]) {
  const pagesByBookId = pages.reduce<Record<string, MemoryPage[]>>((groups, page) => {
    groups[page.bookId] = [...(groups[page.bookId] ?? []), page];
    return groups;
  }, {});
  const timestamp = now();
  const missingPages = books.flatMap((book) => {
    const bookPages = pagesByBookId[book.id] ?? [];
    if (bookPages.length === 0) {
      return [];
    }

    const existingPageNumbers = new Set(bookPages.map((page) => page.pageNumber));
    const highestPageNumber = bookPages.reduce((highest, page) => Math.max(highest, page.pageNumber), 0);
    const latestPaperType = [...bookPages].sort(sortByPageNumber).at(-1)?.paperType ?? DEFAULT_PAPER_TYPE;
    const pagesToAdd: MemoryPage[] = [];

    for (let pageNumber = 1; pageNumber <= highestPageNumber; pageNumber += 1) {
      if (existingPageNumbers.has(pageNumber)) {
        continue;
      }

      const date = addDaysToDate(book.startDate, pageNumber - 1);
      pagesToAdd.push({
        id: makeId("page"),
        bookId: book.id,
        pageNumber,
        date,
        weekday: getChineseWeekday(date),
        title: "",
        content: "",
        paperType: latestPaperType,
        images: [],
        createdAt: timestamp,
        updatedAt: timestamp
      });
    }

    return pagesToAdd;
  });

  return missingPages.length > 0 ? [...pages, ...missingPages] : pages;
}

function migratePages(pages: MemoryPage[]) {
  const grouped = pages.reduce<Record<string, MemoryPage[]>>((groups, page) => {
    groups[page.bookId] = [...(groups[page.bookId] ?? []), page];
    return groups;
  }, {});

  return Object.values(grouped).flatMap((bookPages) => {
    const sorted = [...bookPages].sort(compareForMigration);

    return sorted.map((page, index) => ({
      ...page,
      pageNumber: typeof page.pageNumber === "number" && Number.isFinite(page.pageNumber) ? page.pageNumber : index + 1
    }));
  });
}

function normalizeDuplicatePageNumbers(pages: MemoryPage[]) {
  const grouped = pages.reduce<Record<string, MemoryPage[]>>((groups, page) => {
    groups[page.bookId] = [...(groups[page.bookId] ?? []), page];
    return groups;
  }, {});

  return Object.values(grouped).flatMap((bookPages) => {
    const seen = new Set<number>();
    const sorted = [...bookPages].sort((a, b) => a.pageNumber - b.pageNumber || compareForMigration(a, b));
    let nextPageNumber = 1;

    return sorted.map((page) => {
      if (seen.has(page.pageNumber)) {
        while (seen.has(nextPageNumber)) {
          nextPageNumber += 1;
        }

        seen.add(nextPageNumber);
        return { ...page, pageNumber: nextPageNumber };
      }

      seen.add(page.pageNumber);
      nextPageNumber = Math.max(nextPageNumber, page.pageNumber + 1);
      return page;
    });
  });
}

function compareForMigration(a: MemoryPage, b: MemoryPage) {
  return getTime(a.createdAt) - getTime(b.createdAt) || getTime(a.updatedAt) - getTime(b.updatedAt) || a.id.localeCompare(b.id);
}

function hasMigrationChanged(before: MemoryState, after: MemoryState) {
  if (before.pages.length !== after.pages.length || before.books.length !== after.books.length) {
    return true;
  }

  const afterBookById = new Map(after.books.map((book) => [book.id, book]));
  const booksChanged = before.books.some((book) => {
    const migratedBook = afterBookById.get(book.id);

    return book.startDate !== migratedBook?.startDate || book.subtitle !== migratedBook?.subtitle;
  });

  if (booksChanged) {
    return true;
  }

  return before.pages.some((page, index) => {
    const migratedPage = after.pages[index];
    return !migratedPage || page.pageNumber !== migratedPage.pageNumber || page.date !== migratedPage.date || page.title !== migratedPage.title;
  });
}

function normalizeImagesForPage(page: MemoryPage) {
  if (!Array.isArray(page.images)) {
    return [];
  }

  return page.images.map((image) => ({
    ...image,
    bookId: image.bookId ?? page.bookId,
    pageId: image.pageId ?? page.id
  }));
}

function attachImageOwnership(images: MemoryImage[] | undefined, bookId: string, pageId: string) {
  return (images ?? []).map((image) => ({
    ...image,
    bookId,
    pageId
  }));
}

function writeState(state: MemoryState) {
  if (!canWriteStorage()) {
    return;
  }

  window.localStorage.setItem(MEMORY_STORAGE_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event(MEMORY_STORAGE_EVENT));
}

function touchBook(state: MemoryState, bookId: string, updatedAt: string) {
  state.books = state.books.map((book) => (book.id === bookId ? { ...book, updatedAt } : book));
}

export function hasDiaryContent(page: MemoryPage) {
  return Boolean(page.title.trim() || page.content.trim() || page.images.length > 0);
}

function sortByPageNumber(a: MemoryPage, b: MemoryPage) {
  return a.pageNumber - b.pageNumber || getTime(a.createdAt) - getTime(b.createdAt) || a.id.localeCompare(b.id);
}

function getNextPageNumber(pages: MemoryPage[], bookId: string) {
  const bookPages = pages.filter((page) => page.bookId === bookId);
  const highestPageNumber = bookPages.reduce((highest, page) => Math.max(highest, page.pageNumber), 0);

  return highestPageNumber + 1;
}

function getStartDateFromPages(pages: StartDateSourcePage[], fallbackDate: string) {
  const mockAnchorPages = pages
    .filter((page) => page.id && mockDateByPageId.has(page.id) && typeof page.pageNumber === "number" && Number.isFinite(page.pageNumber))
    .map((page) => ({
      ...page,
      date: mockDateByPageId.get(page.id ?? "") ?? page.date
    }));
  const contentPages = pages.filter(pageHasContentForStartDate);
  const candidatePages = mockAnchorPages.length > 0 ? mockAnchorPages : contentPages.length > 0 ? contentPages : pages;
  const datedPages = candidatePages.filter((page) => page.date);

  if (datedPages.length === 0) {
    return normalizeMemoryDate(fallbackDate);
  }

  const sorted = [...datedPages].sort((a, b) => {
    const pageNumberDiff = (a.pageNumber ?? Number.MAX_SAFE_INTEGER) - (b.pageNumber ?? Number.MAX_SAFE_INTEGER);

    return pageNumberDiff || getLocalDateTime(a.date) - getLocalDateTime(b.date);
  });

  const firstPage = sorted[0];
  const firstDate = normalizeMemoryDate(firstPage.date ?? fallbackDate);
  const pageNumber = typeof firstPage.pageNumber === "number" && Number.isFinite(firstPage.pageNumber) ? firstPage.pageNumber : 1;

  return addDaysToDate(firstDate, 1 - pageNumber);
}

function pageHasContentForStartDate(page: StartDateSourcePage) {
  return Boolean(page.title?.trim() || page.content?.trim() || (Array.isArray(page.images) && page.images.length > 0));
}

function getLocalDateTime(dateString: string | undefined) {
  if (!dateString) {
    return 0;
  }

  const [year, month, day] = normalizeMemoryDate(dateString).split("-").map(Number);
  return new Date(year, month - 1, day).getTime();
}

function formatLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getTime(value: string | undefined) {
  if (!value) {
    return 0;
  }

  const parsed = new Date(value).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function getBooks(): MemoryBook[] {
  return [...readState().books].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getBookById(bookId: string): MemoryBook | undefined {
  return readState().books.find((book) => book.id === bookId);
}

export function createBook(input: CreateBookInput): MemoryBook {
  enableMemoryStorageRead();
  const state = readState();
  const timestamp = now();
  const startDate = normalizeMemoryDate(input.startDate || getTodayMemoryDate());
  const book: MemoryBook = {
    id: makeId("book"),
    title: input.title.trim(),
    subtitle: input.subtitle?.trim() || undefined,
    coverImage: input.coverImage,
    theme: input.theme ?? "flower",
    startDate,
    createdAt: timestamp,
    updatedAt: timestamp
  };
  const firstPage: MemoryPage = {
    id: makeId("page"),
    bookId: book.id,
    pageNumber: 1,
    date: startDate,
    weekday: getChineseWeekday(startDate),
    title: "",
    content: "",
    paperType: DEFAULT_PAPER_TYPE,
    images: [],
    createdAt: timestamp,
    updatedAt: timestamp
  };

  state.books = [book, ...state.books];
  state.pages = [firstPage, ...state.pages];
  writeState(state);

  return book;
}

export function updateBook(bookId: string, input: UpdateBookInput): MemoryBook {
  enableMemoryStorageRead();
  const state = readState();
  const timestamp = now();
  let updatedBook: MemoryBook | undefined;

  state.books = state.books.map((book) => {
    if (book.id !== bookId) {
      return book;
    }

    updatedBook = {
      ...book,
      ...input,
      title: input.title?.trim() || book.title,
      subtitle: input.subtitle === undefined ? book.subtitle : input.subtitle.trim(),
      startDate: input.startDate ? normalizeMemoryDate(input.startDate) : book.startDate,
      updatedAt: timestamp
    };

    return updatedBook;
  });

  if (!updatedBook) {
    throw new Error("Book not found");
  }

  if (input.startDate) {
    state.pages = normalizePageDatesByBookStartDate(state.pages, state.books);
  }

  writeState(state);
  return updatedBook;
}

export function deleteBook(bookId: string): void {
  enableMemoryStorageRead();
  const state = readState();
  state.books = state.books.filter((book) => book.id !== bookId);
  state.pages = state.pages.filter((page) => page.bookId !== bookId);
  writeState(state);
}

export function getPagesByBookId(bookId: string): MemoryPage[] {
  return readState()
    .pages.filter((page) => page.bookId === bookId)
    .sort(sortByPageNumber);
}

export function getDiaryPagesByBookId(bookId: string): MemoryPage[] {
  return getPagesByBookId(bookId).filter(hasDiaryContent);
}

export function getAllPages(): MemoryPage[] {
  return [...readState().pages].sort((a, b) => a.bookId.localeCompare(b.bookId) || sortByPageNumber(a, b));
}

export function getAllDiaryPages(): MemoryPage[] {
  return [...readState().pages]
    .filter(hasDiaryContent)
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "") || b.updatedAt.localeCompare(a.updatedAt));
}

export function getPageById(pageId: string): MemoryPage | undefined {
  return readState().pages.find((page) => page.id === pageId);
}

export function ensurePageForDate(bookId: string, targetDate: string): MemoryPage {
  enableMemoryStorageRead();
  const state = readState();
  let book = state.books.find((item) => item.id === bookId);
  let hasStateChanged = false;

  if (!book) {
    throw new Error("Book not found");
  }

  const normalizedTargetDate = normalizeMemoryDate(targetDate);
  const initialDayOffset = getDaysBetweenDates(book.startDate, normalizedTargetDate);

  if (initialDayOffset < 0) {
    const shiftAmount = Math.abs(initialDayOffset);
    const timestamp = now();
    state.books = state.books.map((item) => (item.id === bookId ? { ...item, startDate: normalizedTargetDate, updatedAt: timestamp } : item));
    state.pages = state.pages.map((page) => (page.bookId === bookId ? { ...page, pageNumber: page.pageNumber + shiftAmount } : page));
    state.pages = normalizePageDatesByBookStartDate(state.pages, state.books);
    hasStateChanged = true;
    book = state.books.find((item) => item.id === bookId);
  }

  if (!book) {
    throw new Error("Book not found");
  }

  const dayOffset = getDaysBetweenDates(book.startDate, normalizedTargetDate);
  const targetPageNumber = dayOffset + 1;
  const finalTargetDate = addDaysToDate(book.startDate, targetPageNumber - 1);
  const bookPages = state.pages.filter((page) => page.bookId === bookId);
  const timestamp = now();
  const existingPageNumbers = new Set(bookPages.map((page) => page.pageNumber));
  const latestPaperType = [...bookPages].sort(sortByPageNumber).at(-1)?.paperType ?? DEFAULT_PAPER_TYPE;
  const pagesToAdd: MemoryPage[] = [];

  for (let pageNumber = 1; pageNumber <= targetPageNumber; pageNumber += 1) {
    if (existingPageNumbers.has(pageNumber)) {
      continue;
    }

    const date = addDaysToDate(book.startDate, pageNumber - 1);
    pagesToAdd.push({
      id: makeId("page"),
      bookId,
      pageNumber,
      date,
      weekday: getChineseWeekday(date),
      title: "",
      content: "",
      paperType: latestPaperType,
      images: [],
      createdAt: timestamp,
      updatedAt: timestamp
    });
  }

  if (pagesToAdd.length > 0) {
    state.pages = [...state.pages, ...pagesToAdd];
    touchBook(state, bookId, timestamp);
    hasStateChanged = true;
  }

  const targetPage = state.pages.find((page) => page.bookId === bookId && page.pageNumber === targetPageNumber);

  if (!targetPage) {
    throw new Error(`Unable to create page for ${finalTargetDate}`);
  }

  if (hasStateChanged) {
    writeState(state);
  }

  return targetPage;
}

export function createPage(input: CreatePageInput): MemoryPage {
  enableMemoryStorageRead();
  const state = readState();
  const timestamp = now();
  const book = state.books.find((item) => item.id === input.bookId);
  const pageNumber = input.pageNumber ?? getNextPageNumber(state.pages, input.bookId);
  const date = book ? addDaysToDate(book.startDate, pageNumber - 1) : normalizeMemoryDate(input.date || getTodayMemoryDate());
  const page: MemoryPage = {
    id: makeId("page"),
    bookId: input.bookId,
    pageNumber,
    date,
    weekday: getChineseWeekday(date),
    title: input.title?.trim() || "",
    content: input.content,
    paperType: input.paperType ?? DEFAULT_PAPER_TYPE,
    images: [],
    createdAt: timestamp,
    updatedAt: timestamp
  };
  page.images = attachImageOwnership(input.images, page.bookId, page.id);

  state.pages = [page, ...state.pages];
  touchBook(state, input.bookId, timestamp);
  writeState(state);

  return page;
}

export function updatePage(pageId: string, input: UpdatePageInput): MemoryPage {
  enableMemoryStorageRead();
  const state = readState();
  const timestamp = now();
  let updatedPage: MemoryPage | undefined;

  state.pages = state.pages.map((page) => {
    if (page.id !== pageId) {
      return page;
    }

    const book = state.books.find((item) => item.id === page.bookId);
    const pageNumber = input.pageNumber ?? page.pageNumber;
    const date = book ? addDaysToDate(book.startDate, pageNumber - 1) : input.date ? normalizeMemoryDate(input.date) : page.date;
    const weekday = date ? getChineseWeekday(date) : page.weekday;

    updatedPage = {
      ...page,
      ...input,
      pageNumber,
      date,
      weekday,
      title: input.title === undefined ? page.title : input.title.trim(),
      content: input.content ?? page.content,
      images: attachImageOwnership(input.images ?? page.images, page.bookId, page.id),
      updatedAt: timestamp
    };

    touchBook(state, page.bookId, timestamp);
    return updatedPage;
  });

  if (!updatedPage) {
    throw new Error("Page not found");
  }

  writeState(state);
  return updatedPage;
}

export function deletePage(pageId: string): void {
  enableMemoryStorageRead();
  const state = readState();
  const page = state.pages.find((item) => item.id === pageId);
  state.pages = state.pages.filter((item) => item.id !== pageId);
  if (page) {
    touchBook(state, page.bookId, now());
  }
  writeState(state);
}

export function getRecentImages(limit = 4): MemoryImage[] {
  return getRecentImageEntries(limit).map((entry) => entry.image);
}

export function getRecentImageEntries(limit = 4): RecentImageEntry[] {
  const state = readState();
  const entries = state.pages.filter(hasDiaryContent).flatMap((page) =>
    page.images.map((image) => ({
      image,
      page,
      book: state.books.find((book) => book.id === (image.bookId ?? page.bookId))
    }))
  );

  return entries.sort((a, b) => b.image.createdAt.localeCompare(a.image.createdAt)).slice(0, limit);
}

export function clearMemoryStorage() {
  if (!canWriteStorage()) {
    return;
  }

  window.localStorage.removeItem(MEMORY_STORAGE_KEY);
  window.dispatchEvent(new Event(MEMORY_STORAGE_EVENT));
}
