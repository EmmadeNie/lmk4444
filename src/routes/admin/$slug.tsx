import { createFileRoute, notFound } from "@tanstack/react-router";
import { AdminGate } from "@/admin/admin-shell";
import { PageEditor } from "@/admin/editor";
import { pageInfo } from "@/content/pages";
import { slugSchema } from "@/content/schema";

export const Route = createFileRoute("/admin/$slug")({
  beforeLoad: ({ params }) => {
    if (!slugSchema.safeParse(params.slug).success) throw notFound();
  },
  head: ({ params }) => ({
    meta: [
      {
        title: `Edit ${pageInfo(params.slug).name} · LMK editor`,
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
  return <AdminGate>{(status) => <PageEditor key={slug} slug={slug} status={status} />}</AdminGate>;
}
