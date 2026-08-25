"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Bookshelf } from "@/components/Bookshelf";
import { BottomNav } from "@/components/BottomNav";
import { DriedFlower } from "@/components/DriedFlower";
import { MobileShell } from "@/components/MobileShell";
import { PaperBackground } from "@/components/PaperBackground";
import { PolaroidPhoto } from "@/components/PolaroidPhoto";
import { EditBookModal } from "@/src/components/books/EditBookModal";
import { ensurePageForDate, getBooks, getRecentImageEntries, getTodayMemoryDate } from "@/src/lib/memoryStorage";
import { useMemorySnapshot } from "@/src/lib/useMemoryStorage";
import type { MemoryBook } from "@/src/types/memory";
import { NewBookModal } from "./NewBookModal";

const recentPhotoRotations = [-2.5, 1.5, -1, 2.2];
const recentPhotoOffsets = [4, -2, 3, 0];

export function BooksPageClient() {
  const router = useRouter();
  const [isNewBookOpen, setIsNewBookOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<MemoryBook | null>(null);
  const [books, refreshBooks] = useMemorySnapshot(getBooks);
  const [recentEntries, refreshRecentEntries] = useMemorySnapshot(() => getRecentImageEntries(4));

  const sortedBooks = useMemo(() => books, [books]);

  function handleCreated(book: MemoryBook) {
    refreshBooks();
    refreshRecentEntries();
    const todayPage = ensurePageForDate(book.id, getTodayMemoryDate());
    router.push(`/book/${book.id}/page/${todayPage.id}/edit`);
  }

  function handleOpenBook(book: MemoryBook) {
    const todayPage = ensurePageForDate(book.id, getTodayMemoryDate());
    router.push(`/book/${book.id}/page/${todayPage.id}/edit`);
  }

  function handleBookSaved() {
    refreshBooks();
    refreshRecentEntries();
  }

  return (
    <MobileShell className="text-ink">
      <PaperBackground className="h-[100svh] overflow-hidden" variant="linen">
        <header className="relative z-40 px-6 pt-7">
          <div>
            <h1 className="book-title text-[30px]">My Books</h1>
            <p className="magazine-title mt-1 text-[14px] text-ink-soft">你的回忆书</p>
          </div>
        </header>

        <Bookshelf books={sortedBooks} onOpenBook={handleOpenBook} onEditBook={setEditingBook} />

        <section className="memory-desk-zone relative z-30 mt-4 px-6 pb-24 pt-4">
          <div className="relative mb-3 flex items-center justify-between">
            <h2 className="section-title text-[16px] leading-6">最近的回忆</h2>
            <Link href="/calendar" className="caption-type text-xs text-ink-soft">
              全部 〉
            </Link>
          </div>
          {recentEntries.length > 0 ? (
            <div className="relative flex min-h-[122px] items-start justify-between gap-3 overflow-visible px-1 pb-3 pt-2">
              {recentEntries.map((entry, index) => {
                const targetBookId = entry.image.bookId ?? entry.page.bookId;
                const targetPageId = entry.image.pageId ?? entry.page.id;
                const rotation = recentPhotoRotations[index % recentPhotoRotations.length];
                const offset = recentPhotoOffsets[index % recentPhotoOffsets.length];

                return (
                  <Link
                    key={entry.image.id}
                    href={`/book/${targetBookId}/page/${targetPageId}/edit`}
                    className="block shrink-0"
                    aria-label={`打开 ${formatShortDate(entry.page.date)} 的回忆`}
                  >
                    <PolaroidPhoto
                      image={entry.image.src}
                      caption={formatShortDate(entry.page.date)}
                      className="w-[74px]"
                      rotation={rotation}
                      offset={offset}
                    />
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="paper-recess flex h-[92px] items-center justify-center rounded-[8px] px-6 text-center">
              <p className="caption-type text-[12px] leading-5 text-ink-soft">上传照片后，回忆会出现在这里。</p>
            </div>
          )}
          <DriedFlower className="absolute bottom-6 right-5 z-0 rotate-12 opacity-75" size="md" />
        </section>

        <BottomNav onCreate={() => setIsNewBookOpen(true)} />
        <NewBookModal open={isNewBookOpen} onClose={() => setIsNewBookOpen(false)} onCreated={handleCreated} />
        <EditBookModal
          open={Boolean(editingBook)}
          book={editingBook}
          onClose={() => setEditingBook(null)}
          onSaved={handleBookSaved}
        />
      </PaperBackground>
    </MobileShell>
  );
}

function formatShortDate(date: string | undefined) {
  if (!date) {
    return "";
  }

  const [, month, day] = date.match(/^(\d{4})-(\d{2})-(\d{2})$/) ?? [];
  if (!month || !day) {
    return date;
  }

  return `${Number(month)}.${Number(day)}`;
}
