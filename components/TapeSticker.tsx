import { cn } from "@/lib/cn";

type TapeStickerProps = {
  className?: string;
  tone?: "kraft" | "cream" | "sage" | "rose";
  children?: React.ReactNode;
};

const tones = {
  kraft: "bg-[#bf9663]/60",
  cream: "bg-[#f2dfbd]/70",
  sage: "bg-[#b8b797]/55",
  rose: "bg-[#d6a99b]/55"
};

export function TapeSticker({ className, tone = "kraft", children }: TapeStickerProps) {
  return (
    <span
      className={cn(
        "inline-flex min-h-5 min-w-12 items-center justify-center px-2 py-0.5 text-[10px] text-ink-soft shadow-sm backdrop-blur-[1px]",
        "before:absolute before:inset-0 before:bg-[radial-gradient(circle,rgba(255,255,255,0.34)_0_1px,transparent_1.3px)] before:bg-[length:7px_7px] before:content-['']",
        "relative overflow-hidden",
        tones[tone],
        className
      )}
    >
      <span className="relative z-10">{children}</span>
    </span>
  );
}
