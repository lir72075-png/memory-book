"use client";

import Link from "next/link";
import { BookOpen, CalendarDays, Plus } from "lucide-react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const items = [
  { href: "/books", label: "书架", icon: BookOpen },
  { href: "/calendar", label: "日历", icon: CalendarDays }
];

type BottomNavProps = {
  onCreate?: () => void;
};

export function BottomNav({ onCreate }: BottomNavProps) {
  const pathname = usePathname();
  const createClasses = "editorial-type bottom-nav-primary flex flex-col items-center justify-end gap-1 text-[10px] leading-none text-ink-soft";

  return (
    <nav className="bottom-nav-paper absolute bottom-0 left-0 right-0 z-40 px-5 pb-2 pt-4">
      <div className="grid grid-cols-3 items-end gap-2">
        <NavLink href={items[0].href} label={items[0].label} icon={items[0].icon} active={pathname === "/books"} />
        {onCreate ? (
          <button type="button" className={createClasses} aria-label="创建新书" onClick={onCreate}>
            <span className="grid h-11 w-11 place-items-center rounded-full">
              <Plus size={22} strokeWidth={1.8} />
            </span>
            <span>创建</span>
          </button>
        ) : (
          <Link href="/editor" className={createClasses} aria-label="创建">
            <span className="grid h-11 w-11 place-items-center rounded-full">
              <Plus size={22} strokeWidth={1.8} />
            </span>
            <span>创建</span>
          </Link>
        )}
        <NavLink href={items[1].href} label={items[1].label} icon={items[1].icon} active={pathname === "/calendar"} />
      </div>
    </nav>
  );
}

function NavLink({
  href,
  label,
  icon: Icon,
  active
}: {
  href: string;
  label: string;
  icon: typeof BookOpen;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn("editorial-type flex flex-col items-center justify-end gap-1 text-[10px] leading-none text-ink-soft", active ? "text-ink" : "")}
      aria-label={label}
    >
      <span className="grid h-6 w-6 place-items-center">
        <Icon size={19} strokeWidth={1.7} />
      </span>
      <span>{label}</span>
    </Link>
  );
}
