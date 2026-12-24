// ── Receipt ──
// Fills the receipt that shows after the order is sent on WhatsApp.
// It reads the same order as the WhatsApp message (js/order.js), so both always match.

import { escapeHtml } from "./menu.js";
import { summarizeOrder, formatMoney, lineName, PICKUP_TIMES } from "./order.js";

// The café is in Riyadh's time zone, so the receipt uses it on every device
const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Riyadh" });
const timeFormat = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Riyadh" });

export function renderReceipt(cart, menuItems) {
  const { lines, total, vat, subtotal } = summarizeOrder(cart.items, menuItems, cart.grinds);

  setText("receipt-number", cart.number);
  setText("receipt-date", formatReceiptDate(new Date(cart.sentAt)));
  setText("receipt-name", cart.name.trim());
  setText("receipt-pickup", PICKUP_TIMES[cart.time] ?? PICKUP_TIMES.asap);
  document.getElementById("receipt-lines").innerHTML = lines.map(renderLine).join("");
  setText("receipt-subtotal", formatMoney(subtotal));
  setText("receipt-vat", formatMoney(vat));
  setText("receipt-total", formatMoney(total));
}

// The paper feeds out of the printer in small jumps, like a real one.
// Only right after sending: a refresh shows the receipt ready.
export function playPrintAnimation() {
  const feed = document.getElementById("receipt-feed");
  feed.classList.remove("receipt-feed--printing");
  void feed.offsetWidth; // makes the browser notice the removal, so the animation can start again
  feed.classList.add("receipt-feed--printing");
}

// "23 Dec 2026 · 3:30 PM"
export function formatReceiptDate(date) {
  return `${dateFormat.format(date)} · ${timeFormat.format(date)}`;
}

function renderLine(line) {
  return `
    <li class="receipt__row">
      <span>${line.quantity} × ${escapeHtml(lineName(line))}</span>
      <span>${formatMoney(line.lineTotal)}</span>
    </li>`;
}

function setText(id, text) {
  document.getElementById(id).textContent = text;
}
