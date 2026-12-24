// ── Tracking ──
// Counts what visitors do: add to the order, send it, open the map, switch language...
// For now each event is written in the console. With the server (step 47 and after),
// track() will send it there, and the owner's dashboard will show the numbers.
// Never send personal details here: no names, no phone numbers.

import { lang } from "./i18n.js";

// track("add-to-cart", { item: "cortado", quantity: 2 })
export function track(name, details = {}) {
  const event = {
    name,
    ...details,
    language: lang,                  // how many visitors use Arabic
    time: new Date().toISOString(),  // the busy hours
  };

  console.log("[track]", event);
}

// Links and buttons in the page only need a mark, for example:
//   data-track="open-maps" data-track-from="button"
// Every other data-track-… mark becomes a detail: data-track-from="button" → { from: "button" }.
export function initTracking() {
  document.addEventListener("click", (event) => {
    const element = event.target.closest("[data-track]");
    if (!element) return;

    const details = {};
    Object.entries(element.dataset).forEach(([key, value]) => {
      if (key.startsWith("track") && key !== "track") {
        const name = key.slice("track".length); // "trackFrom" → "From"
        details[name[0].toLowerCase() + name.slice(1)] = value;
      }
    });

    track(element.dataset.track, details);
  });
}
