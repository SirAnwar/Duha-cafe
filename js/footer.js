// ── Footer ──

const SCROLL_TIME = 700; // how long the trip back to the top takes, in milliseconds
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Starts slow, speeds up in the middle, and slows down at the end
function easeInOut(progress) {
  return progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
}

// Scrolls to the top in a fixed time, so even a long page goes up quickly and the eye can follow it
function scrollToTop() {
  const startY = window.scrollY;
  const startTime = performance.now();

  function step(now) {
    const progress = Math.min((now - startTime) / SCROLL_TIME, 1);
    // "instant": each frame moves the page itself, without the page's own smooth scrolling
    window.scrollTo({ top: startY * (1 - easeInOut(progress)), behavior: "instant" });
    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

export function initFooter() {
  // This year next to the copyright, so it never needs editing by hand
  const year = document.getElementById("footer-year");
  if (year) year.textContent = new Date().getFullYear();

  // The footer logo goes back to the top of the page
  document.querySelector("[data-back-to-top]")?.addEventListener("click", (event) => {
    event.preventDefault();

    if (reducedMotion.matches) window.scrollTo({ top: 0, behavior: "instant" });
    else scrollToTop();

    // Keyboard and screen-reader users continue from the header logo, at the top
    document.querySelector(".site-header .logo")?.focus({ preventScroll: true });
  });
}
