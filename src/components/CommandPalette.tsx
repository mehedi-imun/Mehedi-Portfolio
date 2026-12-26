"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export interface PaletteItem {
  group: "Pages" | "Work" | "Writing" | "Actions";
  label: string;
  /** A route, a URL, or "copy:<text>". */
  target: string;
}

export const OPEN_PALETTE = "open-command-palette";

/* Ctrl/Cmd+K from anywhere: every page, case study and post, one keystroke. */
export default function CommandPalette({ items }: { items: PaletteItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);

  const toggle = (next: boolean) => {
    setOpen(next);
    setQuery("");
    setActive(0);
    setCopied(false);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
        setQuery("");
        setActive(0);
        setCopied(false);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE, onOpen);
    };
  }, []);

  const needle = query.trim().toLowerCase().normalize("NFC");
  const results = items.filter((item) =>
    `${item.group} ${item.label}`.toLowerCase().normalize("NFC").includes(needle),
  );

  const run = async (item: PaletteItem) => {
    if (item.target.startsWith("copy:")) {
      await navigator.clipboard.writeText(item.target.slice(5));
      setCopied(true);
      return;
    }
    toggle(false);
    if (item.target.startsWith("http")) {
      window.open(item.target, "_blank", "noopener,noreferrer");
    } else {
      router.push(item.target);
    }
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step && results.length) {
      event.preventDefault();
      const next = (active + step + results.length) % results.length;
      setActive(next);
      document
        .getElementById(`palette-${next}`)
        ?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter" && results[active]) {
      event.preventDefault();
      void run(results[active]);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={toggle}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-[14vh] z-[91] w-[min(36rem,92vw)] -translate-x-1/2 overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
        >
          <Dialog.Title className="sr-only">Command menu</Dialog.Title>
          <input
            role="combobox"
            aria-expanded
            aria-controls="palette-list"
            aria-activedescendant={
              results[active] ? `palette-${active}` : undefined
            }
            aria-label="Search pages, work and writing"
            placeholder="Jump to…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            className="w-full border-b border-border bg-transparent px-5 py-4 font-mono text-sm outline-none placeholder:text-muted-foreground"
          />
          <ul
            id="palette-list"
            role="listbox"
            data-lenis-prevent
            className="max-h-[50vh] overflow-y-auto p-2"
          >
            {results.map((item, i) => (
              <li
                key={`${item.group}-${item.target}`}
                id={`palette-${i}`}
                role="option"
                aria-selected={i === active}
                onPointerMove={() => setActive(i)}
                onClick={() => void run(item)}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-sm",
                  i === active && "bg-muted text-brand",
                )}
              >
                <span className="truncate">{item.label}</span>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  {item.group}
                </span>
              </li>
            ))}
          </ul>
          <p
            role="status"
            className="border-t border-border px-5 py-2.5 font-mono text-[11px] text-muted-foreground"
          >
            {copied
              ? "Copied to clipboard."
              : results.length
                ? "↑↓ move · Enter open · Esc close"
                : "Nothing matches that."}
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
