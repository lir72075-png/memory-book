import { cn } from "@/lib/cn";

type DriedFlowerProps = {
  className?: string;
  size?: "sm" | "md" | "lg";
  tone?: "daisy" | "moss" | "rose";
};

const sizes = {
  sm: "h-12 w-8",
  md: "h-20 w-12",
  lg: "h-28 w-16"
};

const petal = {
  daisy: "bg-[#b99a58]",
  moss: "bg-[#898c61]",
  rose: "bg-[#a98272]"
};

export function DriedFlower({ className, size = "md", tone = "daisy" }: DriedFlowerProps) {
  return (
    <span className={cn("pointer-events-none inline-block opacity-80 saturate-[0.72]", sizes[size], className)} aria-hidden>
      <span className="relative block h-full w-full">
        <span className="absolute bottom-1 left-1/2 h-[90%] w-px origin-bottom -rotate-10 bg-[#6d6f52]" />
        <span className="absolute bottom-8 left-1/2 h-8 w-px origin-bottom rotate-[35deg] bg-[#777b59]" />
        <span className="absolute bottom-12 left-[42%] h-7 w-px origin-bottom -rotate-45 bg-[#777b59]" />
        <span className="absolute left-[41%] top-2 h-5 w-5">
          {[0, 1, 2].map((item) => (
            <span
              key={item}
              className={cn("absolute left-2 top-2 h-4 w-1.5 rounded-[50%] opacity-55 blur-[0.1px]", petal[tone])}
              style={{ transform: `rotate(${item * 48 - 40}deg) translateY(-7px)` }}
            />
          ))}
          <span className="absolute left-[8px] top-[8px] h-1.5 w-1.5 rounded-full bg-[#6a5231]/70" />
        </span>
        <span className="absolute bottom-8 left-[54%] h-5 w-2 -rotate-45 rounded-[50%] bg-[#8a8f69]/65" />
        <span className="absolute bottom-14 left-[28%] h-4 w-2 rotate-45 rounded-[50%] bg-[#8f946d]/60" />
      </span>
    </span>
  );
}
