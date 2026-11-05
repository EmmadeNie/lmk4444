import { createFileRoute, notFound } from "@tanstack/react-router";
import { PageView } from "@/blocks/page-view";
import { livePage, pageHead } from "@/content/pages";

// Every page except Home: /tattoo, /installations, and any page added in the editor.
// The list of pages is src/content/site.json; each page's blocks are src/content/pages/<slug>.json.
export const Route = createFileRoute("/$slug")({
  beforeLoad: ({ params }) => {
    if (params.slug === "home" || !livePage(params.slug)) throw notFound();
  },
  head: ({ params }) => pageHead(params.slug),
  component: SitePage,
});

function SitePage() {
  const { slug } = Route.useParams();
  const page = livePage(slug);
  return page ? <PageView page={page} /> : null;
}
