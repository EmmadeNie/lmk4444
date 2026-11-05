/**
 * Image addresses from content files. The editor registers freshly uploaded photos here so its
 * preview can show them before the site has been rebuilt with the new file.
 */
const overrides = new Map<string, string>();

export function setImageOverride(src: string, url: string) {
  overrides.set(src, url);
}

export function imageUrl(src: string) {
  return overrides.get(src) ?? src;
}

export function setImageOverrides(map: Record<string, string>) {
  for (const [src, url] of Object.entries(map)) overrides.set(src, url);
}
