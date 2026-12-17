// src/index.ts
import { readState } from "./state";
export { mountWidget } from "./widget";

// The date picked in the widget, or the real time if nothing is set
export function tmDate(): Date {
  const { instant } = readState();
  return instant === null ? new Date() : new Date(instant);
}

// The IANA timezone picked in the widget, e.g. "Asia/Karachi"
export function tmZone(): string {
  return readState().zone;
}