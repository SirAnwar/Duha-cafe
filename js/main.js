import { initHeader } from "./header.js";
import { initHours } from "./hours.js";
import { initMenu } from "./menu.js";
import { initBrew } from "./brew.js";
import { initCart } from "./cart.js";
import { initSweets } from "./sweets.js";

initHeader();
initHours();
initBrew();

// The cart waits for the menu and the sweets, because it needs their names and prices.
// Promise.all loads both files at the same time, instead of one after the other.
const [menu, sweets] = await Promise.all([initMenu(), initSweets()]);
initCart(menu, sweets);
