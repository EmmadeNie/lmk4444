import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, ArrowUpRight, Loader2, PenLine, Plus, Trash2, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import {
  AdminGate,
  AdminHome,
  BackToPages,
  LogoutButton,
  SetupNotice,
  type AdminStatus,
} from "@/admin/admin-shell";
import { loadSite, publishSite } from "@/admin/server";
import { blockSummary, definitionOf } from "@/blocks/registry";
import { getPage, pagePath, site as builtInSite } from "@/content/pages";
import { reservedSlugs, slugSchema, type PageStatus, type SiteContent } from "@/content/schema";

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
                Pick a page to change its texts, photos and blocks. Here you can also add pages,
                choose which ones are in the menu, and remove pages.
              </p>
            </div>
            <SetupNotice status={status} />
            <PageList status={status} />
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

const statuses: Array<{ value: PageStatus; label: string; help: string }> = [
  { value: "menu", label: "In menu", help: "Live and in the site menu." },
  { value: "unlisted", label: "Not in menu", help: "Live, but only through its address." },
  { value: "offline", label: "Offline", help: "Nobody can open it." },
];

/** Turns a page name into an address: "Paintings & prints" → "paintings-prints". */
function toSlug(name: string) {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/, "");
}

function PageList({ status }: { status: AdminStatus }) {
  const canPublish = status.signedIn && status.publishingSet;
  const navigate = useNavigate();
  const [site, setSite] = useState<SiteContent>(builtInSite);
  const [sha, setSha] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "good" | "bad"; text: string } | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!canPublish) return;
    loadSite()
      .then((latest) => {
        if (latest) {
          setSite(latest.site);
          setSha(latest.sha);
        }
      })
      .catch(() => setMessage({ tone: "bad", text: "Couldn't load the latest list of pages." }));
  }, [canPublish]);

  /** Every change to the list is published straight away. */
  const save = async (next: SiteContent, text: string, done?: string) => {
    if (!canPublish) {
      setMessage({
        tone: "bad",
        text: "Adding, moving and removing pages works once publishing is set up.",
      });
      return false;
    }
    setBusy(true);
    setMessage(null);
    try {
      const result = await publishSite({ data: { site: next, baseSha: sha, message: text } });
      if (!result.ok) {
        setMessage({ tone: "bad", text: result.error });
        return false;
      }
      setSite(next);
      setSha(result.sha);
      setMessage({ tone: "good", text: done ?? "Saved. The live site updates in about a minute." });
      return true;
    } catch (problem) {
      setMessage({
        tone: "bad",
        text: problem instanceof Error ? problem.message : "Saving didn't work.",
      });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const pages = site.pages;
  const setStatus = (slug: string, value: PageStatus) => {
    const page = pages.find((entry) => entry.slug === slug);
    if (!page || page.status === value) return;
    void save(
      { pages: pages.map((entry) => (entry.slug === slug ? { ...entry, status: value } : entry)) },
      `Set ${page.name} to ${statuses.find((option) => option.value === value)?.label.toLowerCase()}`,
    );
  };
  const move = (index: number, by: number) => {
    const target = index + by;
    // Home stays first.
    if (target < 1 || target >= pages.length) return;
    const next = [...pages];
    const [page] = next.splice(index, 1);
    if (!page) return;
    next.splice(target, 0, page);
    void save({ pages: next }, `Move ${page.name} in the menu`);
  };
  const remove = (slug: string) => {
    const page = pages.find((entry) => entry.slug === slug);
    if (!page) return;
    const sure = window.confirm(
      `Delete the page “${page.name}” (${pagePath(slug)})?\n\nIts blocks and texts are removed from the site. It can still be brought back from the GitHub history if needed.`,
    );
    if (!sure) return;
    void save(
      { pages: pages.filter((entry) => entry.slug !== slug) },
      `Delete the ${page.name} page`,
      `“${page.name}” is deleted. The live site updates in about a minute.`,
    );
  };
  const add = async (name: string, slug: string) => {
    const ok = await save(
      { pages: [...pages, { slug, name, status: "offline" }] },
      `Add the ${name} page`,
    );
    if (ok) await navigate({ to: "/admin/$slug", params: { slug } });
  };

  return (
    <div className="grid gap-4">
      {message ? (
        <div className="flex items-start justify-between gap-3">
          <p
            className={`text-sm ${message.tone === "good" ? "text-interactive" : "text-destructive"}`}
          >
            {message.text}
          </p>
          <button
            type="button"
            onClick={() => setMessage(null)}
            aria-label="Close message"
            className="text-muted-foreground"
          >
            <X size={15} />
          </button>
        </div>
      ) : null}
      <ol className="grid gap-3">
        {pages.map((entry, index) => {
          const page = getPage(entry.slug);
          const isHome = entry.slug === "home";
          return (
            <li
              key={entry.slug}
              className="grid gap-4 border border-structure/60 p-5 md:grid-cols-[minmax(0,1fr)_auto]"
            >
              <div className="grid min-w-0 gap-2">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h2 className="font-display text-2xl uppercase">{entry.name}</h2>
                  <a
                    href={pagePath(entry.slug)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-metadata hover:text-interactive"
                  >
                    {pagePath(entry.slug)}
                  </a>
                </div>
                {page ? (
                  <ol className="grid gap-0.5 text-sm text-muted-foreground">
                    {page.blocks.length === 0 ? <li>No blocks yet</li> : null}
                    {page.blocks.map((block) => (
                      <li key={block.id} className="truncate">
                        <span className="text-foreground/80">{definitionOf(block.type).name}</span>
                        {blockSummary(block) ? ` · ${blockSummary(block)}` : ""}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-sm text-muted-foreground">New page, not on the site yet.</p>
                )}
                <Link
                  to="/admin/$slug"
                  params={{ slug: entry.slug }}
                  className="mt-1 flex w-fit items-center gap-1.5 text-xs font-semibold uppercase text-interactive hover:underline"
                >
                  <PenLine size={14} /> Edit page
                </Link>
              </div>
              <div className="grid content-start gap-3 md:justify-items-end">
                {isHome ? (
                  <span className="text-xs text-muted-foreground">
                    Home is always live. The logo links to it.
                  </span>
                ) : (
                  <div
                    className="flex flex-wrap gap-1.5"
                    role="radiogroup"
                    aria-label={`Where ${entry.name} shows`}
                  >
                    {statuses.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={entry.status === option.value}
                        title={option.help}
                        disabled={busy}
                        onClick={() => setStatus(entry.slug, option.value)}
                        className={`border px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors disabled:opacity-50 ${
                          entry.status === option.value
                            ? option.value === "offline"
                              ? "border-commerce bg-commerce/10 text-foreground"
                              : "border-interactive bg-interactive/15 text-foreground"
                            : "border-structure/70 text-muted-foreground hover:border-interactive/60 hover:text-foreground"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}
                {isHome ? null : (
                  <div className="flex items-center gap-1">
                    <IconButton
                      label="Move up in the menu"
                      disabled={busy || index <= 1}
                      onClick={() => move(index, -1)}
                    >
                      <ArrowUp size={15} />
                    </IconButton>
                    <IconButton
                      label="Move down in the menu"
                      disabled={busy || index === pages.length - 1}
                      onClick={() => move(index, 1)}
                    >
                      <ArrowDown size={15} />
                    </IconButton>
                    <IconButton
                      label={`Delete ${entry.name}`}
                      disabled={busy}
                      onClick={() => remove(entry.slug)}
                    >
                      <Trash2 size={14} />
                    </IconButton>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {adding ? (
        <NewPageForm
          taken={pages.map((page) => page.slug)}
          busy={busy}
          onCancel={() => setAdding(false)}
          onAdd={(name, slug) => void add(name, slug)}
        />
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => setAdding(true)}
          className="flex items-center justify-center gap-2 border border-dashed border-interactive/60 px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.08em] text-interactive hover:border-interactive hover:bg-interactive/10 disabled:opacity-40"
        >
          {busy ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} New page
        </button>
      )}
    </div>
  );
}

function NewPageForm({
  taken,
  busy,
  onCancel,
  onAdd,
}: {
  taken: string[];
  busy: boolean;
  onCancel: () => void;
  onAdd: (name: string, slug: string) => void;
}) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const address = slugTouched ? slug : toSlug(name);
  const problem = !address
    ? ""
    : !slugSchema.safeParse(address).success
      ? "Use lowercase letters, numbers and dashes."
      : taken.includes(address) || reservedSlugs.includes(address)
        ? "This address is already in use."
        : "";

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !address || problem) return;
    onAdd(name.trim(), address);
  };

  return (
    <form onSubmit={submit} className="grid gap-4 border border-interactive/60 p-5">
      <h2 className="font-display text-xl uppercase">New page</h2>
      <label className="grid gap-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-metadata">
          Name
        </span>
        <input
          autoFocus
          value={name}
          maxLength={60}
          placeholder="Paintings"
          onChange={(event) => setName(event.target.value)}
          className="w-full border border-structure/70 bg-background px-3 py-2 outline-none focus:border-interactive"
        />
      </label>
      <label className="grid gap-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-metadata">
          Address
        </span>
        <div className="flex items-center border border-structure/70 focus-within:border-interactive">
          <span className="pl-3 text-muted-foreground">/</span>
          <input
            value={address}
            maxLength={40}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(event.target.value.toLowerCase());
            }}
            className="w-full bg-background px-1 py-2 outline-none"
          />
        </div>
        {problem ? <span className="text-[13px] text-destructive">{problem}</span> : null}
      </label>
      <p className="text-[13px] text-muted-foreground">
        The page starts empty and offline. Add blocks in the editor, then set it to “In menu” or
        “Not in menu” when it's ready.
      </p>
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={busy || !name.trim() || !address || Boolean(problem)}
          className="flex min-h-10 items-center gap-2 bg-discipline px-4 text-sm font-semibold uppercase text-primary-foreground hover:bg-interactive disabled:opacity-40"
        >
          {busy ? <Loader2 size={15} className="animate-spin" /> : null} Create page
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-3 text-xs font-semibold uppercase text-muted-foreground hover:text-foreground"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function IconButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid h-9 w-9 place-items-center border border-structure/60 text-muted-foreground transition-colors hover:border-interactive hover:text-interactive disabled:opacity-30"
    >
      {children}
    </button>
  );
}
