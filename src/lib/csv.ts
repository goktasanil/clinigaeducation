/** Encode once at the CSV boundary. Never change stored or displayed text. */
export function escapeCsv(value: unknown): string {
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  const text = String(value ?? "");
  const prefix = text.normalize("NFKC").replace(/^[\s\p{Cf}]+/u, "");
  const quoteAsText = /^[=+\-@]/.test(prefix) || /^[\t\r\n]/.test(text);
  const safe = quoteAsText ? "'" + text : text;
  return quoteAsText || /[",;\n\r]/.test(safe) ? '"' + safe.replaceAll('"', '""') + '"' : safe;
}
