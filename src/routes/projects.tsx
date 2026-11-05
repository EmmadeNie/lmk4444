import { createFileRoute } from "@tanstack/react-router";
import { PageView } from "@/blocks/page-view";
import { getPage, pageHead } from "@/content/pages";

// Content lives in src/content/pages/projects.json and is edited at /admin/projects.
export const Route = createFileRoute("/projects")({
  head: () => pageHead("projects"),
  component: ProjectsPage,
});

function ProjectsPage() {
  return <PageView page={getPage("projects")} />;
}
