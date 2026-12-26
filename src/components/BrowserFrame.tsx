import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/* A window round a screenshot or recording, so it reads as a running site. */
export default function BrowserFrame({
  url,
  className,
  children,
}: {
  url?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-border bg-muted shadow-[0_40px_100px_-50px_rgb(0_0_0/0.9)]", className)}>
      <div aria-hidden className="flex h-9 items-center gap-1.5 border-b border-border px-4">
        {[0, 1, 2].map((dot) => (
          <span key={dot} className="h-2.5 w-2.5 rounded-full bg-foreground/20" />
        ))}
        {url ? (
          <span className="mx-auto truncate rounded-full bg-background/60 px-4 py-0.5 font-mono text-[10px] text-muted-foreground">
            {new URL(url).host}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  );
}
