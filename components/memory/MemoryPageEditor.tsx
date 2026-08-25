"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Check, ChevronLeft, Image as ImageIcon, Trash2 } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { NotebookPage } from "@/components/NotebookPage";
import { PaperBackground } from "@/components/PaperBackground";
import {
  addDaysToDate,
  ensurePageForDate,
  getBookById,
  getBooks,
  getChineseWeekday,
  getPageById,
  getPagesByBookId,
  getTodayMemoryDate,
  normalizeMemoryDate,
  updatePage
} from "@/src/lib/memoryStorage";
import { useMemorySnapshot } from "@/src/lib/useMemoryStorage";
import { PolaroidPhoto } from "@/src/components/memory/PolaroidPhoto";
import type { MemoryImage, MemoryPage } from "@/src/types/memory";

type MemoryPageEditorProps = {
  bookId?: string;
  pageId?: string;
  initialDate?: string;
  returnTo?: string;
};

export function MemoryPageEditor({ bookId, pageId, initialDate, returnTo }: MemoryPageEditorProps) {
  const router = useRouter();
  const [books] = useMemorySnapshot(getBooks);
  const [snapshot] = useMemorySnapshot(() => ({
    book: bookId ? getBookById(bookId) : undefined,
    page: pageId ? getPageById(pageId) : undefined,
    pages: bookId ? getPagesByBookId(bookId) : []
  }));
  const [selectedBookId, setSelectedBookId] = useState(bookId ?? "");
  const [date, setDate] = useState(normalizeMemoryDate(initialDate || getTodayMemoryDate()));
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [images, setImages] = useState<MemoryImage[]>([]);
  const [error, setError] = useState("");
  const [isReadingFiles, setIsReadingFiles] = useState(false);
  const [loadedPageId, setLoadedPageId] = useState<string | undefined>();
  const hasCreatedInitialPageRef = useRef(false);

  const weekday = getChineseWeekday(date);
  const sortedPages = useMemo(() => [...snapshot.pages].sort(compareMemoryPageOrder), [snapshot.pages]);
  const currentPage = snapshot.page;
  const previousPage = currentPage ? sortedPages.find((page) => page.pageNumber === currentPage.pageNumber - 1) : undefined;
  const nextPage = currentPage ? sortedPages.find((page) => page.pageNumber === currentPage.pageNumber + 1) : undefined;
  const totalPages = getHighestPhysicalPageNumber(sortedPages);
  const isDirty = getDirtyState({
    currentDate: date,
    currentTitle: title,
    currentContent: content,
    currentImages: images,
    page: snapshot.page,
    pageId
  });
  const pageIndicator = currentPage ? `${currentPage.pageNumber} / ${totalPages}` : "";

  useEffect(() => {
    if (!selectedBookId && books[0]) {
      setSelectedBookId(books[0].id);
    }
  }, [books, selectedBookId]);

  useEffect(() => {
    if (!snapshot.page || snapshot.page.id === loadedPageId) {
      return;
    }

    setSelectedBookId(snapshot.page.bookId);
    setDate(snapshot.page.date ?? getTodayMemoryDate());
    setTitle(snapshot.page.title);
    setContent(snapshot.page.content);
    setImages(snapshot.page.images);
    setLoadedPageId(snapshot.page.id);
  }, [loadedPageId, snapshot.page]);

  useEffect(() => {
    if (pageId || !bookId || !snapshot.book || hasCreatedInitialPageRef.current) {
      return;
    }

    hasCreatedInitialPageRef.current = true;

    try {
      const targetDate = normalizeMemoryDate(initialDate || getTodayMemoryDate());
      const newPage = ensurePageForDate(bookId, targetDate);

      const returnToQuery = returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : "";
      router.replace(`/book/${bookId}/page/${newPage.id}/edit${returnToQuery}`);
    } catch {
      hasCreatedInitialPageRef.current = false;
      setError("新页面创建失败。本地空间可能已满，请清理后再试。");
    }
  }, [bookId, initialDate, pageId, returnTo, router, snapshot.book, sortedPages]);

  async function handleImagesChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) {
      return;
    }

    setError("");
    setIsReadingFiles(true);

    try {
      const uploadedImages = await Promise.all(
        files.map(async (file) => ({
          id: makeImageId(),
          src: await readFileAsDataUrl(file),
          caption: "",
          createdAt: new Date().toISOString()
        }))
      );

      setImages((current) => [...current, ...uploadedImages]);
      event.target.value = "";
    } catch {
      setError("图片上传失败，请换一张图片试试。");
    } finally {
      setIsReadingFiles(false);
    }
  }

  function updateImageCaption(imageId: string, caption: string) {
    setImages((current) => current.map((image) => (image.id === imageId ? { ...image, caption } : image)));
  }

  function saveCurrentPage() {
    if (!pageId || !snapshot.page) {
      setError("页面还在准备中，请稍等。");
      return;
    }

    try {
      return updatePage(pageId, {
        title,
        content,
        images
      });
    } catch {
      setError("保存失败。本地空间可能已满，请减少图片后再试。");
      return undefined;
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const savedPage = saveCurrentPage();

    if (!savedPage) {
      return;
    }

    router.push(getSafeReturnTo(returnTo, savedPage.bookId) ?? `/book/${savedPage.bookId}/page/${savedPage.id}/edit`);
  }

  function saveBeforePageTurn() {
    if (!isDirty) {
      return true;
    }

    return Boolean(saveCurrentPage());
  }

  function handlePreviousPage() {
    if (!bookId || !currentPage?.date) {
      return;
    }

    if (!saveBeforePageTurn()) {
      return;
    }

    if (previousPage) {
      router.push(`/book/${bookId}/page/${previousPage.id}/edit`);
      return;
    }

    if (currentPage.pageNumber <= 1) {
      return;
    }

    const previousDate = addDaysToDate(currentPage.date, -1);
    const targetPage = ensurePageForDate(bookId, previousDate);

    router.push(`/book/${bookId}/page/${targetPage.id}/edit`);
  }

  function handleNextPage() {
    if (!bookId) {
      return;
    }

    if (nextPage) {
      if (!saveBeforePageTurn()) {
        return;
      }

      router.push(`/book/${bookId}/page/${nextPage.id}/edit`);
      return;
    }

    if (!saveBeforePageTurn()) {
      return;
    }

    if (!currentPage?.date) {
      return;
    }

    try {
      const nextDate = addDaysToDate(currentPage.date, 1);
      const newPage = ensurePageForDate(bookId, nextDate);
      router.push(`/book/${bookId}/page/${newPage.id}/edit`);
    } catch {
      setError("新页面创建失败。本地空间可能已满，请清理后再试。");
    }
  }

  if (books.length === 0) {
    return (
      <MobileShell className="paper-texture text-ink">
        <PaperBackground variant="linen" className="h-[100svh] overflow-hidden">
          <div className="flex min-h-[100svh] flex-col items-center justify-center px-8 text-center">
            <p className="note-type text-[15px] leading-7 text-ink-soft">先创建一本回忆书，再开始记录。</p>
            <Link href="/books" className="caption-type mt-5 rounded-full bg-[#5a3b22] px-5 py-2 text-[12px] text-[#f7ead2]">
              回到书架
            </Link>
          </div>
        </PaperBackground>
      </MobileShell>
    );
  }

  if (bookId && !snapshot.book && !snapshot.page) {
    return (
      <MobileShell className="paper-texture text-ink">
        <PaperBackground variant="linen" className="h-[100svh] overflow-hidden">
          <div className="flex min-h-[100svh] flex-col items-center justify-center px-8 text-center">
            <p className="note-type text-[15px] leading-7 text-ink-soft">找不到这本回忆书。</p>
            <Link href="/books" className="caption-type mt-5 rounded-full bg-[#5a3b22] px-5 py-2 text-[12px] text-[#f7ead2]">
              回到书架
            </Link>
          </div>
        </PaperBackground>
      </MobileShell>
    );
  }

  return (
    <MobileShell className="paper-texture text-ink">
      <PaperBackground variant="linen" className="h-[100svh] overflow-hidden">
        <form onSubmit={handleSubmit}>
          <header className="relative z-20 flex h-14 items-center justify-between px-5">
            <Link href="/books" className="grid h-10 w-10 place-items-center text-ink">
              <ChevronLeft size={24} />
            </Link>
            <div aria-hidden="true" className="h-10 flex-1" />
            <button type="submit" className="caption-type flex items-center gap-1 text-xs text-umber">
              保存
              <Check size={17} />
            </button>
          </header>

          <div className="px-4 pt-3">
            <NotebookPage
              className="memory-page-paper relative mx-auto h-[650px] max-h-[calc(100svh-104px)] w-full rounded-[16px] p-5"
              lined
              interactiveLayer
            >
              <button
                type="button"
                className="page-turn-edge page-turn-edge-left"
                onClick={handlePreviousPage}
                aria-label="上一页"
              />
              <button
                type="button"
                className="page-turn-edge page-turn-edge-right"
                onClick={handleNextPage}
                aria-label={nextPage ? "下一页" : "新建下一页"}
              />
              <div className="memory-page-editor-content diary-editor-content h-full overflow-y-auto">
                <div className="diary-date-block caption-type pb-3 text-ink-soft shadow-[0_1px_0_rgba(126,88,51,0.16)]">
                  <div className="flex flex-col gap-1">
                    <span className="diary-date text-ink">{formatDisplayDate(date)} {weekday}</span>
                    <input
                      type="date"
                      value={date}
                      onChange={(event) => {
                        const targetDate = normalizeMemoryDate(event.target.value);
                        if (!bookId) {
                          setDate(targetDate);
                          return;
                        }

                        const targetPage = ensurePageForDate(bookId, targetDate);
                        router.push(`/book/${bookId}/page/${targetPage.id}/edit`);
                      }}
                      className="diary-date-input w-[122px] border-0 bg-transparent text-ink-soft outline-none"
                    />
                  </div>
                </div>

                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="diary-title-input mt-6 w-full border-0 bg-transparent text-ink outline-none"
                  placeholder="给今天起个标题..."
                />

                <textarea
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  className="diary-content-input mt-3 min-h-[272px] w-full resize-none border-0 bg-transparent text-ink outline-none"
                  placeholder="写下今天发生的事..."
                />

                <div className="mt-5">
                  <label className="caption-type relative z-50 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#f7ead2]/80 px-4 py-2 text-[12px] text-ink-soft shadow-[inset_0_0_0_1px_rgba(102,76,52,0.12)]">
                    <ImageIcon size={16} />
                    <span>{isReadingFiles ? "读取照片中..." : images.length > 0 ? "继续上传照片" : "上传照片"}</span>
                    <input className="sr-only" type="file" accept="image/*" multiple onChange={handleImagesChange} />
                  </label>
                </div>

                {images.length > 0 ? (
                  <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 pb-8">
                    {images.map((image, index) => (
                      <div key={image.id} className="diary-photo-item relative z-50">
                        <PolaroidPhoto
                          src={image.src}
                          caption={image.caption || "照片说明"}
                          rotation={index % 2 === 0 ? -2 : 2}
                          size="md"
                          className="mx-auto"
                        />
                        <input
                          value={image.caption ?? ""}
                          onChange={(event) => updateImageCaption(image.id, event.target.value)}
                          className="caption-type relative z-50 mt-3 w-full border-0 bg-transparent text-center text-[11px] text-ink-soft outline-none placeholder:text-ink-soft/50"
                          placeholder="照片说明"
                        />
                        <button
                          type="button"
                          className="absolute right-1 top-1 z-40 grid h-7 w-7 place-items-center rounded-full bg-[#f7ead2] text-ink-soft shadow-[0_3px_8px_rgba(67,45,26,0.2)]"
                          onClick={() => setImages((current) => current.filter((item) => item.id !== image.id))}
                          aria-label="删除图片"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : null}

                {error ? <p className="caption-type mt-4 text-[11px] text-[#7f2e21]">{error}</p> : null}
              </div>
              {pageIndicator ? (
                <div className="caption-type pointer-events-none absolute bottom-3 left-1/2 z-30 -translate-x-1/2 text-[11px] text-ink-soft/60">
                  {pageIndicator}
                </div>
              ) : null}
            </NotebookPage>
          </div>
        </form>
        {selectedBookId ? (
          <Link
            href={`/book/${selectedBookId}/calendar?date=${date}${pageId ? `&pageId=${pageId}` : ""}`}
            className="caption-type absolute bottom-4 left-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#5a3b22]/90 px-4 py-2 text-[12px] text-[#f7ead2] shadow-[0_8px_18px_rgba(57,36,20,0.2)]"
          >
            <BookOpen size={15} />
            <span>目录</span>
          </Link>
        ) : null}
      </PaperBackground>
    </MobileShell>
  );
}

function formatDisplayDate(date: string) {
  const match = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return date;
  }

  return `${match[1]}.${match[2]}.${match[3]}`;
}

function makeImageId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `image-${crypto.randomUUID()}`;
  }

  return `image-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function compareMemoryPageOrder(a: MemoryPage, b: MemoryPage) {
  return a.pageNumber - b.pageNumber || getDateTime(a.createdAt) - getDateTime(b.createdAt);
}

function getNextPhysicalPageNumber(pages: MemoryPage[]) {
  return getHighestPhysicalPageNumber(pages) + 1;
}

function getHighestPhysicalPageNumber(pages: MemoryPage[]) {
  return pages.reduce((highest, page) => Math.max(highest, page.pageNumber), 0);
}

function getDateTime(value: string | undefined) {
  if (!value) {
    return 0;
  }

  const parsed = new Date(value.includes("T") ? value : `${normalizeMemoryDate(value)}T00:00:00`).getTime();

  return Number.isNaN(parsed) ? 0 : parsed;
}

function getDirtyState({
  currentDate,
  currentTitle,
  currentContent,
  currentImages,
  page,
  pageId
}: {
  currentDate: string;
  currentTitle: string;
  currentContent: string;
  currentImages: MemoryImage[];
  page?: MemoryPage;
  pageId?: string;
}) {
  if (pageId) {
    if (!page) {
      return false;
    }

    return (
      currentDate !== page.date ||
      currentTitle !== (page.title ?? "") ||
      currentContent !== page.content ||
      serializeImages(currentImages) !== serializeImages(page.images)
    );
  }

  return Boolean(currentTitle.trim() || currentContent.trim() || currentImages.length > 0);
}

function serializeImages(images: MemoryImage[]) {
  return JSON.stringify(
    images.map((image) => ({
      id: image.id,
      src: image.src,
      caption: image.caption ?? ""
    }))
  );
}

function getSafeReturnTo(returnTo: string | undefined, bookId: string) {
  if (!returnTo) {
    return undefined;
  }

  return returnTo.startsWith(`/book/${bookId}/calendar`) ? returnTo : undefined;
}
