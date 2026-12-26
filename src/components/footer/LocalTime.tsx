"use client";

import { useSyncExternalStore } from "react";

const format = () =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  }).format(new Date());

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 10_000);
  return () => window.clearInterval(timer);
}

/* The time where the work happens. Blank until mounted: a server-rendered
 * clock would be the build's time. */
export default function LocalTime() {
  const time = useSyncExternalStore(subscribe, format, () => "--:--");
  return <span className="tabular-nums">{time}</span>;
}
