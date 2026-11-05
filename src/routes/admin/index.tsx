import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, PenLine } from "lucide-react";
import { AdminGate, AdminHome, BackToPages, LogoutButton, SetupNotice } from "@/admin/admin-shell";
import { blockSummary, definitionOf } from "@/blocks/registry";
import { getPage, sitePages } from "@/content/pages";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [{ title: "LMK editor" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: AdminIndex,
});

function AdminIndex() {
  return (
    <AdminGate>
      {(status) => (
        <AdminHome>
          <header className="border-b border-structure/60">
            <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
              <BackToPages />
              {status.signedIn ? <LogoutButton /> : null}
            </div>
          </header>
          <main className="mx-auto grid max-w-5xl gap-8 px-5 py-10">
            <div className="grid gap-3">
              <span className="text-xs font-semibold uppercase text-discipline">Your website</span>
              <h1 className="font-display text-4xl uppercase leading-none sm:text-5xl">Pages</h1>
              <p className="max-w-xl text-muted-foreground">
                Pick a page to change its texts, photos and blocks. You see the result in a preview
                before anything goes live.
              </p>
            </div>
            <SetupNotice status={status} />
            <ul className="grid gap-3 sm:grid-cols-2">
              {sitePages.map((entry) => {
                const page = getPage(entry.slug);
                return (
                  <li
                    key={entry.slug}
                    className="group border border-structure/60 transition-colors hover:border-interactive"
                  >
                    <Link
                      to="/admin/$slug"
                      params={{ slug: entry.slug }}
                      className="grid gap-3 p-5"
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <h2 className="font-display text-2xl uppercase">{entry.name}</h2>
                        <span className="text-xs text-metadata">{entry.path}</span>
                      </div>
                      <ol className="grid gap-1 text-sm text-muted-foreground">
                        {page.blocks.map((block) => (
                          <li key={block.id} className="truncate">
                            <span className="text-foreground/80">
                              {definitionOf(block.type).name}
                            </span>
                            {blockSummary(block) ? ` · ${blockSummary(block)}` : ""}
                          </li>
                        ))}
                      </ol>
                      <span className="flex items-center gap-1.5 text-xs font-semibold uppercase text-interactive">
                        <PenLine size={14} /> Edit page
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="flex w-fit items-center gap-1.5 text-xs font-semibold uppercase text-muted-foreground hover:text-interactive"
            >
              Open the live site <ArrowUpRight size={14} />
            </a>
          </main>
        </AdminHome>
      )}
    </AdminGate>
  );
}
