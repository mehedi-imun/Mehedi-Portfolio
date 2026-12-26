"use client";

import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { siteConfig } from "@/lib/site";

const TOPICS = ["Web app", "Mobile app", "API & backend", "AI agent / RAG", "Something else"];

const field =
  "peer w-full border-b border-border bg-transparent pb-3 pt-2 text-lg outline-none transition-colors placeholder:text-muted-foreground/60";
const label =
  "block font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground";

/* A field with its number, and an underline that draws in on focus. */
function Field({
  number,
  name,
  children,
}: {
  number: string;
  name: string;
  children: React.ReactNode;
}) {
  return (
    <label className="relative block">
      <span className={label}>
        <span className="text-brand">{number}</span> {name}
      </span>
      {children}
      <span
        aria-hidden
        className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-brand transition-transform duration-500 ease-out peer-focus:scale-x-100"
      />
    </label>
  );
}

export default function ContactForm() {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [handedOff, setHandedOff] = useState(false);

  /*
   * The site is static -- there is nowhere to POST to -- so the composed
   * message is handed to the visitor's own mail client, and the form says so.
   */
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name"));
    const subject = `${topic}: enquiry from ${name}`;
    const body = `${data.get("message")}\n\n--\n${name}\n${data.get("email")}`;
    window.location.href = `mailto:${siteConfig.email}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
    setHandedOff(true);
  };

  return (
    <form
      onSubmit={handleSubmit}
      onChange={() => setHandedOff(false)}
      className="space-y-9"
    >
      <fieldset>
        <legend className={label}>
          <span className="text-brand">01</span> What are we building?
        </legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {TOPICS.map((item) => (
            <label key={item} className="cursor-pointer">
              <input
                type="radio"
                name="topic"
                value={item}
                checked={topic === item}
                onChange={() => setTopic(item)}
                className="peer sr-only"
              />
              <span className="block rounded-full border border-border px-4 py-2 text-sm transition-colors hover:border-brand/60 peer-checked:border-brand peer-checked:bg-brand peer-checked:text-black peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand">
                {item}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-9 sm:grid-cols-2">
        <Field number="02" name="Your name">
          <input name="name" required autoComplete="name" placeholder="Jane Doe" className={field} />
        </Field>
        <Field number="03" name="Your email">
          <input name="email" type="email" required autoComplete="email" placeholder="jane@company.com" className={field} />
        </Field>
      </div>

      <Field number="04" name="The idea">
        <textarea name="message" required rows={3} placeholder="Tell me what you want to ship, and by when." className={`${field} resize-none`} />
      </Field>

      <div>
        <button
          type="submit"
          className="group flex w-full items-center justify-between gap-4 rounded-full bg-gradient-to-r from-brand to-[#ffc08f] py-2 pl-8 pr-2 text-lg font-semibold text-black transition-shadow hover:shadow-[0_0_48px_-8px_var(--brand)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
        >
          Send it over
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black text-brand">
            <ArrowUpRight aria-hidden className="h-5 w-5 transition-transform duration-300 group-hover:rotate-45" />
          </span>
        </button>
        <p aria-live="polite" className="mt-4 text-center text-sm text-muted-foreground">
          {handedOff
            ? "Your email app should have opened. If nothing happened, use the address beside this form."
            : "Opens in your own email app, so you keep a copy."}
        </p>
      </div>
    </form>
  );
}
