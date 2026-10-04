import { createFileRoute } from "@tanstack/react-router";
import { AboutBanner } from "@/components/about-banner";
import { SiteShell } from "@/components/site-shell";
import { WhatIDo } from "@/components/what-i-do";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LMK — Interdisciplinary artist" },
      {
        name: "description",
        content: "LMK creates work across tattoo, installation, projects, and limited editions.",
      },
      { property: "og:title", content: "LMK — Interdisciplinary artist" },
      {
        property: "og:description",
        content: "Tattoo, installation, projects, and limited editions by LMK.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <SiteShell>
      <AboutBanner headingLevel="h1" fitScreen overlapped pinned />
      <WhatIDo />
    </SiteShell>
  );
}
