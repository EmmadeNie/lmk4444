import { createServerFn } from "@tanstack/react-start";
import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";
import { z } from "zod";
import { site as builtInSite } from "@/content/pages";
import {
  pageSchema,
  reservedSlugs,
  siteSchema,
  slugSchema,
  type SiteContent,
} from "@/content/schema";

/**
 * Server side of the site editor. Nothing here runs in the browser, so the password and the
 * GitHub key stay secret. Settings (Vercel → Project → Settings → Environment Variables):
 *
 * - ADMIN_PASSWORD  the password for /admin
 * - GITHUB_TOKEN    a fine-grained token with "Contents: read and write" on this repository
 * - GITHUB_REPO     optional, default "EmmadeNie/lmk4444"
 * - GITHUB_BRANCH   optional, default "main" (the branch Vercel deploys as the live site)
 *
 * Publishing commits the page's content file (and its new photos) to that branch in one commit; Vercel then
 * rebuilds the site, so every save is a version in the repository history and can be undone.
 */

const COOKIE = "lmk_admin";
const SESSION_DAYS = 30;

function env(name: string): string {
  const value = typeof process !== "undefined" ? process.env[name] : undefined;
  return value?.trim() ?? "";
}

function settings() {
  return {
    password: env("ADMIN_PASSWORD"),
    token: env("GITHUB_TOKEN"),
    repo: env("GITHUB_REPO") || "EmmadeNie/lmk4444",
    branch: env("GITHUB_BRANCH") || "main",
  };
}

// ---------- Session ----------

const encoder = new TextEncoder();

async function signingKey() {
  const { password, token } = settings();
  // Changing the password signs everyone out.
  const secret = env("SESSION_SECRET") || `${password}:${token}`;
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(`lmk-admin:${secret}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

function toHex(buffer: ArrayBuffer) {
  return [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function sign(value: string) {
  return toHex(await crypto.subtle.sign("HMAC", await signingKey(), encoder.encode(value)));
}

/** Compares two strings in constant time, so the password can't be guessed letter by letter. */
async function sameText(a: string, b: string) {
  const key = await signingKey();
  const [x, y] = await Promise.all([
    crypto.subtle.sign("HMAC", key, encoder.encode(a)),
    crypto.subtle.sign("HMAC", key, encoder.encode(b)),
  ]);
  const left = new Uint8Array(x);
  const right = new Uint8Array(y);
  let diff = 0;
  for (let i = 0; i < left.length; i++) diff |= (left[i] ?? 0) ^ (right[i] ?? 0);
  return diff === 0;
}

async function isSignedIn() {
  if (!settings().password) return false;
  const cookie = getCookie(COOKIE);
  if (!cookie) return false;
  const [expires, signature] = cookie.split(".");
  if (!expires || !signature || Number(expires) < Date.now()) return false;
  return sameText(signature, await sign(expires));
}

async function requireSignIn() {
  if (!(await isSignedIn())) throw new Error("Signed out. Log in again to continue.");
}

export const getAdminStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { password, token } = settings();
  return {
    passwordSet: Boolean(password),
    publishingSet: Boolean(token),
    signedIn: await isSignedIn(),
  };
});

export const adminLogin = createServerFn({ method: "POST" })
  .validator((data: { password: string }) => z.object({ password: z.string() }).parse(data))
  .handler(async ({ data }) => {
    const { password } = settings();
    if (!password) return { ok: false, error: "No admin password has been set up yet." };
    if (!(await sameText(data.password, password))) {
      // Slow down guessing.
      await new Promise((resolve) => setTimeout(resolve, 800));
      return { ok: false, error: "That password is not right." };
    }
    const expires = String(Date.now() + SESSION_DAYS * 86_400_000);
    setCookie(COOKIE, `${expires}.${await sign(expires)}`, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
      maxAge: SESSION_DAYS * 86_400,
    });
    return { ok: true, error: "" };
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  deleteCookie(COOKIE, { path: "/" });
  return { ok: true };
});

// ---------- GitHub ----------

function textFromBase64(base64: string) {
  const binary = atob(base64.replace(/\s/g, ""));
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

async function github(path: string, init: RequestInit = {}) {
  const { token, repo } = settings();
  if (!token) throw new Error("Publishing is not set up yet (GITHUB_TOKEN is missing).");
  const api = env("GITHUB_API_URL") || "https://api.github.com";
  const response = await fetch(`${api}/repos/${repo}${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "User-Agent": "lmk-site-editor",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
    },
  });
  return response;
}

async function githubError(response: Response) {
  const body = (await response.json().catch(() => ({}))) as { message?: string };
  return new Error(`GitHub said: ${body.message ?? response.statusText} (${response.status})`);
}

/** The file's current version on the live branch, or null when it doesn't exist yet. */
async function readFile(path: string, ref?: string) {
  const { branch } = settings();
  const response = await github(
    `/contents/${encodeURI(path)}?ref=${encodeURIComponent(ref ?? branch)}`,
  );
  if (response.status === 404) return null;
  if (!response.ok) throw await githubError(response);
  const file = (await response.json()) as { sha: string; content: string };
  return { sha: file.sha, text: textFromBase64(file.content) };
}

/** A file to write (content or an uploaded blob), or `sha: null` to delete it. */
type NewFile = { path: string } & ({ content: string } | { sha: string | null });

/** One commit on the live branch with all the given files, so one publish = one new version of the site. */
async function commitFiles(files: NewFile[], message: string) {
  const { branch } = settings();
  const call = async <T>(path: string, init?: RequestInit) => {
    const response = await github(path, init);
    if (!response.ok) throw await githubError(response);
    return (await response.json()) as T;
  };
  const head = await call<{ object: { sha: string } }>(`/git/ref/heads/${branch}`);
  const parent = await call<{ tree: { sha: string } }>(`/git/commits/${head.object.sha}`);
  const tree = await call<{ sha: string }>("/git/trees", {
    method: "POST",
    body: JSON.stringify({
      base_tree: parent.tree.sha,
      tree: files.map((file) => ({ mode: "100644", type: "blob", ...file })),
    }),
  });
  const commit = await call<{ sha: string }>("/git/commits", {
    method: "POST",
    body: JSON.stringify({ message, tree: tree.sha, parents: [head.object.sha] }),
  });
  await call(`/git/refs/heads/${branch}`, {
    method: "PATCH",
    body: JSON.stringify({ sha: commit.sha }),
  });
  return commit.sha;
}

const pagePath = (slug: string) => `src/content/pages/${slug}.json`;
const SITE_PATH = "src/content/site.json";

/** The latest list of pages from GitHub (falls back to the one built into the site). */
async function readSite() {
  const file = settings().token ? await readFile(SITE_PATH) : null;
  if (!file) return { sha: "", site: builtInSite };
  return { sha: file.sha, site: siteSchema.parse(JSON.parse(file.text)) };
}

const pageName = (site: SiteContent, slug: string) =>
  site.pages.find((page) => page.slug === slug)?.name ?? slug;

export const loadSite = createServerFn({ method: "GET" }).handler(async () => {
  await requireSignIn();
  if (!settings().token) return null;
  return readSite();
});

/**
 * Saves the list of pages: menu order, names and status. New pages get an empty content file;
 * pages left out are deleted, content file and all (they stay in the GitHub history).
 */
export const publishSite = createServerFn({ method: "POST" })
  .validator((data: { site: unknown; baseSha?: string; message: string }) =>
    z
      .object({ site: siteSchema, baseSha: z.string().optional(), message: z.string().max(120) })
      .parse(data),
  )
  .handler(async ({ data }) => {
    await requireSignIn();
    const current = await readSite();
    if (data.baseSha && current.sha && data.baseSha !== current.sha) {
      return {
        ok: false as const,
        error: "The pages were changed somewhere else. Reload and try again.",
        sha: current.sha,
      };
    }
    const before = new Set(current.site.pages.map((page) => page.slug));
    const after = new Set(data.site.pages.map((page) => page.slug));
    for (const slug of after) {
      if (!before.has(slug) && reservedSlugs.includes(slug)) {
        return {
          ok: false as const,
          error: `“/${slug}” is already used by the site.`,
          sha: current.sha,
        };
      }
    }
    const files: NewFile[] = [
      { path: SITE_PATH, content: `${JSON.stringify(data.site, null, 2)}\n` },
    ];
    for (const page of data.site.pages) {
      if (before.has(page.slug)) continue;
      const empty = pageSchema.parse({ title: `LMK — ${page.name}` });
      files.push({ path: pagePath(page.slug), content: `${JSON.stringify(empty, null, 2)}\n` });
    }
    for (const slug of before) {
      if (!after.has(slug) && slug !== "home" && (await readFile(pagePath(slug)))) {
        files.push({ path: pagePath(slug), sha: null });
      }
    }
    await commitFiles(files, `${data.message} (site editor)`);
    const saved = await readSite();
    return { ok: true as const, error: "", sha: saved.sha };
  });

/** Latest published content of a page, straight from GitHub (newer than the running site while a deploy is on its way). */
export const loadPage = createServerFn({ method: "GET" })
  .validator((data: { slug: string; version?: string }) =>
    z.object({ slug: slugSchema, version: z.string().optional() }).parse(data),
  )
  .handler(async ({ data }) => {
    await requireSignIn();
    if (!settings().token) return null;
    const file = await readFile(pagePath(data.slug), data.version);
    if (!file) return null;
    return { sha: file.sha, page: pageSchema.parse(JSON.parse(file.text)) };
  });

const uploadSchema = z.object({
  path: z.string().regex(/^public\/images\/uploads\/[\w.-]+$/),
  sha: z.string().regex(/^[0-9a-f]{40}$/),
});

export const publishPage = createServerFn({ method: "POST" })
  .validator(
    (data: {
      slug: string;
      page: unknown;
      uploads?: Array<{ path: string; sha: string }>;
      baseSha?: string;
      force?: boolean;
    }) =>
      z
        .object({
          slug: slugSchema,
          page: pageSchema,
          uploads: z.array(uploadSchema).max(200).optional(),
          baseSha: z.string().optional(),
          force: z.boolean().optional(),
        })
        .parse(data),
  )
  .handler(async ({ data }) => {
    await requireSignIn();
    const { site } = await readSite();
    if (!site.pages.some((page) => page.slug === data.slug)) {
      throw new Error("This page doesn't exist anymore.");
    }
    const path = pagePath(data.slug);
    const current = await readFile(path);
    if (current && data.baseSha && current.sha !== data.baseSha && !data.force) {
      return { ok: false as const, conflict: true, sha: current.sha };
    }
    const text = `${JSON.stringify(data.page, null, 2)}\n`;
    const json = JSON.stringify(data.page);
    // Only photos the page still uses go into the site.
    const uploads = (data.uploads ?? []).filter((upload) =>
      json.includes(`"/${upload.path.replace(/^public\//, "")}"`),
    );
    if (current?.text === text && !uploads.length) {
      return { ok: true as const, conflict: false, sha: current.sha };
    }
    await commitFiles(
      [{ path, content: text }, ...uploads],
      `Update the ${pageName(site, data.slug)} page (site editor)`,
    );
    const saved = await readFile(path);
    return { ok: true as const, conflict: false, sha: saved?.sha ?? "" };
  });

/** Saved versions of a page, newest first, for the History panel. */
export const pageHistory = createServerFn({ method: "GET" })
  .validator((data: { slug: string }) => z.object({ slug: slugSchema }).parse(data))
  .handler(async ({ data }) => {
    await requireSignIn();
    const { branch } = settings();
    const response = await github(
      `/commits?sha=${encodeURIComponent(branch)}&path=${encodeURIComponent(pagePath(data.slug))}&per_page=20`,
    );
    if (!response.ok) throw await githubError(response);
    const commits = (await response.json()) as Array<{
      sha: string;
      commit: { message: string; author: { name: string; date: string } };
    }>;
    return commits.map((item) => ({
      version: item.sha,
      message: item.commit.message.split("\n")[0] ?? "",
      author: item.commit.author.name,
      date: item.commit.author.date,
    }));
  });

const MAX_UPLOAD = 4_000_000;

/**
 * Stores a photo with GitHub without changing the site yet. It becomes part of the site when
 * the page that uses it is published (see `uploads` in publishPage).
 */
export const uploadImage = createServerFn({ method: "POST" })
  .validator((data: { name: string; data: string }) =>
    z.object({ name: z.string().max(200), data: z.string().max(MAX_UPLOAD * 1.4) }).parse(data),
  )
  .handler(async ({ data }) => {
    await requireSignIn();
    const match = data.data.match(/^data:image\/(jpeg|png|webp|gif);base64,(.+)$/);
    if (!match) throw new Error("Only JPG, PNG, WebP or GIF photos can be uploaded.");
    const extension = match[1] === "jpeg" ? "jpg" : match[1];
    const stem =
      data.name
        .replace(/\.[^.]+$/, "")
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60) || "photo";
    const stamp = new Date().toISOString().slice(0, 10);
    const random = Math.random().toString(36).slice(2, 7);
    const name = `${stamp}-${stem}-${random}.${extension}`;
    const response = await github("/git/blobs", {
      method: "POST",
      body: JSON.stringify({ content: match[2] ?? "", encoding: "base64" }),
    });
    if (!response.ok) throw await githubError(response);
    const blob = (await response.json()) as { sha: string };
    return { src: `/images/uploads/${name}`, path: `public/images/uploads/${name}`, sha: blob.sha };
  });
