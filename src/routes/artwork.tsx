import { createFileRoute } from "@tanstack/react-router";
import { PageView } from "@/blocks/page-view";
import { getPage, pageHead } from "@/content/pages";

// Content lives in src/content/pages/artwork.json and is edited at /admin/artwork.
export const Route = createFileRoute("/artwork")({
  head: () => pageHead("artwork"),
  component: ArtworkPage,
});

function ArtworkPage() {
  return <PageView page={getPage("artwork")} />;
}
