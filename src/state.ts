const KEY = "time-mocker:v1";

export type MockState = {
  instant: number | null; // ms since 1970, or null = no mock, use real time
  zone: string;           // IANA name, e.g. "Asia/Karachi"
};

function getDefaultState(): MockState {
  return { instant: null, zone: Intl.DateTimeFormat().resolvedOptions().timeZone };
}

function isValidInstant(value: unknown): boolean {
  if (value === null) return true;
  // NaN, Infinity and out-of-range numbers all produce an invalid Date
  return typeof value === "number" && !Number.isNaN(new Date(value).getTime());
}

export function isValidZone(value: unknown): boolean {
  if (typeof value !== "string") return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value }); // throws on unknown zones
    return true;
  } catch {
    return false;
  }
}

function isValidState(value: unknown): value is MockState {
  if (typeof value !== "object" || value === null) return false;
  const { instant, zone } = value as { instant: unknown; zone: unknown };
  return isValidInstant(instant) && isValidZone(zone);
}

export function readState(): MockState {
  try {
    if (typeof localStorage === "undefined") return getDefaultState();
    const raw = localStorage.getItem(KEY);
    if (!raw) return getDefaultState();
    const parsed: unknown = JSON.parse(raw);
    if (isValidState(parsed)) return parsed;
  } catch {
    // storage blocked, or the saved text isn't valid JSON: use the default
  }
  return getDefaultState();
}

export function writeState(state: MockState): void {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // storage blocked or full: nothing we can do, and the app shouldn't crash
  }
}