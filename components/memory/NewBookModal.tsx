"use client";

import { ChangeEvent, FormEvent, useId, useState } from "react";
import { Image as ImageIcon, X } from "lucide-react";
import { BookCover } from "@/components/BookCover";
import { createBook } from "@/src/lib/memoryStorage";
import type { MemoryBook } from "@/src/types/memory";

type NewBookModalProps = {
  open: boolean;
  onClose: () => void;
  onCreated: (book: MemoryBook) => void;
};

const DEFAULT_COVER =
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=640&q=80";

export function NewBookModal({ open, onClose, onCreated }: NewBookModalProps) {
  const titleId = useId();
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [error, setError] = useState("");
  const [isReadingFile, setIsReadingFile] = useState(false);

  if (!open) {
    return null;
  }

  async function handleCoverChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setError("");
    setIsReadingFile(true);

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setCoverImage(dataUrl);
    } catch {
      setError("封面图片读取失败，请换一张图片试试。");
    } finally {
      setIsReadingFile(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();

    if (!cleanTitle) {
      setError("请先写下书名。");
      return;
    }

    try {
      const book = createBook({
        title: cleanTitle,
        subtitle: subtitle.trim(),
        coverImage: coverImage || DEFAULT_COVER,
        theme: "flower"
      });

      setTitle("");
      setSubtitle("");
      setCoverImage("");
      setError("");
      onCreated(book);
      onClose();
    } catch {
      setError("保存失败。本地空间可能已满，请清理后再试。");
    }
  }

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#3d2b1f]/30 px-5 backdrop-blur-[2px]">
      <form
        className="paper-sheet relative w-full rounded-[14px] bg-[#f4e6cb] px-5 pb-5 pt-4 shadow-[0_22px_60px_rgba(39,27,18,0.32),inset_0_0_0_1px_rgba(255,255,255,0.3)]"
        onSubmit={handleSubmit}
      >
        <button
          type="button"
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center text-ink-soft"
          onClick={onClose}
          aria-label="取消创建"
        >
          <X size={20} />
        </button>

        <div className="mb-4">
          <h2 id={titleId} className="journal-heading text-xl text-ink">
            新建书本
          </h2>
          <p className="caption-type mt-1 text-[11px] text-ink-soft">把新的回忆放上一层书架。</p>
        </div>

        <div className="grid grid-cols-[124px_1fr] gap-4">
          <div className="flex justify-center">
            <BookCover
              coverImage={coverImage || DEFAULT_COVER}
              title={title || "未命名"}
              subtitle={subtitle.trim()}
              notebookStyle="compact"
              flowerDecoration
              paperClip
            />
          </div>

          <div className="space-y-3">
            <label className="block">
              <span className="caption-type text-[11px] text-ink-soft">书名</span>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="mt-1 w-full rounded-[6px] border-0 bg-[#fff7e8]/70 px-3 py-2 text-[14px] text-ink shadow-[inset_0_0_0_1px_rgba(102,76,52,0.14)] outline-none focus:shadow-[inset_0_0_0_1px_rgba(81,57,36,0.35)]"
                placeholder="春天的故事"
              />
            </label>

            <label className="block">
              <span className="caption-type text-[11px] text-ink-soft">副标题</span>
              <input
                value={subtitle}
                onChange={(event) => setSubtitle(event.target.value)}
                className="mt-1 w-full rounded-[6px] border-0 bg-[#fff7e8]/70 px-3 py-2 text-[14px] text-ink shadow-[inset_0_0_0_1px_rgba(102,76,52,0.14)] outline-none focus:shadow-[inset_0_0_0_1px_rgba(81,57,36,0.35)]"
                placeholder="2026"
              />
            </label>

            <label className="caption-type flex cursor-pointer items-center gap-2 rounded-[8px] bg-[#fff7e8]/60 px-3 py-2 text-[12px] text-ink-soft shadow-[inset_0_0_0_1px_rgba(102,76,52,0.12)]">
              <ImageIcon size={17} />
              <span>{isReadingFile ? "读取中..." : "选择封面图"}</span>
              <input className="sr-only" type="file" accept="image/*" onChange={handleCoverChange} />
            </label>
          </div>
        </div>

        {error ? <p className="caption-type mt-3 text-[11px] text-[#7f2e21]">{error}</p> : null}

        <div className="mt-5 flex justify-end gap-3">
          <button type="button" className="caption-type px-3 py-2 text-[12px] text-ink-soft" onClick={onClose}>
            取消
          </button>
          <button
            type="submit"
            className="caption-type rounded-full bg-[#5a3b22] px-5 py-2 text-[12px] text-[#f7ead2] shadow-[0_6px_14px_rgba(57,36,20,0.22)]"
          >
            保存
          </button>
        </div>
      </form>
    </div>
  );
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
