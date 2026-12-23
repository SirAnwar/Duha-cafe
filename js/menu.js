// ── Menu ──
// Loads the menu from data/menu.json and builds the buttons.
// On narrow screens, colors the link of the category being read.

import { watchActiveLinks } from "./header.js";

// At step 59 this becomes the address of the menu on the server
const MENU_URL = "data/menu.json";

const PLUS_ICON =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

export async function initMenu() {
  const columns = document.getElementById("menu-columns");
  const jumpNav = document.getElementById("menu-jump");

  try {
    const response = await fetch(MENU_URL);
    if (!response.ok) throw new Error(`Menu request failed: ${response.status}`);
    const menu = await response.json();

    columns.innerHTML = menu.categories.map(renderCategory).join("");
    jumpNav.innerHTML = menu.categories.map(renderJumpLink).join("");

    watchActiveLinks(
      jumpNav.querySelectorAll(".tabs__tab"),
      columns.querySelectorAll(".menu__category")
    );

    return menu; // js/cart.js needs the names and prices
  } catch (error) {
    console.error(error);
    columns.innerHTML =
      '<p class="menu__fallback">The menu did not load. Refresh the page, or order on WhatsApp.</p>';
  }
}

function renderCategory(category, index) {
  const number = String(index + 1).padStart(2, "0"); // 1 → "01"

  return `
    <div class="menu__category" id="menu-${escapeHtml(category.id)}">
      <div class="menu__category-head">
        <span class="menu__category-number" aria-hidden="true">${number}</span>
        <h3 class="menu__category-title">${escapeHtml(category.name)}</h3>
      </div>
      <ul class="menu__items">${category.items.map(renderItem).join("")}</ul>
    </div>`;
}

function renderItem(item) {
  const name = escapeHtml(item.name);
  const price = Number(item.price);
  const note = item.note ? `<p class="menu-item__note">${escapeHtml(item.note)}</p>` : "";

  // The cart (step 25) finds the item by data-item-id
  return `
    <li class="menu-item">
      <button class="menu-item__button" type="button" data-item-id="${escapeHtml(item.id)}" aria-label="Add ${name}, ${price} SAR">
        <span class="menu-item__name">${name}</span>
        <span class="menu-item__dots"></span>
        <span class="menu-item__price">${price}</span>
        <span class="menu-item__add">${PLUS_ICON}</span>
      </button>
      ${note}
    </li>`;
}

function renderJumpLink(category) {
  return `<a class="tabs__tab" href="#menu-${escapeHtml(category.id)}">${escapeHtml(category.name)}</a>`;
}

// Turns the characters that mean something in HTML into plain text.
// The menu will come from the server later, so a name like "<b>" must show as text.
// js/cart.js uses it too.
export function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
