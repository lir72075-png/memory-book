import { cn } from "@/lib/cn";

type NotebookPageProps = {
  children: React.ReactNode;
  className?: string;
  pageNumber?: number;
  lined?: boolean;
  interactiveLayer?: boolean;
};

export function NotebookPage({ children, className, pageNumber, lined = false, interactiveLayer = false }: NotebookPageProps) {
  return (
    <section
      className={cn(
        "paper-sheet relative overflow-hidden rounded-[7px] bg-[#f4e6cb] p-4",
        lined ? "paper-lines" : "paper-texture",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-[#8a6339]/18 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-white/30 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-3 bg-gradient-to-l from-[#9e7547]/10 to-transparent" />
      <div className="pointer-events-none absolute inset-0 rounded-[7px] shadow-[inset_0_0_44px_rgba(107,77,43,0.15)]" />
      {interactiveLayer ? children : <div className="relative z-10 h-full">{children}</div>}
      {pageNumber ? (
        <span className="caption-type absolute bottom-2 right-4 text-[9px] text-ink-soft/70">{pageNumber}</span>
      ) : null}
    </section>
  );
}
