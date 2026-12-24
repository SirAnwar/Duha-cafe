// ── Opening hours ──
// Read in Riyadh time, on every device.
// Day numbers follow JavaScript: 0 = Sunday ... 6 = Saturday.
// Each day is [opening, closing] in hours on a 24-hour clock: 6.5 = 6:30 AM.
// A closing time over 24 is after midnight: 25 = 1:00 AM the next morning.
const OPENING_HOURS = {
  0: [6.5, 24],
  1: [6.5, 24],
  2: [6.5, 24],
  3: [6.5, 24],
  4: [6.5, 25],
  5: [13.5, 25],
  6: [6.5, 24],
};

import { t, plural } from "./i18n.js";

// The English names that Intl gives back, to know which day it is in Riyadh
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5]; // the Saudi week starts on Saturday
const DAY_NOTES = { 5: "days.fridayNote" };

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

// 6.5 → "6:30 AM", 13 → "1:00 PM", 24 → "12:00 AM", 25 → "1:00 AM" (in Arabic: ص and م)
export function formatHour(hour) {
  const hourOfDay = Math.floor(hour) % 24;
  const minutes = Math.round((hour % 1) * 60);
  const period = hourOfDay < 12 ? t("time.am") : t("time.pm");
  const clockHour = hourOfDay % 12 === 0 ? 12 : hourOfDay % 12;
  return `${clockHour}:${String(minutes).padStart(2, "0")} ${period}`;
}

// Works out what the badge says right now: its color and its text
export function getStatus(now) {
  const yesterday = (now.day + 6) % 7;
  const [, yesterdayCloses] = OPENING_HOURS[yesterday];
  const [opensAt, closesAt] = OPENING_HOURS[now.day];

  // After midnight, yesterday may still be open (Thursday and Friday close at 1:00 AM)
  let closingTime = null;
  if (now.hour < yesterdayCloses - 24) closingTime = yesterdayCloses - 24;
  else if (now.hour >= opensAt && now.hour < closesAt) closingTime = closesAt;

  if (closingTime !== null) {
    const minutesLeft = Math.round((closingTime - now.hour) * 60);

    if (minutesLeft <= CLOSING_SOON_MINUTES) {
      return { state: "badge--soon", text: t("badge.soon", { minutes: plural("minutes", minutesLeft) }) };
    }
    return { state: "badge--open", text: t("badge.open", { time: formatHour(closingTime) }) };
  }

  const isBeforeOpening = now.hour < opensAt;
  const nextDay = isBeforeOpening ? now.day : (now.day + 1) % 7;
  const nextOpensAt = OPENING_HOURS[nextDay][0];
  return { state: "badge--closed", text: t("badge.closed", { time: formatHour(nextOpensAt) }) };
}

function updateHours() {
  const now = getRiyadhNow();
  const status = getStatus(now);

  // The hero, the mobile menu and the visit section each have a badge
  document.querySelectorAll("[data-open-badge]").forEach((badge) => {
    badge.classList.remove(...BADGE_STATES);
    badge.classList.add(status.state);
    badge.querySelector(".badge__text").textContent = status.text;
    badge.hidden = false;
  });

  renderWeek(now.day);
}

// The opening hours list in the visit section, with today highlighted
function renderWeek(today) {
  const list = document.getElementById("hours");
  if (!list) return;

  list.innerHTML = WEEK_ORDER.map((day) => {
    const [opensAt, closesAt] = OPENING_HOURS[day];
    const isToday = day === today;
    const note = DAY_NOTES[day] ? `<span class="visit__day-note">${t(DAY_NOTES[day])}</span>` : "";

    return `
      <li class="visit__day${isToday ? " visit__day--today" : ""}"${isToday ? ' aria-current="date"' : ""}>
        <span>${t(`days.${day}`)}${isToday ? ` · ${t("days.today")}` : ""}${isToday ? "" : note}</span>
        <span class="visit__day-time">${formatHour(opensAt)} – ${formatHour(closesAt)}</span>
      </li>`;
  }).join("");
}

export function initHours() {
  updateHours();

  // Every minute, so the "Closing soon" minutes count down and "Today" moves at midnight
  setInterval(updateHours, 60 * 1000);
}
