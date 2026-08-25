import type { MemoryBook } from "@/src/types/memory";
import { BookCover } from "./BookCover";
import { DriedFlower } from "./DriedFlower";

type BookshelfProps = {
  books: MemoryBook[];
  getBookHref?: (book: MemoryBook) => string;
  onOpenBook?: (book: MemoryBook) => void;
  onEditBook?: (book: MemoryBook) => void;
};

const FALLBACK_COVER =
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=640&q=80";

const themeMap = {
  flower: { coverColor: "#cdb28d", accentColor: "#4d3927", tapeTone: "kraft" as const },
  tape: { coverColor: "#e7dbc3", accentColor: "#5d4a35", tapeTone: "cream" as const },
  sketch: { coverColor: "#efe3c8", accentColor: "#5f4a32", tapeTone: "sage" as const },
  dark: { coverColor: "#a78a66", accentColor: "#f2e6cf", tapeTone: "kraft" as const }
};

function getBookCoverProps(book: MemoryBook) {
  const themeKey = book.theme && book.theme in themeMap ? (book.theme as keyof typeof themeMap) : "flower";

  return {
    coverImage: book.coverImage || FALLBACK_COVER,
    title: book.title,
    subtitle: book.subtitle,
    theme: themeMap[themeKey],
    flowerDecoration: themeKey === "flower" || themeKey === "dark",
    paperClip: true,
    tapeDecoration: themeKey === "tape"
  };
}

export function Bookshelf({ books, getBookHref, onOpenBook, onEditBook }: BookshelfProps) {
  const featuredBook = books[0];

  return (
    <section className="bookshelf-layer relative z-20 mt-3 px-5">
      <div className="shelf-plank wood-texture absolute -left-4 -right-4 top-[178px] h-7 rounded-sm" />
      <div className="shelf-lip absolute -left-4 -right-4 top-[205px] h-2" />
      <div className="shelf-plank wood-texture absolute -left-4 -right-4 top-[347px] h-7 rounded-sm" />
      <div className="shelf-lip absolute -left-4 -right-4 top-[374px] h-2" />
      <div className="relative z-20 flex min-h-[152px] items-end justify-center">
        {featuredBook ? (
          <BookCover
            {...getBookCoverProps(featuredBook)}
            href={onOpenBook ? undefined : getBookHref?.(featuredBook) ?? `/book/${featuredBook.id}`}
            onClick={onOpenBook ? () => onOpenBook(featuredBook) : undefined}
            onEdit={onEditBook ? () => onEditBook(featuredBook) : undefined}
            notebookStyle="featured"
          />
        ) : (
          <div className="paper-recess flex h-48 w-36 items-center justify-center rounded-[8px] px-4 text-center">
            <span className="section-title text-[13px] leading-5 text-ink-soft">书架还空着</span>
          </div>
        )}
        <DriedFlower className="absolute left-5 bottom-1 opacity-85" size="lg" />
      </div>
      <div className="relative z-20 mt-7 grid grid-cols-3 items-end gap-3">
        {books.slice(1).map((book) => (
          <div key={book.id} className="flex justify-center">
            <BookCover
              {...getBookCoverProps(book)}
              href={onOpenBook ? undefined : getBookHref?.(book) ?? `/book/${book.id}`}
              onClick={onOpenBook ? () => onOpenBook(book) : undefined}
              onEdit={onEditBook ? () => onEditBook(book) : undefined}
              notebookStyle="compact"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
