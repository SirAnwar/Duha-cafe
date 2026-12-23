// ── Order ──
// Turns the cart into an order: lines, totals, number and the WhatsApp message.
// js/cart.js uses it now, and the receipt (step 26) will use it too.

export const WHATSAPP_NUMBER = "966500000000"; // the café's number (digits only, with the country code)
const PICKUP_PLACE = "Al Corniche";

export const PICKUP_TIMES = {
  asap: "ASAP (~10 min)",
  20: "In 20 min",
  40: "In 40 min",
};

// items: { id: quantity }. menuItems: a Map of id → { id, name, price }.
export function summarizeOrder(items, menuItems) {
  const lines = Object.entries(items).map(([id, quantity]) => {
    const item = menuItems.get(id);
    return { ...item, quantity, lineTotal: item.price * quantity };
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

// The text the café receives. *Stars* make bold text in WhatsApp.
export function buildWhatsAppMessage(cart, menuItems) {
  const { lines, total } = summarizeOrder(cart.items, menuItems);
  const pickupTime = PICKUP_TIMES[cart.time] ?? PICKUP_TIMES.asap;

  return [
    `*New order ${cart.number}*`,
    `Name: ${cart.name.trim()}`,
    `Pickup: ${pickupTime} · ${PICKUP_PLACE}`,
    "",
    ...lines.map((line) => `${line.quantity} × ${line.name} — ${formatMoney(line.lineTotal)}`),
    "",
    `*Total: SAR ${formatMoney(total)}*`,
    "VAT included · pay at pickup",
  ].join("\n");
}

// encodeURIComponent turns spaces, new lines and "×" into a form a link can carry
export function buildWhatsAppLink(cart, menuItems) {
  const message = buildWhatsAppMessage(cart, menuItems);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function formatMoney(amount) {
  return amount.toFixed(2);
}
