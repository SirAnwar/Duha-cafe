// ── Order ──
// Turns the cart into an order: lines, totals, number and the WhatsApp message.
// js/cart.js and js/receipt.js use it, so the message and the receipt always match.

import { t } from "./i18n.js";

export const WHATSAPP_NUMBER = "966553170700"; // the café's number (digits only, with the country code)
const PICKUP_TIMES = ["asap", "20", "40"];

// The grind choices for a bag of beans. The first one is the default.
export const GRINDS = ["whole", "filter", "espresso"];

// "asap" → "ASAP (~10 min)" or "بأسرع وقت (~10 دقائق)"
export function pickupTimeText(time) {
  return t(`pickup.${PICKUP_TIMES.includes(time) ? time : "asap"}`);
}

export function grindText(grind) {
  return t(`grind.${grind}`);
}

// items: { id: quantity }. menuItems: a Map of id → { id, name, price }.
// grinds: { id: "filter" }, only for bags of beans (the items with "grind": true).
export function summarizeOrder(items, menuItems, grinds = {}) {
  const lines = Object.entries(items).map(([id, quantity]) => {
    const item = menuItems.get(id);
    const grind = item.grind ? (GRINDS.includes(grinds[id]) ? grinds[id] : GRINDS[0]) : null;
    return { ...item, quantity, grind, lineTotal: item.price * quantity };
  });

  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const total = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const vat = (total * 15) / 115; // the menu prices already include 15% VAT

  return { lines, count, total, vat, subtotal: total - vat };
}

// Four random digits, like "#4821".
// A number in order (1, 2, 3 … every day) needs the server, so it comes at step 59.
export function createOrderNumber() {
  const digits = Math.floor(Math.random() * 10000);
  return `#${String(digits).padStart(4, "0")}`;
}

// The text the café receives, in the customer's language. *Stars* make bold text in WhatsApp.
export function buildWhatsAppMessage(cart, menuItems) {
  const { lines, total } = summarizeOrder(cart.items, menuItems, cart.grinds);
  const time = pickupTimeText(cart.time);

  return [
    t("message.title", { number: cart.number }),
    t("message.name", { name: cart.name.trim() }),
    t("message.pickup", { time, place: t("pickup.place") }),
    "",
    ...lines.map((line) => `${line.quantity} × ${lineName(line)} — ${formatMoney(line.lineTotal)}`),
    "",
    t("message.total", { amount: formatMoney(total) }),
    t("message.footer"),
  ].join("\n");
}

// encodeURIComponent turns spaces, new lines and "×" into a form a link can carry
export function buildWhatsAppLink(cart, menuItems) {
  const message = buildWhatsAppMessage(cart, menuItems);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

// "Ethiopia Guji (Filter grind)" for beans, the plain name for everything else
export function lineName(line) {
  return line.grind ? `${line.name} (${grindText(line.grind)})` : line.name;
}

export function formatMoney(amount) {
  return amount.toFixed(2);
}
