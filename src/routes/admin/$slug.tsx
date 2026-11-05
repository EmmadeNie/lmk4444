import { createFileRoute, notFound } from "@tanstack/react-router";
import { AdminGate } from "@/admin/admin-shell";
import { PageEditor } from "@/admin/editor";
import { isPageSlug, pageInfo } from "@/content/pages";

export const Route = createFileRoute("/admin/$slug")({
  beforeLoad: ({ params }) => {
    if (!isPageSlug(params.slug)) throw notFound();
  },
  head: ({ params }) => ({
    meta: [
      {
        title: `Edit ${isPageSlug(params.slug) ? pageInfo(params.slug).name : "page"} · LMK editor`,
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  // The editor only runs in the browser: it reads drafts from this browser and measures the screen.
  ssr: false,
  component: EditPage,
});

function EditPage() {
  const { slug } = Route.useParams();
  if (!isPageSlug(slug)) return null;
  return <AdminGate>{(status) => <PageEditor key={slug} slug={slug} status={status} />}</AdminGate>;
}
