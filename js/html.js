// ── HTML helpers ──
// Small pieces that several files use when they build HTML.

import { t } from "./i18n.js";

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

// The − 1 + control that shows instead of an Add button once the item is in the order.
// id and name must already be escaped. js/cart.js shows it, hides it and sets the number.
export function quantityStepper(id, name, { iconSize = 16, compact = false } = {}) {
  return `
    <div class="stepper${compact ? " stepper--compact" : ""}" role="group" aria-label="${t("stepper.group", { name })}" hidden>
      <button class="stepper__button" type="button" data-item-id="${id}" data-change="-1" aria-label="${t("stepper.remove", { name })}">${minusIcon(iconSize)}</button>
      <span class="stepper__value">0</span>
      <button class="stepper__button" type="button" data-item-id="${id}" data-change="1" aria-label="${t("stepper.increase", { name })}">${plusIcon(iconSize)}</button>
    </div>`;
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
