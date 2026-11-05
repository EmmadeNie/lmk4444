import { createFileRoute } from "@tanstack/react-router";
import { PageView } from "@/blocks/page-view";
import { getPage, pageHead } from "@/content/pages";

// Content lives in src/content/pages/tattoo.json and is edited at /admin/tattoo.
export const Route = createFileRoute("/tattoo")({
  head: () => pageHead("tattoo"),
  component: TattooPage,
});

function TattooPage() {
  return <PageView page={getPage("tattoo")} />;
}
