import { createFileRoute, redirect } from "@tanstack/react-router";

// The Art page was renamed to Artwork; keep old /art links working.
export const Route = createFileRoute("/art")({
  beforeLoad: () => {
    throw redirect({ to: "/artwork", replace: true });
  },
});
