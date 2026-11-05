import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageView } from "@/blocks/page-view";
import { getPage, isPageSlug } from "@/content/pages";
import { pageSchema, type PageContent } from "@/content/schema";
import { setImageOverrides } from "@/lib/image-url";

/**
 * The live preview inside the editor: the real page, drawn from the editor's unsaved content.
 * Messages (same site only): the editor sends { type: "lmk-preview", page, images } and
 * { type: "lmk-select", id }; the preview sends { type: "lmk-ready" } and { type: "lmk-pick", id }.
 */
export const Route = createFileRoute("/admin/preview/$slug")({
  beforeLoad: ({ params }) => {
    if (!isPageSlug(params.slug)) throw notFound();
  },
  head: () => ({ meta: [{ title: "Preview" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: Preview,
});

function Preview() {
  const { slug } = Route.useParams();
  const [page, setPage] = useState<PageContent>(() => getPage(isPageSlug(slug) ? slug : "home"));
  const [, setVersion] = useState(0);

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const message = event.data as {
        type?: string;
        page?: unknown;
        images?: Record<string, string>;
        id?: string;
      };
      if (message.type === "lmk-preview") {
        if (message.images) setImageOverrides(message.images);
        const parsed = pageSchema.safeParse(message.page);
        if (parsed.success) setPage(parsed.data);
        setVersion((count) => count + 1);
      }
      if (message.type === "lmk-select" && message.id) {
        const marker = document.querySelector(`[data-block-marker="${CSS.escape(message.id)}"]`);
        const next = marker?.nextElementSibling;
        if (marker) {
          const top = (next ?? marker).getBoundingClientRect().top + window.scrollY - 80;
          window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
        }
      }
    };
    window.addEventListener("message", receive);
    window.parent.postMessage({ type: "lmk-ready" }, window.location.origin);
    return () => window.removeEventListener("message", receive);
  }, []);

  // Clicking somewhere on the page selects the block there in the editor.
  useEffect(() => {
    const pick = (event: MouseEvent) => {
      // Stay on this page: links to other pages don't open inside the preview.
      const link = (event.target as Element | null)?.closest("a[href]");
      if (link && !link.getAttribute("href")?.startsWith("#")) event.preventDefault();
      const y = event.clientY + window.scrollY;
      const markers = [...document.querySelectorAll<HTMLElement>("[data-block-marker]")];
      let id = markers[0]?.dataset["blockMarker"];
      for (const marker of markers) {
        const top = marker.getBoundingClientRect().top + window.scrollY;
        if (top <= y) id = marker.dataset["blockMarker"];
      }
      if (id) window.parent.postMessage({ type: "lmk-pick", id }, window.location.origin);
    };
    document.addEventListener("click", pick, true);
    return () => document.removeEventListener("click", pick, true);
  }, []);

  return <PageView page={page} markers />;
}
