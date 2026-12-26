import { ArrowUpRight, FileText } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

interface ResumeButtonProps {
  /** Icon only, for the cramped mobile bar. */
  compact?: boolean;
  className?: string;
  onClick?: () => void;
}

/*
 * The one call to action in the header. A sliver of brand light travels round
 * the edge while the face stays quiet, so it reads as important without
 * shouting over the nav. A single anchor styled as a button -- wrapping
 * <Button> in <a> nests one interactive element inside another.
 */
export default function ResumeButton({
  compact = false,
  className,
  onClick,
}: ResumeButtonProps) {
  return (
    <a
      href={siteConfig.resumeUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      aria-label={compact ? "View resume" : undefined}
      className={cn(
        "group relative isolate inline-flex h-10 overflow-hidden rounded-full bg-white/10 p-px",
        "shadow-[0_8px_24px_-12px_var(--brand)] transition-shadow duration-500 hover:shadow-[0_10px_34px_-8px_var(--brand)]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        compact && "w-10",
        className,
      )}
    >
      {/* The travelling light: a spinning cone, clipped to a 1px ring. */}
      <span
        aria-hidden
        className="absolute left-1/2 top-1/2 -z-10 aspect-square w-[110%] min-w-16 -translate-x-1/2 -translate-y-1/2 animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0_55%,var(--brand)_80%,#ffe3c7_90%,transparent_100%)] motion-reduce:animate-none"
      />
      <span
        className={cn(
          "flex w-full items-center justify-center gap-3 rounded-full bg-gradient-to-b from-[#1d1a18] to-[#0c0b0a] shadow-[inset_0_1px_0_rgb(255_255_255/0.1)]",
          !compact && "pl-5 pr-1",
        )}
      >
        {compact ? (
          <FileText aria-hidden className="size-4 text-brand" />
        ) : (
          <>
            <span className="text-[13px] font-medium uppercase tracking-[0.18em] text-foreground">
              Resume
            </span>
            <span
              aria-hidden
              className="ml-auto flex size-[30px] items-center justify-center rounded-full bg-gradient-to-br from-[#ffc08a] to-brand text-black shadow-[inset_0_1px_0_rgb(255_255_255/0.5)]"
            >
              <ArrowUpRight className="size-4 transition-transform duration-500 ease-out group-hover:rotate-45 motion-reduce:transition-none" />
            </span>
          </>
        )}
      </span>
    </a>
  );
}
