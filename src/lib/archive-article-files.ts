// A post needs only the quarter of the archive manifest matching its UUID.
export function loadArchiveManifest(id: string) {
  if (/^[0-3]/.test(id)) return import("./archive-posts-0-3");
  if (/^[4-7]/.test(id)) return import("./archive-posts-4-7");
  if (/^[89ab]/.test(id)) return import("./archive-posts-89ab");
  if (/^[c-f]/.test(id)) return import("./archive-posts-c-f");
  throw Error("Invalid archive identity");
}
