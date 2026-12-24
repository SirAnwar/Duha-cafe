// ── Beans ──
// Loads the coffee beans from data/beans.json and builds one row for each bag.
// The Add button puts the bag in the order (js/cart.js listens for it).

import { escapeHtml } from "./menu.js";

// At step 59 this becomes the address of the beans on the server
const BEANS_URL = "data/beans.json";
const ROAST_STEPS = 5; // the meter has 5 segments, from light to dark

const PLUS_ICON =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

export async function initBeans() {
  const list = document.getElementById("beans-list");

  try {
    const response = await fetch(BEANS_URL);
    if (!response.ok) throw new Error(`Beans request failed: ${response.status}`);
    const beans = await response.json();

    list.innerHTML = beans.items.map(renderBean).join("");
    return beans; // js/cart.js needs the names and prices
  } catch (error) {
    console.error(error);
    list.innerHTML = '<p class="menu__fallback">The beans did not load. Refresh the page, or order on WhatsApp.</p>';
  }
}

function renderBean(bean) {
  const name = escapeHtml(bean.name);
  const roastName = escapeHtml(bean.roastName);
  const price = Number(bean.price);

  return `
    <article class="bean">
      <div class="bean__title">
        <h3 class="bean__name">${name}</h3>
        <p class="bean__origin">${escapeHtml(bean.origin)}</p>
      </div>
      <div class="bean__notes">
        <p class="bean__label">Tasting notes</p>
        <p class="bean__notes-text">${escapeHtml(bean.notes)}</p>
      </div>
      <div class="bean__roast">
        <p class="bean__label">Roast</p>
        <div class="meter" role="img" aria-label="Roast level ${bean.roast} of ${ROAST_STEPS}, ${roastName}">${renderMeter(bean.roast)}</div>
        <p class="bean__roast-name">${roastName}</p>
      </div>
      <div class="bean__buy">
        <p class="bean__price">${price} SAR<span class="bean__size">${escapeHtml(bean.size)} bag</span></p>
        <button class="btn btn--outline btn--small bean__add" type="button" data-item-id="${escapeHtml(bean.id)}" aria-label="Add ${name}, ${price} SAR">${PLUS_ICON}Add</button>
      </div>
    </article>`;
}

// 3 → three filled segments, then two empty ones
function renderMeter(level) {
  return Array.from({ length: ROAST_STEPS }, (_, index) => {
    const filled = index < level ? " meter__segment--filled" : "";
    return `<i class="meter__segment${filled}"></i>`;
  }).join("");
}
