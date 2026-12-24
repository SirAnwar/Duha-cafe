// ── Language ──
// English by default, Arabic (right to left) with the button at the top.
// The little script in the <head> of index.html picks the language before the page shows,
// and writes it on <html lang>. This file reads it from there, so the choice lives in one place.

const STORAGE_KEY = "duha-lang";
const SCROLL_KEY = "duha-scroll"; // where the visitor was, so switching language does not jump to the top

export const lang = document.documentElement.lang === "ar" ? "ar" : "en";

// "nu-latn": the numbers stay 1 2 3 in Arabic. "ca-gregory": dates use the Gregorian calendar.
export const locale = lang === "ar" ? "ar-SA-u-nu-latn-ca-gregory" : "en-US";

// The Saudi riyal sign (public domain, from the Saudi Central Bank). It takes the color of the text.
const RIYAL_SIGN = `<svg class="riyal" viewBox="0 0 1124.14 1256.39" fill="currentColor" role="img" aria-label="ريال"><path d="M699.62,1113.02h0c-20.06,44.48-33.32,92.75-38.4,143.37l424.51-90.24c20.06-44.47,33.31-92.75,38.4-143.37l-424.51,90.24Z"/><path d="M1085.73,895.8c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.33v-135.2l292.27-62.11c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.27V66.13c-50.67,28.45-95.67,66.32-132.25,110.99v403.35l-132.25,28.11V0c-50.67,28.44-95.67,66.32-132.25,110.99v525.69l-295.91,62.88c-20.06,44.47-33.33,92.75-38.42,143.37l334.33-71.05v170.26l-358.3,76.14c-20.06,44.47-33.32,92.75-38.4,143.37l375.04-79.7c30.53-6.35,56.77-24.4,73.83-49.24l68.78-101.97v-.02c7.14-10.55,11.3-23.27,11.3-36.97v-149.98l132.25-28.11v270.4l424.53-90.28Z"/></svg>`;

const pluralRules = new Intl.PluralRules(locale);
let strings = {};

// Loads the texts of the language, then translates the page
export async function initLanguage() {
  strings = (await loadStrings(lang)) ?? (await loadStrings("en")) ?? {};

  saveLanguage(lang);
  showLanguageInLink();
  translatePage();
  initLanguageButtons();

  // The page was hidden while the Arabic texts arrived (see the <head>)
  document.documentElement.classList.remove("is-translating");
}

async function loadStrings(language) {
  try {
    const response = await fetch(`data/i18n/${language}.json`);
    if (!response.ok) throw new Error(`Language request failed: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error(error);
    return null;
  }
}

// t("cart.added", { name: "Cortado" }) → "Cortado added" or "تمت إضافة كورتادو"
export function t(key, values = {}) {
  const text = strings[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (match, name) => (name in values ? values[name] : match));
}

// plural("cart.items", 3) → "3 items" or "3 أصناف".
// Arabic has six forms (zero, one, two, few, many, other); English has two.
export function plural(key, count) {
  const form = pluralRules.select(count);
  const formKey = `${key}.${form}` in strings ? `${key}.${form}` : `${key}.other`;
  return t(formKey, { count });
}

// A field of a data file: { "en": "Cortado", "ar": "كورتادو" } → the text of this language
export function pick(field) {
  if (field && typeof field === "object") return field[lang] ?? field.en;
  return field;
}

// Copies an item with its text fields in this language, so the rest of the code reads plain text
export function localize(item, fields) {
  const copy = { ...item };
  fields.forEach((field) => {
    if (field in copy) copy[field] = pick(copy[field]);
  });
  return copy;
}

// A price as HTML: "21 SAR" in English, "21" and the riyal sign in Arabic.
// style "total" gives "SAR 21.00" in English, as in the cart and the receipt.
export function money(amount, style = "tag") {
  return t(style === "total" ? "price.total" : "price.tag", { amount, riyal: RIYAL_SIGN });
}

// Every element with data-i18n gets its text, every element with data-i18n-label its aria-label
function translatePage() {
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-label]").forEach((element) => {
    element.setAttribute("aria-label", t(element.dataset.i18nLabel));
  });

  document.title = t("meta.title");
  document.querySelector('meta[name="description"]').content = t("meta.description");
}

// ── The language buttons ──
// The header buttons show the other language. The mobile menu has both, with the current one pressed.
function initLanguageButtons() {
  const other = lang === "ar" ? "en" : "ar";

  document.querySelectorAll("[data-lang-switch]").forEach((button) => {
    button.lang = other;
    button.dataset.track = "switch-language"; // js/track.js counts it
    button.dataset.trackTo = other;
    button.setAttribute("aria-label", other === "ar" ? "التبديل إلى العربية" : "Switch to English");
    const text = button.querySelector(".lang-button__text") ?? button;
    if (button.classList.contains("lang-button--square")) text.textContent = other === "ar" ? "ع" : "EN";
    else text.textContent = other === "ar" ? "العربية" : "English";

    button.addEventListener("click", () => switchLanguage(other));
  });

  document.querySelectorAll("[data-lang]").forEach((button) => {
    const isCurrent = button.dataset.lang === lang;
    button.classList.toggle("segmented__option--active", isCurrent);
    button.setAttribute("aria-pressed", String(isCurrent));
    if (!isCurrent) {
      button.dataset.track = "switch-language";
      button.dataset.trackTo = button.dataset.lang;
      button.addEventListener("click", () => switchLanguage(button.dataset.lang));
    }
  });
}

// Saves the choice, keeps the place on the page, and opens the page again in the other language.
// The order and the brew choice are saved in the browser, so nothing is lost.
function switchLanguage(next) {
  saveLanguage(next);
  try {
    sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
  } catch {
    // Private mode: the page opens at the top
  }
  location.assign(linkFor(next));
}

// After the sections are built, goes back to where the visitor was before switching
export function restoreScroll() {
  try {
    const y = sessionStorage.getItem(SCROLL_KEY);
    if (y === null) return;
    sessionStorage.removeItem(SCROLL_KEY);
    window.scrollTo({ top: Number(y), behavior: "instant" });
  } catch {
    // Private mode: nothing was saved
  }
}

// The Arabic page has its own link (?lang=ar), so it can be shared, or put on Instagram and a QR code
function linkFor(language) {
  const url = new URL(location.href);
  if (language === "ar") url.searchParams.set("lang", "ar");
  else url.searchParams.delete("lang");
  url.hash = "";
  return url;
}

// A visitor who comes back to the plain link in Arabic sees ?lang=ar in the address bar too
function showLanguageInLink() {
  history.replaceState(null, "", linkFor(lang) + location.hash);
}

function saveLanguage(language) {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Private mode: the link still carries the language
  }
}
