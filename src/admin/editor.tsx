import { Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  History,
  Loader2,
  Monitor,
  Plus,
  Redo2,
  Settings2,
  Smartphone,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  blockDefinitions,
  blockSummary,
  createBlock,
  definitionOf,
  newId,
  type Field,
} from "@/blocks/registry";
import { pageOrEmpty, pageInfo } from "@/content/pages";
import {
  blockSchema,
  pageSchema,
  type Block,
  type BlockType,
  type PageContent,
} from "@/content/schema";
import { setImageOverride } from "@/lib/image-url";
import { BackToPages, LogoutButton, SetupNotice, type AdminStatus } from "./admin-shell";
import { FieldsEditor, UploadContext, type UploadTools } from "./fields";
import { loadPage, pageHistory, publishPage } from "./server";
import { uploadPhoto } from "./upload";

type Upload = { path: string; sha: string };
type Draft = { page: PageContent; baseSha: string; uploads: Record<string, Upload> };

const pageFields: Field[] = [
  {
    kind: "text",
    key: "title",
    label: "Page title",
    help: "Shown in the browser tab and in Google.",
  },
  {
    kind: "textarea",
    key: "description",
    label: "Description",
    rows: 3,
    help: "The short text under the title in Google and when the link is shared.",
  },
  { kind: "text", key: "logoSuffix", label: "Word after the logo", placeholder: "tattoo" },
  {
    kind: "select",
    key: "background",
    label: "Page background",
    options: [
      { value: "plain", label: "Plain" },
      { value: "pattern", label: "Mountain pattern" },
    ],
  },
  {
    kind: "toggle",
    key: "hidden",
    label: "Hide from Google",
    help: "For design options and pages that aren't ready.",
  },
];

const storageKey = (slug: string) => `lmk-editor:${slug}`;

function readDraft(slug: string): Draft | null {
  try {
    const raw = window.localStorage.getItem(storageKey(slug));
    if (!raw) return null;
    const saved = JSON.parse(raw) as {
      page: unknown;
      baseSha?: string;
      uploads?: Record<string, Upload>;
    };
    return {
      page: pageSchema.parse(saved.page),
      baseSha: saved.baseSha ?? "",
      uploads: saved.uploads ?? {},
    };
  } catch {
    return null;
  }
}

function same(a: unknown, b: unknown) {
  return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * The editor for one page: the page as a stack of blocks (left), a live preview of the real
 * page (middle) and the fields of the selected block (right). Changes are kept in this browser
 * until Publish puts them on the live site.
 */
export function PageEditor({ slug, status }: { slug: string; status: AdminStatus }) {
  const info = pageInfo(slug);
  const canPublish = status.signedIn && status.publishingSet;

  // What's live (or about to be): the starting point for "unpublished changes".
  const [published, setPublished] = useState<{ page: PageContent; sha: string }>(() => ({
    page: pageOrEmpty(slug),
    sha: "",
  }));
  const [page, setPageState] = useState<PageContent>(() => pageOrEmpty(slug));
  const [uploads, setUploads] = useState<Record<string, Upload>>({});
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string | "page">(
    () => pageOrEmpty(slug).blocks[0]?.id ?? "page",
  );
  const [past, setPast] = useState<PageContent[]>([]);
  const [future, setFuture] = useState<PageContent[]>([]);
  const [ready, setReady] = useState(false);
  const [restored, setRestored] = useState(false);
  const [device, setDevice] = useState<"desktop" | "phone">("desktop");
  const [panel, setPanel] = useState<"blocks" | "preview" | "fields">("preview");
  const [adding, setAdding] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [notice, setNotice] = useState<{ tone: "good" | "bad"; text: string } | null>(null);

  // Load the latest published version and any unpublished draft from this browser.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      let base = { page: pageOrEmpty(slug), sha: "" };
      if (canPublish) {
        try {
          const latest = await loadPage({ data: { slug } });
          if (latest) base = latest;
        } catch {
          // Fall back to the version built into the site.
        }
      }
      if (cancelled) return;
      setPublished(base);
      const draft = readDraft(slug);
      if (draft && !same(draft.page, base.page)) {
        setPageState(draft.page);
        setUploads(draft.uploads);
        setRestored(true);
      } else {
        setPageState(base.page);
      }
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [slug, canPublish]);

  const dirty = ready && !same(page, published.page);

  // Keep the draft in this browser so nothing is lost on a reload.
  useEffect(() => {
    if (!ready) return;
    try {
      if (dirty) {
        window.localStorage.setItem(
          storageKey(slug),
          JSON.stringify({ page, baseSha: published.sha, uploads }),
        );
      } else window.localStorage.removeItem(storageKey(slug));
    } catch {
      // Storage full or blocked: the editor still works for this visit.
    }
  }, [page, uploads, dirty, ready, slug, published.sha]);

  // Warn before leaving with unpublished changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const setPage = useCallback((next: PageContent, record = true) => {
    setPageState((current) => {
      if (record) {
        setPast((list) => [...list.slice(-80), current]);
        setFuture([]);
      }
      return next;
    });
  }, []);

  const undo = useCallback(() => {
    setPast((list) => {
      const previous = list.at(-1);
      if (!previous) return list;
      setPageState((current) => {
        setFuture((next) => [current, ...next]);
        return previous;
      });
      return list.slice(0, -1);
    });
  }, []);

  const redo = useCallback(() => {
    setFuture((list) => {
      const next = list[0];
      if (!next) return list;
      setPageState((current) => {
        setPast((previous) => [...previous, current]);
        return next;
      });
      return list.slice(1);
    });
  }, []);

  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      if (!mod || event.key.toLowerCase() !== "z") return;
      const target = event.target as HTMLElement | null;
      // Let text fields undo their own typing.
      if (target?.closest("input, textarea")) return;
      event.preventDefault();
      if (event.shiftKey) redo();
      else undo();
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [undo, redo]);

  // ---------- Preview ----------

  const frame = useRef<HTMLIFrameElement>(null);
  const send = useCallback((message: Record<string, unknown>) => {
    frame.current?.contentWindow?.postMessage(message, window.location.origin);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(
      () => send({ type: "lmk-preview", page, images: previews }),
      120,
    );
    return () => window.clearTimeout(timer);
  }, [page, previews, send]);

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow)
        return;
      const message = event.data as { type?: string; id?: string };
      if (message.type === "lmk-ready")
        send({ type: "lmk-preview", page: pageRef.current, images: previewsRef.current });
      if (message.type === "lmk-pick" && message.id) {
        setSelected(message.id);
      }
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [send]);

  const pageRef = useRef(page);
  pageRef.current = page;
  const previewsRef = useRef(previews);
  previewsRef.current = previews;

  const select = (id: string | "page") => {
    setSelected(id);
    if (id !== "page") send({ type: "lmk-select", id });
    setPanel("fields");
  };

  // ---------- Blocks ----------

  const blocks = page.blocks;
  const selectedBlock = blocks.find((block) => block.id === selected);

  const updateBlock = (next: Record<string, unknown>) => {
    const parsed = blockSchema.safeParse(next);
    if (!parsed.success) return;
    setPage({
      ...page,
      blocks: blocks.map((block) => (block.id === parsed.data.id ? parsed.data : block)),
    });
  };

  const moveBlock = (index: number, by: number) => {
    const target = index + by;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    const [block] = next.splice(index, 1);
    if (block) next.splice(target, 0, block);
    setPage({ ...page, blocks: next });
  };

  const duplicateBlock = (index: number) => {
    const block = blocks[index];
    if (!block) return;
    const copy = { ...structuredClone(block), id: newId(block.type) } as Block;
    const next = [...blocks];
    next.splice(index + 1, 0, copy);
    setPage({ ...page, blocks: next });
    setSelected(copy.id);
  };

  const removeBlock = (index: number) => {
    const block = blocks[index];
    if (!block) return;
    if (!window.confirm(`Remove the “${definitionOf(block.type).name}” block from this page?`))
      return;
    setPage({ ...page, blocks: blocks.filter((_, i) => i !== index) });
    setSelected(blocks[index + 1]?.id ?? blocks[index - 1]?.id ?? "page");
  };

  const addBlock = (type: BlockType) => {
    const block = createBlock(type);
    const at = selectedBlock ? blocks.indexOf(selectedBlock) + 1 : blocks.length;
    const next = [...blocks];
    next.splice(at, 0, block);
    setPage({ ...page, blocks: next });
    setAdding(false);
    setSelected(block.id);
    setPanel("fields");
    window.setTimeout(() => send({ type: "lmk-select", id: block.id }), 300);
  };

  // ---------- Uploads and publishing ----------

  const uploadTools = useMemo<UploadTools>(
    () => ({
      canUpload: canPublish,
      upload: async (files) => {
        const sources: string[] = [];
        for (const file of files) {
          const result = await uploadPhoto(file);
          setUploads((current) => ({
            ...current,
            [result.src]: { path: result.path, sha: result.sha },
          }));
          setPreviews((current) => ({ ...current, [result.src]: result.data }));
          setImageOverride(result.src, result.data);
          sources.push(result.src);
        }
        return sources;
      },
    }),
    [canPublish],
  );

  const publish = async (force = false) => {
    setPublishing(true);
    setNotice(null);
    try {
      const result = await publishPage({
        data: { slug, page, uploads: Object.values(uploads), baseSha: published.sha, force },
      });
      if (!result.ok && result.conflict) {
        const overwrite = window.confirm(
          "This page was published from somewhere else since you opened it. Publish yours anyway and replace that version?",
        );
        if (overwrite) await publish(true);
        return;
      }
      setPublished({ page, sha: result.sha });
      setUploads({});
      setRestored(false);
      setNotice({ tone: "good", text: "Published. The live site updates in about a minute." });
    } catch (problem) {
      setNotice({
        tone: "bad",
        text: problem instanceof Error ? problem.message : "Publishing didn't work. Try again.",
      });
    } finally {
      setPublishing(false);
    }
  };

  const discard = () => {
    if (!window.confirm("Throw away all unpublished changes on this page?")) return;
    setPage(published.page);
    setUploads({});
    setRestored(false);
  };

  // ---------- Layout ----------

  const previewBox = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ width: 1000, height: 700 });
  useEffect(() => {
    const element = previewBox.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setBox({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  // The desktop preview is a 1440px wide screen, scaled down to fit.
  const frameWidth = device === "desktop" ? 1440 : 390;
  const scale = Math.min(1, (box.width - 32) / frameWidth);
  const frameHeight = (box.height - 32) / scale;

  const tab = (name: typeof panel) =>
    `px-3 py-2 text-xs font-semibold uppercase ${panel === name ? "text-interactive" : "text-muted-foreground"}`;

  return (
    <UploadContext.Provider value={uploadTools}>
      <div className="flex h-[100dvh] flex-col bg-background text-foreground">
        {/* Top bar */}
        <header className="flex min-h-14 flex-wrap items-center gap-x-4 gap-y-2 border-b border-structure/60 px-4 py-2">
          <BackToPages />
          <span className="font-display text-lg uppercase">{info.name}</span>
          <a
            href={info.path}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-xs font-semibold uppercase text-muted-foreground hover:text-interactive"
          >
            Live page <ArrowUpRight size={13} />
          </a>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <ToolButton label="Undo" disabled={!past.length} onClick={undo}>
              <Undo2 size={16} />
            </ToolButton>
            <ToolButton label="Redo" disabled={!future.length} onClick={redo}>
              <Redo2 size={16} />
            </ToolButton>
            <div className="mx-1 hidden h-6 w-px bg-structure/60 sm:block" />
            <ToolButton
              label="Desktop preview"
              active={device === "desktop"}
              onClick={() => setDevice("desktop")}
            >
              <Monitor size={16} />
            </ToolButton>
            <ToolButton
              label="Phone preview"
              active={device === "phone"}
              onClick={() => setDevice("phone")}
            >
              <Smartphone size={16} />
            </ToolButton>
            {canPublish ? (
              <ToolButton label="Saved versions" onClick={() => setShowHistory(true)}>
                <History size={16} />
              </ToolButton>
            ) : null}
            <div className="mx-1 hidden h-6 w-px bg-structure/60 sm:block" />
            {dirty ? (
              <button
                type="button"
                onClick={discard}
                className="px-2 text-xs font-semibold uppercase text-muted-foreground hover:text-destructive"
              >
                Discard
              </button>
            ) : null}
            <button
              type="button"
              disabled={!canPublish || !dirty || publishing}
              onClick={() => void publish()}
              title={canPublish ? undefined : "Publishing isn't set up yet"}
              className="flex min-h-10 items-center gap-2 bg-discipline px-4 text-sm font-semibold uppercase text-primary-foreground transition-colors hover:bg-interactive disabled:opacity-40"
            >
              {publishing ? (
                <Loader2 size={15} className="animate-spin" />
              ) : dirty ? null : (
                <Check size={15} />
              )}
              {publishing ? "Publishing" : dirty ? "Publish" : "Published"}
            </button>
            {status.signedIn ? <LogoutButton /> : null}
          </div>
        </header>

        {(!canPublish || restored || notice) && (
          <div className="grid gap-2 border-b border-structure/60 px-4 py-2">
            {!canPublish ? <SetupNotice status={status} /> : null}
            {restored && dirty ? (
              <p className="text-sm text-muted-foreground">
                Your unpublished changes from last time are back. Publish them, or Discard to start
                from the live page.
              </p>
            ) : null}
            {notice ? (
              <div className="flex items-start justify-between gap-3">
                <p
                  className={`text-sm ${notice.tone === "good" ? "text-interactive" : "text-destructive"}`}
                >
                  {notice.text}
                </p>
                <button
                  type="button"
                  onClick={() => setNotice(null)}
                  aria-label="Close message"
                  className="text-muted-foreground"
                >
                  <X size={15} />
                </button>
              </div>
            ) : null}
          </div>
        )}

        {/* Tabs on small screens */}
        <nav className="flex border-b border-structure/60 xl:hidden" aria-label="Editor panels">
          <button type="button" className={tab("blocks")} onClick={() => setPanel("blocks")}>
            Blocks
          </button>
          <button type="button" className={tab("preview")} onClick={() => setPanel("preview")}>
            Preview
          </button>
          <button type="button" className={tab("fields")} onClick={() => setPanel("fields")}>
            Edit
          </button>
        </nav>

        <div className="grid min-h-0 flex-1 xl:grid-cols-[18rem_minmax(0,1fr)_25rem]">
          {/* Blocks */}
          <aside
            className={`${panel === "blocks" ? "flex" : "hidden"} min-h-0 flex-col overflow-y-auto border-structure/60 p-3 xl:flex xl:border-r`}
            aria-label="Blocks on this page"
          >
            <button
              type="button"
              onClick={() => select("page")}
              className={`mb-3 flex items-center gap-2 border px-3 py-2.5 text-left text-sm ${selected === "page" ? "border-interactive" : "border-structure/60 hover:border-interactive/50"}`}
            >
              <Settings2 size={15} className="text-metadata" /> Page settings
            </button>
            <span className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-metadata">
              Blocks, top to bottom
            </span>
            <ol className="grid gap-1.5">
              {blocks.map((block, index) => (
                <li
                  key={block.id}
                  className={`border ${selected === block.id ? "border-interactive bg-interactive/5" : "border-structure/60"}`}
                >
                  <button
                    type="button"
                    onClick={() => select(block.id)}
                    className="grid w-full gap-0.5 px-3 pb-1 pt-2.5 text-left"
                  >
                    <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-metadata">
                      {String(index + 1).padStart(2, "0")} · {definitionOf(block.type).name}
                    </span>
                    <span className="truncate text-sm">{blockSummary(block) || "No heading"}</span>
                  </button>
                  <div className="flex justify-end px-1 pb-1">
                    <SmallButton
                      label="Move up"
                      disabled={index === 0}
                      onClick={() => moveBlock(index, -1)}
                    >
                      <ArrowUp size={14} />
                    </SmallButton>
                    <SmallButton
                      label="Move down"
                      disabled={index === blocks.length - 1}
                      onClick={() => moveBlock(index, 1)}
                    >
                      <ArrowDown size={14} />
                    </SmallButton>
                    <SmallButton label="Duplicate block" onClick={() => duplicateBlock(index)}>
                      <Copy size={13} />
                    </SmallButton>
                    <SmallButton label="Remove block" onClick={() => removeBlock(index)}>
                      <Trash2 size={13} />
                    </SmallButton>
                  </div>
                </li>
              ))}
            </ol>
            {adding ? (
              <div className="mt-3 grid gap-1.5 border border-interactive/60 p-2">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-interactive">
                    Add a block{selectedBlock ? " below the selected one" : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAdding(false)}
                    aria-label="Close"
                    className="text-muted-foreground"
                  >
                    <X size={15} />
                  </button>
                </div>
                {blockDefinitions.map((definition) => (
                  <button
                    key={definition.type}
                    type="button"
                    onClick={() => addBlock(definition.type)}
                    className="grid gap-0.5 border border-structure/50 px-3 py-2 text-left hover:border-interactive"
                  >
                    <span className="text-sm font-semibold">{definition.name}</span>
                    <span className="text-[13px] leading-snug text-muted-foreground">
                      {definition.description}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="mt-3 flex items-center justify-center gap-2 border border-dashed border-interactive/60 px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-interactive hover:border-interactive hover:bg-interactive/10"
              >
                <Plus size={14} /> Add block
              </button>
            )}
          </aside>

          {/* Preview */}
          <section
            ref={previewBox}
            className={`${panel === "preview" ? "block" : "hidden"} relative min-h-[60vh] overflow-hidden bg-[#05070b] xl:block xl:min-h-0`}
            aria-label="Preview"
          >
            <div
              className="absolute left-1/2 top-4 origin-top border border-structure/60 shadow-2xl"
              style={{
                width: frameWidth,
                height: frameHeight,
                transform: `translateX(-50%) scale(${scale})`,
              }}
            >
              <iframe
                ref={frame}
                title={`Preview of ${info.name}`}
                src={`/admin/preview/${slug}`}
                className="h-full w-full bg-background"
              />
            </div>
          </section>

          {/* Fields */}
          <aside
            className={`${panel === "fields" ? "block" : "hidden"} min-h-0 overflow-y-auto border-structure/60 p-4 xl:block xl:border-l`}
            aria-label="Edit"
          >
            {selected === "page" || !selectedBlock ? (
              <div className="grid gap-5">
                <PanelTitle title="Page settings" text={`Address: ${info.path}`} />
                <FieldsEditor
                  fields={pageFields}
                  value={page as unknown as Record<string, unknown>}
                  onChange={(next) => {
                    const parsed = pageSchema.safeParse({ ...next, blocks: page.blocks });
                    if (parsed.success) setPage(parsed.data);
                  }}
                />
              </div>
            ) : (
              <div className="grid gap-5">
                <PanelTitle
                  title={definitionOf(selectedBlock.type).name}
                  text={definitionOf(selectedBlock.type).description}
                />
                <FieldsEditor
                  key={selectedBlock.id}
                  fields={definitionOf(selectedBlock.type).fields}
                  value={selectedBlock as unknown as Record<string, unknown>}
                  onChange={updateBlock}
                />
              </div>
            )}
          </aside>
        </div>

        {showHistory ? (
          <HistoryPanel
            slug={slug}
            onClose={() => setShowHistory(false)}
            onLoad={(version) => {
              setPage(version);
              setShowHistory(false);
              setNotice({
                tone: "good",
                text: "Older version loaded. Publish to put it back on the site.",
              });
            }}
          />
        ) : null}
      </div>
    </UploadContext.Provider>
  );
}

function PanelTitle({ title, text }: { title: string; text: string }) {
  return (
    <div className="grid gap-1 border-b border-structure/60 pb-4">
      <h2 className="font-display text-xl uppercase">{title}</h2>
      <p className="text-[13px] leading-snug text-muted-foreground">{text}</p>
    </div>
  );
}

function ToolButton({
  label,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`grid h-9 w-9 place-items-center border transition-colors disabled:opacity-30 ${active ? "border-interactive text-interactive" : "border-transparent text-muted-foreground hover:text-interactive"}`}
    >
      {children}
    </button>
  );
}

function SmallButton({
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
      className="grid h-7 w-7 place-items-center text-muted-foreground transition-colors hover:text-interactive disabled:opacity-25"
    >
      {children}
    </button>
  );
}

type Version = Awaited<ReturnType<typeof pageHistory>>[number];

/** Earlier published versions of the page; any of them can be loaded and published again. */
function HistoryPanel({
  slug,
  onClose,
  onLoad,
}: {
  slug: string;
  onClose: () => void;
  onLoad: (page: PageContent) => void;
}) {
  const [versions, setVersions] = useState<Version[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState("");
  useEffect(() => {
    pageHistory({ data: { slug } })
      .then(setVersions)
      .catch((problem: unknown) =>
        setError(problem instanceof Error ? problem.message : "Couldn't load the versions."),
      );
  }, [slug]);

  const load = async (version: string) => {
    setLoading(version);
    try {
      const result = await loadPage({ data: { slug, version } });
      if (result) onLoad(result.page);
      else setError("That version can't be opened in the editor.");
    } catch {
      setError(
        "That version can't be opened in the editor (it may be from before the editor existed).",
      );
    } finally {
      setLoading("");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/70" onClick={onClose}>
      <aside
        className="ml-auto flex h-full w-full max-w-md flex-col border-l border-structure bg-card p-5"
        onClick={(event) => event.stopPropagation()}
        aria-label="Saved versions"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl uppercase">Saved versions</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-muted-foreground"
          >
            <X />
          </button>
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          Every publish is kept. Load an older version to check it in the preview, then Publish to
          put it back.
        </p>
        <ol className="mt-5 grid flex-1 content-start gap-2 overflow-y-auto">
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          {!versions && !error ? <Loader2 className="animate-spin text-muted-foreground" /> : null}
          {versions?.map((version, index) => (
            <li key={version.version} className="grid gap-1 border border-structure/60 p-3">
              <span className="text-sm">{version.message}</span>
              <span className="text-xs text-muted-foreground">
                {new Date(version.date).toLocaleString()} · {version.author}
                {index === 0 ? " · live now" : ""}
              </span>
              {index > 0 ? (
                <button
                  type="button"
                  onClick={() => void load(version.version)}
                  disabled={Boolean(loading)}
                  className="mt-1 flex w-fit items-center gap-1.5 text-xs font-semibold uppercase text-interactive disabled:opacity-40"
                >
                  {loading === version.version ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : null}
                  Load this version
                </button>
              ) : null}
            </li>
          ))}
        </ol>
        <Link
          to="/admin"
          className="text-xs font-semibold uppercase text-muted-foreground hover:text-interactive"
        >
          All pages
        </Link>
      </aside>
    </div>
  );
}
