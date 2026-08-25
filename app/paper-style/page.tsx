"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, X } from "lucide-react";
import { DriedFlower } from "@/components/DriedFlower";
import { MobileShell } from "@/components/MobileShell";
import { PaperBackground } from "@/components/PaperBackground";
import { paperStyles } from "@/data/mock";
import { cn } from "@/lib/cn";

const filters = ["全部", "牛皮纸", "素描本", "和纸", "复古"];

export default function PaperStylePage() {
  const initial = paperStyles.find((style) => style.selected)?.id ?? paperStyles[0].id;
  const [selected, setSelected] = useState(initial);

  return (
    <MobileShell className="paper-texture text-ink">
      <PaperBackground className="h-[100svh] overflow-hidden" variant="linen">
        <header className="flex items-center justify-between px-5 pt-2">
          <Link href="/books" className="grid h-10 w-10 place-items-center text-ink">
            <X size={22} />
          </Link>
          <h1 className="journal-heading text-base">纸张样式</h1>
          <span className="h-10 w-10" />
        </header>

        <div className="mt-4 flex gap-2 overflow-x-auto px-5 pb-1">
          {filters.map((filter, index) => (
            <button
              key={filter}
              className={cn(
                "caption-type shrink-0 rounded-full px-4 py-1.5 text-xs shadow-[inset_0_0_0_1px_rgba(112,76,41,0.08)]",
                index === 0 ? "bg-[#d8c19e]/85 text-ink" : "bg-[#f2e4cd]/45 text-ink-soft"
              )}
            >
              {filter}
            </button>
          ))}
        </div>

        <section className="mt-4 grid grid-cols-3 gap-x-3 gap-y-5 px-5">
          {paperStyles.map((style) => {
            const active = selected === style.id;
            return (
              <button key={style.id} className="text-left" onClick={() => setSelected(style.id)}>
                <div
                  className={cn(
                    "paper-sheet relative h-[108px] overflow-hidden rounded-[6px] shadow-[0_8px_18px_rgba(82,53,30,0.12)]",
                    style.className,
                    active ? "ring-1 ring-[#5f3b20]/45" : ""
                  )}
                >
                  <div className="absolute inset-0 shadow-[inset_0_0_24px_rgba(93,61,31,0.12)]" />
                  {active ? (
                    <>
                      <span className="absolute bottom-2 left-2 grid h-6 w-6 place-items-center rounded-full bg-[#5b371e] text-linen">
                        <Check size={14} />
                      </span>
                      <DriedFlower className="absolute -bottom-2 -right-1 rotate-12 opacity-80" size="sm" />
                    </>
                  ) : null}
                </div>
                <p className="caption-type mt-2 text-center text-xs">{style.name}</p>
              </button>
            );
          })}
        </section>

      </PaperBackground>
    </MobileShell>
  );
}
