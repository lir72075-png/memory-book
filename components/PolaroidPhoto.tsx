import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { TapeSticker } from "./TapeSticker";

type PolaroidPhotoProps = {
  image: string;
  caption?: string;
  date?: string;
  className?: string;
  rotate?: "left" | "right" | "none";
  rotation?: number;
  offset?: number;
  tape?: boolean;
};

const fallbackRotations = {
  left: -2.5,
  right: 2,
  none: 0
};

export function PolaroidPhoto({
  image,
  caption,
  date,
  className,
  rotate = "none",
  rotation,
  offset = 0,
  tape = false
}: PolaroidPhotoProps) {
  const positioned = className?.includes("absolute") ? "absolute" : "relative";
  const appliedRotation = rotation ?? fallbackRotations[rotate];
  const captionText = caption ?? date ?? "";

  return (
    <figure
      className={cn(
        positioned,
        "polaroid-object isolate overflow-visible rounded-[2px] border border-[rgba(115,88,58,0.10)]",
        "bg-[linear-gradient(145deg,#fffdf7_0%,#f8f1e5_100%)] shadow-[0_1px_0_rgba(255,255,255,0.8),0_3px_6px_rgba(67,46,28,0.10),0_10px_20px_rgba(67,46,28,0.08)]",
        "transition-[transform,box-shadow] duration-200 ease-out",
        className
      )}
      style={{
        "--polaroid-rotation": `${appliedRotation}deg`,
        "--polaroid-offset": `${offset}px`
      } as CSSProperties}
    >
      {tape ? <TapeSticker className="absolute -top-2 left-1/2 z-20 -translate-x-1/2 -rotate-3" /> : null}
      <div className="polaroid-photo-wrap">
        <img src={image} alt={captionText || "memory"} className="polaroid-photo" />
      </div>
      <figcaption className="polaroid-caption">{captionText}</figcaption>
    </figure>
  );
}
