import { createFileRoute } from "@tanstack/react-router";
import { PageView } from "@/blocks/page-view";
import { getPage, pageHead } from "@/content/pages";

// Content lives in src/content/pages/shop.json and is edited at /admin/shop.
export const Route = createFileRoute("/shop")({
  head: () => pageHead("shop"),
  component: ShopPage,
});

function ShopPage() {
  return <PageView page={getPage("shop")} />;
}
