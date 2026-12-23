// ── Header ──
// 1. Opens and closes the mobile menu.
// 2. Colors the link of the section the customer is reading.

const WIDE_SCREEN = "(min-width: 1100px)"; // the same width as in css/sections/header.css

export function initHeader() {
  initMobileMenu();
  initActiveLink();
}

function initMobileMenu() {
  const menu = document.getElementById("mobile-menu");
  const openButton = document.getElementById("menu-open");
  const closeButton = document.getElementById("menu-close");

  openButton.addEventListener("click", () => {
    menu.showModal();
    openButton.setAttribute("aria-expanded", "true");
  });

  closeButton.addEventListener("click", () => menu.close());

  // Runs for every way of closing, the Escape key included
  menu.addEventListener("close", () => {
    openButton.setAttribute("aria-expanded", "false");
  });

  // A link closes the menu first, then the page scrolls to its section
  menu.querySelectorAll("a[href^='#']").forEach((link) => {
    link.addEventListener("click", () => menu.close());
  });

  // On a wide screen the links are in the header, so the menu is not needed
  window.matchMedia(WIDE_SCREEN).addEventListener("change", (event) => {
    if (event.matches) menu.close();
  });
}

function initActiveLink() {
  const links = document.querySelectorAll(".site-nav__link, .mobile-menu__link");
  const pageParts = document.querySelectorAll("main > *");

  // Watches a thin band near the middle of the screen:
  // the part of the page inside it is the one being read.
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActiveLink(links, entry.target.id);
    });
  }, { rootMargin: "-40% 0px -55% 0px" });

  pageParts.forEach((part) => observer.observe(part));
}

// The hero has no id, so no link is colored while it is on screen
function setActiveLink(links, sectionId) {
  links.forEach((link) => {
    const isActive = sectionId !== "" && link.hash === `#${sectionId}`;
    const baseClass = link.classList[0]; // "site-nav__link" or "mobile-menu__link"

    link.classList.toggle(`${baseClass}--active`, isActive);

    if (isActive) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}
