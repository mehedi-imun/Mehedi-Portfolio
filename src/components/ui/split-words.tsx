"use client";

import { motion } from "motion/react";
import { Fragment, useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/* A heading whose words rise one after another out of their own line. */
export function SplitWords({ text }: { text: string }) {
  // False on the server and during hydration, so both render the same markup.
  const still = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
  if (still) return text;

  return (
    <motion.span
      initial="down"
      whileInView="up"
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ staggerChildren: 0.07 }}
    >
      {text.split(" ").map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          {i > 0 ? " " : null}
          {/* Padding keeps descenders inside the mask. */}
          <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
            <motion.span
              className="inline-block"
              variants={{
                down: { y: "115%", rotate: 4 },
                up: { y: 0, rotate: 0 },
              }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              {word}
            </motion.span>
          </span>
        </Fragment>
      ))}
    </motion.span>
  );
}
