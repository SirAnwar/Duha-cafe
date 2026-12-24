import { initHeader } from "./header.js";
import { initHours } from "./hours.js";
import { initMenu } from "./menu.js";
import { initBrew } from "./brew.js";
import { initCart } from "./cart.js";
import { initSweets } from "./sweets.js";
import { initBeans } from "./beans.js";
import { initFooter } from "./footer.js";

initHeader();
initHours();
initBrew();
initFooter();

// The cart waits for the menu, the sweets and the beans, because it needs their names and prices.
// Promise.all loads the three files at the same time, instead of one after the other.
const [menu, sweets, beans] = await Promise.all([initMenu(), initSweets(), initBeans()]);
initCart(menu, sweets, beans);
