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

function formatHour(hour) {
  return (hour % 24) + ":00";
}

export function initHours() {
  const now = getRiyadhNow();
  const statusElement = document.getElementById("open-status");
  const [opensAt, closesAt] = OPENING_HOURS[now.day];

  if (now.hour >= opensAt && now.hour < closesAt) {
    statusElement.className = "open-status open-status--open";
    statusElement.innerHTML =
      '<span class="status-dot"></span><b>Open now</b> until ' + formatHour(closesAt);
  } else {
    const isBeforeOpening = now.hour < opensAt;
    const nextDay = isBeforeOpening ? now.day : (now.day + 1) % 7;
    const nextOpensAt = OPENING_HOURS[nextDay][0];
    statusElement.className = "open-status";
    statusElement.innerHTML =
      '<span class="status-dot"></span><b>Closed now</b>, opens ' +
      (isBeforeOpening ? "today" : "tomorrow") +
      " at " +
      formatHour(nextOpensAt);
  }

  const todayRow = document.querySelector('#hours li[data-d="' + now.day + '"]');
  if (todayRow) todayRow.className = "today";
}
