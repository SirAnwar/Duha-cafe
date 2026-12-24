# Manual test checklist

Every feature is tested by hand before a release, on three browsers:

- **Chrome** on Windows (desktop)
- **Firefox** on Windows (desktop)
- **Safari** on iPhone (phone)

✅ works · ❌ broken (see "Bugs found") · — does not apply · empty: not tested yet.
A bug is fixed as soon as it is found, then its row is tested again.

Last run: 24 December 2026, on the `v2` preview (https://v2--duha-cafe.netlify.app).

## Layout and navigation

| Test | Chrome | Firefox | Safari |
| --- | :---: | :---: | :---: |
| The page fits the screen, with no sideways scrolling | ✅ | ✅ | ✅ |
| Each menu link scrolls to its section, and the sticky header does not cover the title | ✅ | ✅ | ✅ |
| The link of the section being read is highlighted | ✅ | | |
| Phone: the menu button opens the menu; the close button and a link close it | ✅ | — | ✅ |
| The "Open now" badge matches the café hours in Riyadh time | ✅ | | |

## Menu, sweets and beans

| Test | Chrome | Firefox | Safari |
| --- | :---: | :---: | :---: |
| The category tabs jump to their category | ✅ | | |
| Tapping a drink adds it: a message shows "… added" with Undo | ✅ | ✅ | ✅ |
| Once added, the item shows − 1 +; the number slides up or down as it changes | ✅ | ✅ | ✅ |
| At 0 the Add button comes back | ✅ | ✅ | ✅ |
| Sweets photos load as the page scrolls, and the page does not jump | ✅ | ✅ | ✅ |
| A bag of beans can be added, with its roast level shown | ✅ | ✅ | ✅ |

## Brew calculator

| Test | Chrome | Firefox | Safari |
| --- | :---: | :---: | :---: |
| 2 cups of V60 gives 31 g of coffee and 500 ml of water | ✅ | | |
| Moving the slider counts the numbers up to the new value | ✅ | ✅ | ✅ |
| After a refresh, the last brewer and number of cups are still chosen | ✅ | | |

## Order

| Test | Chrome | Firefox | Safari |
| --- | :---: | :---: | :---: |
| Phone: the order bar shows the number of items and the total | ✅ | — | ✅ |
| The cart opens as a drawer on a computer and as a sheet on a phone | ✅ | ✅ | ✅ |
| + and − in the cart change the quantity; − at 1 removes the item | ✅ | ✅ | ✅ |
| Totals: 2 Spanish lattes = SAR 42.00, VAT 5.48, subtotal 36.52 | ✅ | | |
| A bag of beans asks for the grind (whole bean, filter, espresso) | ✅ | ✅ | ✅ |
| Sending without a name shows the error under the field | ✅ | ✅ | ✅ |
| WhatsApp opens with the order written, and the message arrives | ✅ | ✅ | ✅ |
| The receipt prints out of the printer with the same order | ✅ | ✅ | ✅ |
| Print receipt prints the receipt alone (iPhone: Share, then Print) | ✅ | ✅ | ✅ |
| Back to order, then Start a new order, both work | ✅ | ✅ | ✅ |
| Closing and opening the site again keeps the order and the language | ✅ | ✅ | ✅ |

## Visit and footer

| Test | Chrome | Firefox | Safari |
| --- | :---: | :---: | :---: |
| Today's row is highlighted in the opening hours | ✅ | | |
| The Google Maps button opens the address (iPhone: the Maps app) | ✅ | ✅ | ✅ |
| Phone: the Call button opens the dialer with the number | — | — | ✅ |
| The footer logo scrolls smoothly back to the top | ✅ | | |

## Arabic

| Test | Chrome | Firefox | Safari |
| --- | :---: | :---: | :---: |
| The language button turns the whole page to Arabic, right to left | ✅ | ✅ | ✅ |
| Switching keeps the order | ✅ | ✅ | ✅ |
| Prices show the riyal sign | ✅ | ✅ | ✅ |
| The WhatsApp message and the receipt are in Arabic | ✅ | ✅ | ✅ |
| The page opens in Arabic from a `?lang=ar` link | ✅ | | |

## Accessibility and motion

| Test | Chrome | Firefox | Safari |
| --- | :---: | :---: | :---: |
| The whole order can be made with the keyboard only (Tab, Enter, Space), with a visible focus ring | | | — |
| A screen reader says what changed ("Cortado added"). iPhone: VoiceOver | | | |
| With reduce motion on, nothing animates (Windows: Settings, Accessibility, Visual effects, Animation effects off. iPhone: Settings, Accessibility, Motion, Reduce Motion) | | | |

## Tracking

| Test | Chrome | Firefox | Safari |
| --- | :---: | :---: | :---: |
| Key actions write a `[track]` line in the console, with no customer name | ✅ | — | — |

## Bugs found

| Date | Browser | What happened | Fixed in |
| --- | --- | --- | --- |
| — | — | No bugs found in this run | — |
