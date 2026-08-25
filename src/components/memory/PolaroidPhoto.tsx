import { cn } from "@/lib/cn";

type PolaroidPhotoProps = {
  src: string;
  caption?: string;
  rotation?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const sizes = {
  sm: "w-24 p-1.5 pb-5 text-[9px]",
  md: "w-36 p-2 pb-7 text-[11px]",
  lg: "w-48 p-2.5 pb-8 text-[12px]"
};

export function PolaroidPhoto({ src, caption, rotation = 0, size = "md", className }: PolaroidPhotoProps) {
  return (
    <figure
      className={cn(
        "relative bg-[#fffaf0] shadow-[0_8px_20px_rgba(70,45,25,0.15),0_1px_0_rgba(189,174,148,0.35)]",
        "before:pointer-events-none before:absolute before:inset-0 before:bg-[linear-gradient(115deg,rgba(255,255,255,0.26),transparent_44%)] before:content-['']",
        sizes[size],
        className
      )}
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      <div className="aspect-[4/3] overflow-hidden bg-[#ddd4c5]">
        <img
          src={src}
          alt={caption ?? "memory photo"}
          className="h-full w-full object-cover sepia-[0.08] saturate-[0.78] contrast-[0.96] brightness-[1.03]"
        />
      </div>
      {caption ? (
        <figcaption className="caption-type absolute bottom-2 left-2 right-2 truncate text-center text-ink-soft">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
