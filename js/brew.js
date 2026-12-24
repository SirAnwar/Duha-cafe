// ── Brew calculator ──
// Grams of coffee and ml of water for the chosen brewer and number of cups.
// ratio = how many ml of water for each 1 g of coffee.
// The big numbers count up to their new value; with reduced motion they change at once.

const BREWERS = {
  v60: {
    cup: 250,
    ratio: 16,
    grind: "Medium-fine",
    temperature: "93 °C",
    time: "3:00–3:30",
    steps: (coffee, water) =>
      `Rinse the paper filter with hot water and discard it. Add ${coffee} g of medium-fine coffee, then bloom with ${coffee * 2} g of water for 40 seconds. Pour the rest in slow circles, reaching ${water} g by 2:00. Let it drain; you should finish around 3:00–3:30.`,
  },
  "french-press": {
    cup: 250,
    ratio: 15,
    grind: "Coarse",
    temperature: "95 °C",
    time: "4:00",
    steps: (coffee, water) =>
      `Add ${coffee} g of coarse coffee. Pour ${water} ml of water just off the boil and stir gently. Put the lid on and steep for 4 minutes. Break the crust, skim the foam, then press slowly and pour it all out so it doesn't over-extract.`,
  },
  // A concentrate: each 150 ml cup is mixed 1:1 with water or milk
  "cold-brew": {
    cup: 150,
    ratio: 8,
    grind: "Coarse",
    temperature: "Cold",
    time: "16–18 h",
    steps: (coffee, water) =>
      `Combine ${coffee} g of coarse coffee with ${water} ml of cold filtered water in a jar. Stir, cover and refrigerate for 16–18 hours. Strain through a paper filter, then serve over ice, diluted 1:1 with water or milk.`,
  },
};

const STORAGE_KEY = "duha-brew"; // remembers the brewer and the cups for the next visit
const COUNT_TIME = 1000;         // milliseconds for the numbers to count up
const ANNOUNCE_DELAY = 500;      // wait until the slider stops before a screen reader speaks

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const countFrames = new Map(); // element → the animation frame that is running on it
let announceTimer;

export function initBrew() {
  const form = document.getElementById("brew-form");
  const cupsInput = document.getElementById("cups");
  const saved = loadChoice();

  // Put back the last choice, if it is still valid
  if (saved.brewer in BREWERS) form.elements.brewer.value = saved.brewer;
  if (saved.cups >= 1 && saved.cups <= 8) cupsInput.value = saved.cups;

  form.addEventListener("input", update);
  form.addEventListener("submit", (event) => event.preventDefault());
  update({ isFirst: true });
}

function update({ isFirst = false } = {}) {
  const form = document.getElementById("brew-form");
  const brewerKey = form.elements.brewer.value;
  const brewer = BREWERS[brewerKey];
  const cups = Number(form.elements.cups.value);
  const water = cups * brewer.cup;
  const coffee = Math.round(water / brewer.ratio);

  document.getElementById("cups-out").textContent = cups === 1 ? "1 cup" : `${cups} cups`;
  document.getElementById("brew-ratio").textContent = `1:${brewer.ratio}`;
  document.getElementById("brew-grind").textContent = brewer.grind;
  document.getElementById("brew-temperature").textContent = brewer.temperature;
  document.getElementById("brew-time").textContent = brewer.time;
  document.getElementById("brew-steps").textContent = brewer.steps(coffee, water);

  // The first time, the numbers are just there. After that they count.
  countTo(document.getElementById("brew-coffee"), coffee, isFirst);
  countTo(document.getElementById("brew-water"), water, isFirst);

  if (!isFirst) {
    saveChoice({ brewer: brewerKey, cups });
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => {
      document.getElementById("brew-announcer").textContent = `${coffee} g of coffee and ${water} ml of water`;
    }, ANNOUNCE_DELAY);
  }
}

// Runs the number from what it shows now to the target, fast at first, slow at the end
function countTo(element, target, isInstant) {
  cancelAnimationFrame(countFrames.get(element));

  const from = Number(element.textContent) || 0;
  if (isInstant || reducedMotion.matches || from === target) {
    element.textContent = target;
    return;
  }

  const start = performance.now();

  function frame(now) {
    const progress = Math.min((now - start) / COUNT_TIME, 1);
    const eased = 1 - (1 - progress) ** 3; // ease out: slows down near the end
    element.textContent = Math.round(from + (target - from) * eased);
    if (progress < 1) countFrames.set(element, requestAnimationFrame(frame));
  }

  countFrames.set(element, requestAnimationFrame(frame));
}

function loadChoice() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {};
  } catch {
    return {};
  }
}

function saveChoice(choice) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(choice));
  } catch {
    // Private mode or full storage: the calculator still works
  }
}
