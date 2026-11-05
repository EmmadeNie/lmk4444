import { createFileRoute } from "@tanstack/react-router";
import { PageView } from "@/blocks/page-view";
import { getPage, pageHead } from "@/content/pages";

// Content lives in src/content/pages/installations.json and is edited at /admin/installations.
export const Route = createFileRoute("/installations")({
  head: () => pageHead("installations"),
  component: InstallationsPage,
});

function InstallationsPage() {
  return <PageView page={getPage("installations")} />;
}
