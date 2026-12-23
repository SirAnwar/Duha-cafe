import { initHeader } from "./header.js";
import { initHours } from "./hours.js";
import { initMenu } from "./menu.js";
import { initBrew } from "./brew.js";
import { initCart } from "./cart.js";

initHeader();
initHours();
initBrew();

// The cart waits for the menu, because it needs the names and prices
const menu = await initMenu();
initCart(menu);
