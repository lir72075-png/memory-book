import Link from "next/link";
import type { KeyboardEvent, MouseEvent } from "react";
import { Pencil } from "lucide-react";
import { cn } from "@/lib/cn";
import { DriedFlower } from "./DriedFlower";
import { TapeSticker } from "./TapeSticker";

type FlowerDecoration =
  | boolean
  | {
      className?: string;
      tone?: "daisy" | "moss" | "rose";
    };

export type BookCoverTheme = {
  accentColor?: string;
  coverColor?: string;
  tapeTone?: "kraft" | "cream" | "sage" | "rose";
};

export type NotebookStyle = "featured" | "compact";

export type BookCoverProps = {
  coverImage: string;
  title: string;
  subtitle?: string;
  theme?: BookCoverTheme;
  flowerDecoration?: FlowerDecoration;
  paperClip?: boolean;
  notebookStyle?: NotebookStyle;
  href?: string;
  onClick?: () => void;
  onEdit?: () => void;
  imageAlt?: string;
  className?: string;
  tapeDecoration?: boolean;
};

const DEFAULT_THEME = {
  accentColor: "#4d3927",
  coverColor: "#cdb28d",
  tapeTone: "kraft"
} satisfies Required<BookCoverTheme>;

const BOOK_COVER_SIZES = {
  featured: {
    shell: "h-48 w-36 p-4",
    content: "pl-5",
    coverLabel: "h-[92px] w-[92px]",
    elastic: "opacity-80",
    meta: "text-[11px] leading-5",
    title: "text-[15px] leading-5",
    bottomText: "mb-1",
    flower: "absolute bottom-3 right-4 opacity-80",
    editButton: "right-2 top-2 h-6 w-6",
    editIcon: 13
  },
  compact: {
    shell: "h-36 w-[104px] p-3",
    content: "pl-4",
    coverLabel: "h-16 w-[66px]",
    elastic: "opacity-45",
    meta: "text-[11px] leading-5",
    title: "text-[13px] leading-5",
    bottomText: "-mb-0.5",
    flower: "absolute bottom-3 right-4 opacity-80",
    editButton: "right-1.5 top-1.5 h-5 w-5",
    editIcon: 11
  }
} as const;

export function BookCover({
  coverImage,
  title,
  subtitle,
  theme,
  flowerDecoration = false,
  paperClip = true,
  notebookStyle = "featured",
  href,
  onClick,
  onEdit,
  imageAlt,
  className,
  tapeDecoration = false
}: BookCoverProps) {
  const resolvedTheme = { ...DEFAULT_THEME, ...theme };
  const size = BOOK_COVER_SIZES[notebookStyle];
  const flower = resolveFlowerDecoration(flowerDecoration);
  const hasCjkSubtitle = Boolean(subtitle && containsCjk(subtitle));

  function handleEditClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    onEdit?.();
  }

  function handleCoverKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || !onClick) {
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick();
    }
  }

  const cover = (
    <article
      className={cn(
        "notebook-object book-cover-shell group relative rounded-[6px] transition duration-300 active:scale-[0.98]",
        size.shell,
        className
      )}
      style={{ backgroundColor: resolvedTheme.coverColor }}
    >
      <span className="notebook-pages-bottom" />
      <span className="notebook-spine" />
      <span className="notebook-hinge" />
      <span className={cn("notebook-elastic right-3", size.elastic)} />
      <span className="book-edge-pages absolute bottom-1 right-0 top-1 z-0 w-3 opacity-70" />
      {paperClip ? <span className="paperclip absolute right-3 top-2 z-30 h-10 w-4 rotate-3" /> : null}

      <div className={cn("relative z-10 flex h-full flex-col justify-between", size.content)}>
        <div className={cn("notebook-cover-label relative mx-auto p-1", size.coverLabel)}>
          <img
            src={coverImage}
            alt={imageAlt ?? title}
            className="notebook-cover-photo h-full w-full object-cover sepia-[0.12] saturate-[0.72] contrast-[0.96]"
          />
          {tapeDecoration ? (
            <TapeSticker className="absolute -bottom-2 right-2 rotate-[-12deg]" tone={resolvedTheme.tapeTone} />
          ) : null}
        </div>

        <div className={cn("book-cover-text w-full text-center", size.bottomText)}>
          {subtitle ? (
            <p className={cn("cover-meta", hasCjkSubtitle ? "cover-meta-cjk" : "", size.meta)} style={{ color: resolvedTheme.accentColor }}>
              {subtitle}
            </p>
          ) : null}
          <h3 className={cn("cover-title", size.title)} style={{ color: resolvedTheme.accentColor }}>
            {title}
          </h3>
        </div>
      </div>

      {flower ? (
        <DriedFlower className={cn(size.flower, flower.className)} size="sm" tone={flower.tone} />
      ) : null}

      {onEdit ? (
        <button
          type="button"
          className={cn(
            "absolute z-40 grid place-items-center rounded-full border border-[#684e34]/20 bg-[#f8efda]/70 p-0 text-[#483423]/65 opacity-70 shadow-[0_2px_5px_rgba(70,45,25,0.08)] backdrop-blur-[1px] transition duration-200 hover:bg-[#faf3e3]/95 hover:opacity-100 focus:bg-[#faf3e3]/95 focus:opacity-100 group-hover:opacity-100",
            size.editButton
          )}
          onClick={handleEditClick}
          aria-label={`编辑 ${title}`}
        >
          <Pencil size={size.editIcon} strokeWidth={2.2} />
        </button>
      ) : null}
    </article>
  );

  if (href) {
    return (
      <Link href={href} aria-label={`打开 ${title}`}>
        {cover}
      </Link>
    );
  }

  if (onClick) {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={onClick}
        onKeyDown={handleCoverKeyDown}
        aria-label={`打开 ${title}`}
        className="block cursor-pointer p-0 text-left outline-none"
      >
        {cover}
      </div>
    );
  }

  return cover;
}

function resolveFlowerDecoration(decoration: FlowerDecoration) {
  if (!decoration) {
    return null;
  }

  if (decoration === true) {
    return {};
  }

  return decoration;
}

function containsCjk(value: string) {
  return /[\u3400-\u9fff]/.test(value);
}
