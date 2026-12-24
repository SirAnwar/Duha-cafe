// ── HTML helpers ──
// Small pieces that several files use when they build HTML.

// Turns the characters that mean something in HTML into plain text.
// The data will come from the server later, so a name like "<b>" must show as text.
export function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// The plus and minus icons, at the size each place needs (in px)
export function plusIcon(size) {
  return icon(size, "M12 5v14M5 12h14");
}

export function minusIcon(size) {
  return icon(size, "M5 12h14");
}

function icon(size, path) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
}
