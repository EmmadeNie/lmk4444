# Site editor

LMK edits the site himself at **/admin**. Every page is a stack of blocks; the editor shows the
blocks on the left, a live preview of the real page in the middle and the fields of the selected
block on the right. Nothing goes live until he presses **Publish**.

## How it works

- Each page's content is a file in `src/content/pages/<page>.json`, a list of blocks.
- Publish saves that file (and any new photos, in `public/images/uploads/`) to the `main` branch
  of the GitHub repo in one commit. Vercel then rebuilds the site, which takes about a minute.
- Every publish is a saved version. The clock button in the editor lists them; load an older one
  and publish it to undo a change.
- Unpublished changes are kept in the browser, so a reload or a closed tab loses nothing.
- `src/content/site.json` lists the pages: their menu order, names and status (**In menu**,
  **Not in menu** = only through its address, **Offline** = nobody can open it). LMK manages it
  on the /admin page list: New page, status, move up/down, delete. These changes publish straight
  away. A new page starts empty and offline.
- Lovable keeps working: the content files sync to Lovable like any other change.

## Setting it up (once)

In Vercel, open the project → **Settings** → **Environment Variables** and add, for Production
and Preview:

| Name | Value |
| --- | --- |
| `ADMIN_PASSWORD` | The password for /admin. Use a long one. |
| `GITHUB_TOKEN` | A GitHub token that can save to this repository (see below). |

Then redeploy (Deployments → ⋯ → Redeploy) so the settings take effect.

**Making the GitHub token:** on GitHub go to Settings → Developer settings → Personal access
tokens → **Fine-grained tokens** → Generate new token. Name it "LMK site editor", pick an
expiration, choose **Only select repositories** → `lmk4444`, and under Repository permissions set
**Contents** to **Read and write**. Copy the token into `GITHUB_TOKEN`.

Optional settings: `GITHUB_REPO` (default `EmmadeNie/lmk4444`), `GITHUB_BRANCH` (default
`main`, the branch Vercel deploys as the live site) and `SESSION_SECRET`.

Without these settings the editor runs in **try-out mode**: everything works in the preview, but
nothing can be published or uploaded.

## Security

The password is checked on the server, never in the browser, and a wrong guess is slowed down.
After logging in, the browser keeps a signed cookie for 30 days. Changing `ADMIN_PASSWORD` logs
everyone out. The GitHub token only lives in Vercel and can only write to this one repository.

## For developers: adding a block type

1. Add its schema to `src/content/schema.ts` and to `blockSchema`.
2. Write its component in `src/blocks/` (it gets the block's content as `block`).
3. Add a case to `BlockView` in `src/blocks/page-view.tsx`.
4. Describe its fields in `src/blocks/registry.ts`.

Pages need no code: every `src/content/pages/<slug>.json` listed in `site.json` is served at
`/<slug>` by `src/routes/$slug.tsx` (Home by `src/routes/index.tsx`), and the menu follows
`site.json`.
