import { initLanguage, restoreScroll } from "./i18n.js";
import { initHeader } from "./header.js";
import { initHours } from "./hours.js";
import { initMenu } from "./menu.js";
import { initBrew } from "./brew.js";
import { initCart } from "./cart.js";
import { initSweets } from "./sweets.js";
import { initBeans } from "./beans.js";
import { initFooter } from "./footer.js";
import { initTracking } from "./track.js";

// The texts first: every section builds its HTML in the chosen language
await initLanguage();

initTracking();
initHeader();
initHours();
initBrew();
initFooter();

// The cart waits for the menu, the sweets and the beans, because it needs their names and prices.
// Promise.all loads the three files at the same time, instead of one after the other.
const [menu, sweets, beans] = await Promise.all([initMenu(), initSweets(), initBeans()]);
initCart(menu, sweets, beans);

// After a language switch, back to the same place on the page
restoreScroll();
