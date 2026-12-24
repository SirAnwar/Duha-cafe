// ── Menu ──
// Loads the menu from data/menu.json and builds the buttons.
// On narrow screens, colors the link of the category being read.

import { escapeHtml, plusIcon, quantityStepper } from "./html.js";
import { watchActiveLinks } from "./header.js";
import { t, localize } from "./i18n.js";

// At step 59 this becomes the address of the menu on the server
const MENU_URL = "data/menu.json";


export async function initMenu() {
  const columns = document.getElementById("menu-columns");
  const jumpNav = document.getElementById("menu-jump");

  try {
    const response = await fetch(MENU_URL);
    if (!response.ok) throw new Error(`Menu request failed: ${response.status}`);
    const data = await response.json();

    // The names and notes in the chosen language, so the cart and the message use them too
    const menu = {
      categories: data.categories.map((category) => ({
        ...localize(category, ["name"]),
        items: category.items.map((item) => localize(item, ["name", "note"])),
      })),
    };

    columns.innerHTML = menu.categories.map(renderCategory).join("");
    jumpNav.innerHTML = menu.categories.map(renderJumpLink).join("");

    watchActiveLinks(
      jumpNav.querySelectorAll(".tabs__tab"),
      columns.querySelectorAll(".menu__category")
    );

    return menu; // js/cart.js needs the names and prices
  } catch (error) {
    console.error(error);
    columns.innerHTML = `<p class="menu__fallback">${t("menu.error")}</p>`;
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
  const id = escapeHtml(item.id);
  const note = item.note ? `<p class="menu-item__note">${escapeHtml(item.note)}</p>` : "";

  // The cart finds the item by data-item-id, and the stepper by data-add-slot
  return `
    <li class="menu-item" data-add-slot="${id}">
      <div class="menu-item__row">
        <button class="menu-item__button" type="button" data-item-id="${id}" aria-label="${t("add.label", { name, price: t("price.spoken", { amount: price }) })}">
          <span class="menu-item__name">${name}</span>
          <span class="menu-item__dots"></span>
          <span class="menu-item__price">${price}</span>
          <span class="menu-item__add">${plusIcon(14)}</span>
        </button>
        ${quantityStepper(id, name, { iconSize: 14, compact: true })}
      </div>
      ${note}
    </li>`;
}

function renderJumpLink(category) {
  return `<a class="tabs__tab" href="#menu-${escapeHtml(category.id)}" data-track="menu-section" data-track-section="${escapeHtml(category.id)}">${escapeHtml(category.name)}</a>`;
}

