import { cn } from "@/lib/cn";

type PaperBackgroundProps = {
  children: React.ReactNode;
  className?: string;
  variant?: "linen" | "aged" | "kraft" | "wood" | "darkWood" | "desk";
};

const variants = {
  linen: "paper-texture bg-linen",
  aged: "old-paper",
  kraft: "kraft-texture",
  wood: "wood-texture",
  darkWood: "dark-wood",
  desk: "desk-scene"
};

export function PaperBackground({ children, className, variant = "linen" }: PaperBackgroundProps) {
  return (
    <div className={cn("linen-screen relative min-h-[100svh]", variants[variant], className)}>
      {variant !== "desk" ? <div className="pointer-events-none absolute inset-0 opacity-[0.1] mix-blend-multiply paper-texture" /> : null}
      <div className="relative z-10 min-h-[inherit]">{children}</div>
    </div>
  );
}
