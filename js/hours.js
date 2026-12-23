// Opening hours, read in Riyadh time.
// Day numbers follow JavaScript: 0 = Sunday ... 6 = Saturday.
// Each day is [opening hour, closing hour] on a 24-hour clock.
const OPENING_HOURS = {
  0: [7, 23],
  1: [7, 23],
  2: [7, 23],
  3: [7, 23],
  4: [7, 24],
  5: [13, 24],
  6: [7, 23],
};

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// The badge says "Closing soon" this many minutes before closing
const CLOSING_SOON_MINUTES = 60;

const BADGE_STATES = ["badge--open", "badge--soon", "badge--closed"];

// Returns today's day number and the current hour (with minutes as a fraction) in Riyadh.
function getRiyadhNow() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Riyadh",
    weekday: "long",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  }).formatToParts(new Date());

  const values = {};
  parts.forEach((part) => {
    values[part.type] = part.value;
  });

  return {
    day: DAY_NAMES.indexOf(values.weekday),
    hour: (Number(values.hour) % 24) + Number(values.minute) / 60,
  };
}

// 7 → "7:00 AM", 13 → "1:00 PM", 24 → "12:00 AM"
function formatHour(hour) {
  const hourOfDay = hour % 24;
  const period = hourOfDay < 12 ? "AM" : "PM";
  const clockHour = hourOfDay % 12 === 0 ? 12 : hourOfDay % 12;
  return `${clockHour}:00 ${period}`;
}

// Works out what the badge says right now: its color and its text
function getStatus(now) {
  const [opensAt, closesAt] = OPENING_HOURS[now.day];
  const isOpen = now.hour >= opensAt && now.hour < closesAt;

  if (isOpen) {
    const minutesLeft = Math.round((closesAt - now.hour) * 60);

    if (minutesLeft <= CLOSING_SOON_MINUTES) {
      return { state: "badge--soon", text: `Closing soon · ${minutesLeft} min` };
    }
    return { state: "badge--open", text: `Open now · until ${formatHour(closesAt)}` };
  }

  const isBeforeOpening = now.hour < opensAt;
  const nextDay = isBeforeOpening ? now.day : (now.day + 1) % 7;
  const nextOpensAt = OPENING_HOURS[nextDay][0];
  return { state: "badge--closed", text: `Closed · opens ${formatHour(nextOpensAt)}` };
}

function updateHours() {
  const now = getRiyadhNow();
  const status = getStatus(now);

  // The hero and the mobile menu both have a badge
  document.querySelectorAll("[data-open-badge]").forEach((badge) => {
    badge.classList.remove(...BADGE_STATES);
    badge.classList.add(status.state);
    badge.querySelector(".badge__text").textContent = status.text;
    badge.hidden = false;
  });

  // Highlights today in the opening hours list
  document.querySelectorAll("#hours li").forEach((row) => {
    row.classList.toggle("today", row.dataset.d === String(now.day));
  });
}

export function initHours() {
  updateHours();

  // Every minute, so the "Closing soon" minutes count down
  setInterval(updateHours, 60 * 1000);
}
