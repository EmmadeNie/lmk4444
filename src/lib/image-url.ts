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
