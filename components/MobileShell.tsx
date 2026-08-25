import { cn } from "@/lib/cn";

type MobileShellProps = {
  children: React.ReactNode;
  className?: string;
};

export function MobileShell({ children, className }: MobileShellProps) {
  return (
    <main className="phone-frame">
      <div className={cn("relative min-h-[100svh] overflow-hidden", className)}>
        {children}
      </div>
    </main>
  );
}
