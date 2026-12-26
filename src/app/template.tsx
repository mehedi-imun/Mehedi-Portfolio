import { ViewTransition } from "react";

/* A template remounts on every navigation, which is what lets the old page
 * leave and the new one arrive. Browsers without the API just swap. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
