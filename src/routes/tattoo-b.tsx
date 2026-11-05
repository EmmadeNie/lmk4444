import { createFileRoute } from "@tanstack/react-router";
import { PageView } from "@/blocks/page-view";
import { getPage, pageHead } from "@/content/pages";

// Content lives in src/content/pages/tattoo-b.json and is edited at /admin/tattoo-b.
export const Route = createFileRoute("/tattoo-b")({
  head: () => pageHead("tattoo-b"),
  component: TattooPageB,
});

function TattooPageB() {
  return <PageView page={getPage("tattoo-b")} />;
}
