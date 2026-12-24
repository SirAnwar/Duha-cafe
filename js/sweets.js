// ── Sweets ──
// Loads the sweets from data/sweets.json and builds the photo cards.
// The plus button adds the item to the order (js/cart.js listens for it).

import { escapeHtml } from "./menu.js";

// At step 59 this becomes the address of the sweets on the server
const SWEETS_URL = "data/sweets.json";
const IMAGE_FOLDER = "img/sweets/";

const PLUS_ICON =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

export async function initSweets() {
  const grid = document.getElementById("sweets-grid");

  try {
    const response = await fetch(SWEETS_URL);
    if (!response.ok) throw new Error(`Sweets request failed: ${response.status}`);
    const sweets = await response.json();

    grid.innerHTML = sweets.items.map(renderCard).join("");
    return sweets; // js/cart.js needs the names and prices
  } catch (error) {
    console.error(error);
    grid.outerHTML = '<p class="menu__fallback">The sweets did not load. Refresh the page, or order on WhatsApp.</p>';
  }
}

function renderCard(item) {
  const name = escapeHtml(item.name);
  const price = Number(item.price);

  // alt="" because the name is written under the photo, so a screen reader would say it twice.
  // loading="lazy": the browser loads the photo only when it gets close to the screen.
  return `
    <li class="sweet-card">
      <img class="sweet-card__photo" src="${IMAGE_FOLDER}${escapeHtml(item.image)}" alt="" width="800" height="1000" loading="lazy" decoding="async">
      <div class="sweet-card__body">
        <h3 class="sweet-card__name">${name}</h3>
        <p class="sweet-card__note">${escapeHtml(item.note)}</p>
        <div class="sweet-card__footer">
          <span class="sweet-card__price">${price} SAR</span>
          <button class="icon-button sweet-card__add" type="button" data-item-id="${escapeHtml(item.id)}" aria-label="Add ${name}, ${price} SAR">${PLUS_ICON}</button>
        </div>
      </div>
    </li>`;
}
