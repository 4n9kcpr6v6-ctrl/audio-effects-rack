// The limit rules (presets spec section 2), as pure functions. Times are ISO text.

export const MAX_PRESETS = 5;
export const SAVES_PER_DAY = 5;
export const SITE_SAVES_PER_DAY = 50;
const DAY = 24 * 60 * 60 * 1000;

// The site's day is a calendar day in UTC, such as "2026-12-25".
export const siteDate = (now) => now.toISOString().slice(0, 10);

// A visitor's day starts with their first save and lasts 24 hours.
export function currentDay({ dayStart = null, daySaves = 0 } = {}, now) {
  const running = dayStart !== null && now.getTime() - Date.parse(dayStart) < DAY;
  return running ? { dayStart, daySaves } : { dayStart: null, daySaves: 0 };
}

const returnsAt = (dayStart) => new Date(Date.parse(dayStart) + DAY).toISOString();

export function describeLimits(visitor, presets, now) {
  const { dayStart, daySaves } = currentDay(visitor, now);
  const savesLeft = Math.max(0, SAVES_PER_DAY - daySaves);
  return {
    presets,
    maxPresets: MAX_PRESETS,
    savesLeft,
    savesReturnAt: savesLeft === 0 ? returnsAt(dayStart) : null,
  };
}

// Whether a save may go ahead. Returns { problem } with an error code, or the visitor's day
// with this save counted.
export function countSave({ visitor, presets, siteSaves, creating, now }) {
  const day = currentDay(visitor, now);
  if (creating && presets >= MAX_PRESETS) return { problem: 'PRESET_LIMIT' };
  if (day.daySaves >= SAVES_PER_DAY) return { problem: 'SAVE_LIMIT', savesReturnAt: returnsAt(day.dayStart) };
  if (siteSaves >= SITE_SAVES_PER_DAY) return { problem: 'SITE_LIMIT' };
  return { dayStart: day.dayStart ?? now.toISOString(), daySaves: day.daySaves + 1 };
}
