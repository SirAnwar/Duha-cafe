// ── Cart ──
// Keeps the order, shows it in a dialog, and saves it in the browser.
// The browser keeps only ids and quantities. Prices always come from the menu file.

import { escapeHtml, plusIcon, minusIcon } from "./html.js";
import { summarizeOrder, buildWhatsAppLink, createOrderNumber, formatMoney, GRINDS, grindText } from "./order.js";
import { renderReceipt, playPrintAnimation } from "./receipt.js";
import { t, plural, money } from "./i18n.js";
import { track } from "./track.js";

const STORAGE_KEY = "duha-cart";
const TOAST_TIME = 3000; // milliseconds

const menuItems = new Map(); // id → { id, name, price }
const cart = loadCart();     // { items: { id: quantity }, name, time, number, sentAt }
let toastTimer;
let lastAddedId = null;

// sweets is optional: if its file did not load, the drinks can still be ordered
export function initCart(menu, sweets, beans) {
  if (!menu) return; // the menu did not load, so there is nothing to order

  menu.categories.forEach((category) => {
    category.items.forEach((item) => menuItems.set(item.id, item));
  });
  sweets?.items.forEach((item) => menuItems.set(item.id, item));
  beans?.items.forEach((item) => menuItems.set(item.id, item));

  // An item that left the menu, or a broken quantity, leaves the cart
  Object.entries(cart.items).forEach(([id, quantity]) => {
    if (!menuItems.has(id) || !Number.isInteger(quantity) || quantity < 1) delete cart.items[id];
  });

  const dialog = document.getElementById("cart");
  const closeButton = document.getElementById("cart-close");
  const lines = document.getElementById("cart-lines");

  // Open and close
  document.getElementById("cart-open").addEventListener("click", () => dialog.showModal());
  document.getElementById("order-bar-open").addEventListener("click", () => dialog.showModal());
  closeButton.addEventListener("click", () => dialog.close());
  dialog.querySelector("[data-cart-close]").addEventListener("click", () => dialog.close());

  // A click on the dark area around the cart closes it
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  // Add from the menu. The buttons are built by js/menu.js, so we listen on their parent.
  document.getElementById("menu-columns").addEventListener("click", (event) => {
    const button = event.target.closest(".menu-item__button");
    if (button) addItem(button.dataset.itemId);
  });

  // Add from the sweets cards (built by js/sweets.js)
  document.getElementById("sweets-grid")?.addEventListener("click", (event) => {
    const button = event.target.closest(".sweet-card__add");
    if (button) addAndFocusStepper(button.dataset.itemId);
  });

  // Add a bag of beans (built by js/beans.js)
  document.getElementById("beans-list").addEventListener("click", (event) => {
    const button = event.target.closest(".bean__add");
    if (button) addAndFocusStepper(button.dataset.itemId);
  });

  // The − and + that show on the page once an item is in the order
  document.querySelector("main").addEventListener("click", (event) => {
    const button = event.target.closest("[data-add-slot] [data-change]");
    if (!button) return;

    const { itemId, change } = button.dataset;
    changeQuantity(itemId, Number(change));

    // Back at 0 the stepper hides: the focus goes to the Add button (or the menu row)
    const slot = findSlot(itemId);
    const target = cart.items[itemId]
      ? slot.querySelector(`[data-change="${change}"]`)
      : slot.querySelector("[data-add-button], .menu-item__button");
    target.focus();
  });

  // The grind of a bag of beans, inside the cart
  lines.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-grind]");
    if (!chip) return;

    const { itemId, grind } = chip.dataset;
    cart.grinds[itemId] = grind;
    cart.number = null; // a changed order gets a new number
    saveCart();
    render();
    lines.querySelector(`[data-item-id="${CSS.escape(itemId)}"][data-grind="${grind}"]`)?.focus();
  });

  // Plus and minus inside the cart
  lines.addEventListener("click", (event) => {
    const button = event.target.closest("[data-change]");
    if (!button) return;

    const { itemId, change } = button.dataset;
    changeQuantity(itemId, Number(change));

    // The list was rebuilt, so the focus goes back to the same button (or to Close)
    const sameButton = lines.querySelector(`[data-item-id="${CSS.escape(itemId)}"][data-change="${change}"]`);
    (sameButton ?? closeButton).focus();
    sameButton?.parentElement.querySelector(".stepper__value").classList.add(Number(change) > 0 ? "stepper__value--up" : "stepper__value--down");
  });

  // Pickup name and time
  const nameInput = document.getElementById("pickup-name");
  nameInput.value = cart.name;
  nameInput.addEventListener("input", () => {
    cart.name = nameInput.value;
    saveCart();
    if (cart.name.trim()) showNameError(false);
  });

  // Send on WhatsApp. The link is built at the moment of the click, so it has the latest order.
  document.getElementById("cart-whatsapp").addEventListener("click", (event) => {
    if (!cart.name.trim()) {
      event.preventDefault(); // stay here: the café needs a name to call at pickup
      track("order-missing-name");
      showNameError(true);
      nameInput.focus();
      return;
    }

    cart.number ??= createOrderNumber(); // sending the same order again keeps its number
    cart.sentAt = Date.now();
    saveCart();
    event.currentTarget.href = buildWhatsAppLink(cart, menuItems);

    // The ids and quantities only: never the customer's name
    const { count, total } = summarizeOrder(cart.items, menuItems, cart.grinds);
    track("order-sent", { number: cart.number, items: { ...cart.items }, count, total });

    // Show the receipt after the browser has followed the link
    setTimeout(() => {
      render();
      playPrintAnimation();
      document.getElementById("cart-title").focus();
      announce(t("cart.sent", { number: cart.number }));
    });
  });

  // The buttons under the receipt
  document.getElementById("receipt-print").addEventListener("click", () => window.print());

  document.getElementById("receipt-back").addEventListener("click", () => {
    cart.sentAt = null; // the order stays, so it can be sent again
    saveCart();
    render();
    document.getElementById("cart-title").focus();
  });

  document.getElementById("receipt-new").addEventListener("click", () => {
    cart.items = {};
    cart.number = null;
    cart.sentAt = null;
    saveCart();
    render();
    dialog.querySelector("[data-cart-close]").focus();
    announce(t("cart.newOrder"));
  });

  document.querySelectorAll("[data-pickup-time]").forEach((chip) => {
    chip.addEventListener("click", () => {
      cart.time = chip.dataset.pickupTime;
      saveCart();
      renderPickupTime();
    });
  });

  // The toast: Undo, and it waits while the mouse or the keyboard is on it
  const toast = document.getElementById("toast");
  document.getElementById("toast-undo").addEventListener("click", () => {
    if (lastAddedId) changeQuantity(lastAddedId, -1);
    hideToast();
  });
  ["mouseenter", "focusin"].forEach((type) => toast.addEventListener(type, () => clearTimeout(toastTimer)));
  ["mouseleave", "focusout"].forEach((type) => toast.addEventListener(type, startToastTimer));

  render();
}

function addItem(id) {
  if (!menuItems.has(id)) return;

  cart.items[id] = (cart.items[id] ?? 0) + 1;
  cart.number = null; // a changed order gets a new number when it is sent
  cart.sentAt = null;
  lastAddedId = id;
  saveCart();
  track("add-to-cart", { item: id, quantity: cart.items[id] });
  render();

  // The toast shows the first time only. After that the number on the page says it.
  const { name } = menuItems.get(id);
  if (cart.items[id] === 1) showToast(t("cart.added", { name }));
  else announce(t("cart.quantity", { name, quantity: cart.items[id] }));
}

// The Add button hides once the item is in the order, so the focus moves to its +
function addAndFocusStepper(id) {
  addItem(id);
  findSlot(id)?.querySelector('[data-change="1"]').focus();
}

function findSlot(id) {
  return document.querySelector(`[data-add-slot="${CSS.escape(id)}"]`);
}

function changeQuantity(id, change) {
  const quantity = (cart.items[id] ?? 0) + change;
  const name = menuItems.get(id).name;
  cart.number = null;
  cart.sentAt = null;

  track(quantity > 0 ? "change-quantity" : "remove-from-cart", { item: id, quantity: Math.max(quantity, 0) });

  if (quantity > 0) {
    cart.items[id] = quantity;
    announce(t("cart.quantity", { name, quantity }));
  } else {
    delete cart.items[id];
    announce(t("cart.removed", { name }));
  }

  saveCart();
  render();
}

function render() {
  const { lines, count, total, vat, subtotal } = summarizeOrder(cart.items, menuItems, cart.grinds);
  const countText = plural("cart.items", count);

  // The button in the header
  const badge = document.getElementById("cart-count");
  badge.textContent = count;
  badge.hidden = count === 0;
  document.getElementById("cart-open").setAttribute("aria-label", t("cart.button", { count: countText }));

  // The bar at the bottom of narrow screens
  document.getElementById("order-bar").hidden = count === 0;
  document.getElementById("order-bar-summary").innerHTML = `${countText} · ${money(formatMoney(total), "total")}`;

  // The cart itself
  const isSent = Boolean(cart.sentAt) && count > 0;
  document.getElementById("cart-title").textContent = isSent ? t("cart.sentTitle") : t("cart.title");
  document.getElementById("cart-summary").textContent = isSent
    ? t("cart.sentSummary", { number: cart.number })
    : t("cart.summary", { count: countText });
  document.getElementById("cart-empty").hidden = count > 0;
  document.getElementById("cart-filled").hidden = count === 0 || isSent;
  document.getElementById("cart-receipt").hidden = !isSent;
  if (isSent) renderReceipt(cart, menuItems);
  document.getElementById("cart-lines").innerHTML = lines.map(renderLine).join("");
  document.getElementById("cart-subtotal").textContent = formatMoney(subtotal);
  document.getElementById("cart-vat").textContent = formatMoney(vat);
  document.getElementById("cart-total").innerHTML = money(formatMoney(total), "total");

  renderPickupTime();
  renderSlots();
}

// On the page: the Add button for items not in the order, the − 1 + for the others
function renderSlots() {
  document.querySelectorAll("[data-add-slot]").forEach((slot) => {
    const id = slot.dataset.addSlot;
    const quantity = cart.items[id] ?? 0;
    const stepper = slot.querySelector(".stepper");
    const wasShown = !stepper.hidden;
    const name = menuItems.get(id)?.name ?? "";

    stepper.hidden = quantity === 0;
    const addButton = slot.querySelector("[data-add-button]");
    if (addButton) addButton.hidden = quantity > 0;

    stepper.querySelector('[data-change="-1"]').setAttribute("aria-label", t(quantity === 1 ? "stepper.remove" : "stepper.decrease", { name }));
    setStepperValue(stepper.querySelector(".stepper__value"), quantity, wasShown);
  });
}

// The new number slides in: from below when it goes up, from above when it goes down
function setStepperValue(element, value, animate) {
  const old = Number(element.textContent);
  if (old === value) return;

  element.textContent = value;
  if (!animate) return;
  element.classList.remove("stepper__value--up", "stepper__value--down");
  void element.offsetWidth; // makes the browser notice the removal, so the animation can run again
  element.classList.add(value > old ? "stepper__value--up" : "stepper__value--down");
}

function renderLine(line) {
  const name = escapeHtml(line.name);
  const id = escapeHtml(line.id);
  const minusLabel = t(line.quantity === 1 ? "stepper.remove" : "stepper.decrease", { name });

  return `
    <li class="cart__line">
      <div>
        <p class="cart__line-name">${name}</p>
        <p class="cart__line-unit">${t("cart.each", { price: formatMoney(line.price) })}</p>
      </div>
      <p class="cart__line-total">${formatMoney(line.lineTotal)}</p>
      <div class="stepper">
        <button class="stepper__button" type="button" data-item-id="${id}" data-change="-1" aria-label="${minusLabel}">${minusIcon(16)}</button>
        <span class="stepper__value">${line.quantity}</span>
        <button class="stepper__button" type="button" data-item-id="${id}" data-change="1" aria-label="${t("stepper.increase", { name })}">${plusIcon(16)}</button>
      </div>
      ${line.grind ? renderGrind(line, id, name) : ""}
    </li>`;
}

// Three chips under a bag of beans: Whole bean, Filter grind, Espresso grind
function renderGrind(line, id, name) {
  const chips = GRINDS.map((value) => {
    const isActive = value === line.grind;
    return `<button class="chip${isActive ? " chip--active" : ""}" type="button" data-item-id="${id}" data-grind="${value}" data-track="grind" data-track-item="${id}" data-track-grind="${value}" aria-pressed="${isActive}">${grindText(value)}</button>`;
  });

  return `<div class="cart__grind" role="group" aria-label="${t("cart.grind", { name })}">${chips.join("")}</div>`;
}

function renderPickupTime() {
  document.querySelectorAll("[data-pickup-time]").forEach((chip) => {
    const isActive = chip.dataset.pickupTime === cart.time;
    chip.classList.toggle("chip--active", isActive);
    chip.setAttribute("aria-pressed", String(isActive));
  });
}

function showNameError(isShown) {
  const input = document.getElementById("pickup-name");
  input.classList.toggle("field__input--error", isShown);
  input.setAttribute("aria-invalid", String(isShown));
  document.getElementById("pickup-name-error").hidden = !isShown;
}

// ── Toast and screen reader messages ──
function showToast(message) {
  document.getElementById("toast-text").textContent = message;
  document.getElementById("toast").hidden = false;
  announce(message);
  startToastTimer();
}

function startToastTimer() {
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, TOAST_TIME);
}

function hideToast() {
  document.getElementById("toast").hidden = true;
}

// A hidden line that screen readers read out loud when it changes
function announce(message) {
  document.getElementById("cart-announcer").textContent = message;
}

// ── Saving in the browser ──
function loadCart() {
  const empty = { items: {}, grinds: {}, name: "", time: "asap", number: null, sentAt: null };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return { ...empty, ...saved, items: { ...saved?.items }, grinds: { ...saved?.grinds } };
  } catch {
    return empty;
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Private mode or full storage: the cart still works until a refresh
  }
}
