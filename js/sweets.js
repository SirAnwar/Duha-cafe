// ── Sweets ──
// Loads the sweets from data/sweets.json and builds the photo cards.
// The plus button adds the item to the order (js/cart.js listens for it).

import { escapeHtml, plusIcon, quantityStepper } from "./html.js";
import { t, localize, money } from "./i18n.js";

// At step 59 this becomes the address of the sweets on the server
const SWEETS_URL = "data/sweets.json";
const IMAGE_FOLDER = "img/sweets/";


export async function initSweets() {
  const grid = document.getElementById("sweets-grid");

  try {
    const response = await fetch(SWEETS_URL);
    if (!response.ok) throw new Error(`Sweets request failed: ${response.status}`);
    const data = await response.json();
    const sweets = { items: data.items.map((item) => localize(item, ["name", "note"])) };

    grid.innerHTML = sweets.items.map(renderCard).join("");
    return sweets; // js/cart.js needs the names and prices
  } catch (error) {
    console.error(error);
    grid.outerHTML = `<p class="menu__fallback">${t("sweets.error")}</p>`;
  }
}

function renderCard(item) {
  const id = escapeHtml(item.id);
  const name = escapeHtml(item.name);
  const price = Number(item.price);

  // alt="" because the name is written under the photo, so a screen reader would say it twice.
  // loading="lazy": the browser loads the photo only when it gets close to the screen.
  return `
    <li class="sweet-card" data-add-slot="${id}">
      <img class="sweet-card__photo" src="${IMAGE_FOLDER}${escapeHtml(item.image)}" alt="" width="800" height="1000" loading="lazy" decoding="async">
      <div class="sweet-card__body">
        <h3 class="sweet-card__name">${name}</h3>
        <p class="sweet-card__note">${escapeHtml(item.note)}</p>
        <div class="sweet-card__footer">
          <span class="sweet-card__price">${money(price)}</span>
          <button class="icon-button sweet-card__add" type="button" data-item-id="${id}" data-add-button aria-label="${t("add.label", { name, price: t("price.spoken", { amount: price }) })}">${plusIcon(18)}</button>
          ${quantityStepper(id, name, { iconSize: 14, compact: true })}
        </div>
      </div>
    </li>`;
}
