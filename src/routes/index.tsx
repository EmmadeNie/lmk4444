import { createFileRoute } from "@tanstack/react-router";
import { PageView } from "@/blocks/page-view";
import { getPage, pageHead } from "@/content/pages";

// Content lives in src/content/pages/home.json and is edited at /admin/home.
export const Route = createFileRoute("/")({
  head: () => pageHead("home"),
  component: HomePage,
});

function HomePage() {
  return <PageView page={getPage("home")} />;
}
