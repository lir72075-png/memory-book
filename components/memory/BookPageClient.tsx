"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ChevronLeft } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { PaperBackground } from "@/components/PaperBackground";
import { ensurePageForDate, getBookById, getTodayMemoryDate } from "@/src/lib/memoryStorage";
import { useMemorySnapshot } from "@/src/lib/useMemoryStorage";

type BookPageClientProps = {
  bookId: string;
};

export function BookPageClient({ bookId }: BookPageClientProps) {
  const router = useRouter();
  const [snapshot] = useMemorySnapshot(() => ({
    book: getBookById(bookId)
  }));
  const today = getTodayMemoryDate();
  const bookExists = Boolean(snapshot.book);

  useEffect(() => {
    if (!bookExists) {
      return;
    }

    const todayPage = ensurePageForDate(bookId, today);
    router.replace(`/book/${bookId}/page/${todayPage.id}/edit`);
  }, [bookExists, bookId, router, today]);

  if (!bookExists) {
    return (
      <MobileShell className="dark-wood">
        <PaperBackground variant="darkWood">
          <div className="flex min-h-[100svh] flex-col items-center justify-center px-8 text-center text-linen">
            <p className="note-type text-[15px] leading-7 text-linen/80">找不到这本回忆书。</p>
            <Link href="/books" className="reader-back-tab caption-type mt-5">
              <ChevronLeft size={18} />
              <span>返回书架</span>
            </Link>
          </div>
        </PaperBackground>
      </MobileShell>
    );
  }

  return (
    <MobileShell className="dark-wood">
      <PaperBackground variant="darkWood">
        <div className="flex min-h-[100svh] items-center justify-center px-8 text-center text-linen/80">
          <p className="caption-type text-[12px]">正在打开回忆书...</p>
        </div>
      </PaperBackground>
    </MobileShell>
  );
}
