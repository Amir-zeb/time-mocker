import { readState, writeState, isValidZone } from "./state";
import { zonedToInstant, instantToLocal } from "./time";

const DAY = 24 * 60 * 60 * 1000;

export function mountWidget(): void {
  if (typeof document === "undefined" || document.getElementById("time-mocker")) return;

  const zones = [...Intl.supportedValuesOf("timeZone")];
  if (!zones.includes("UTC")) zones.unshift("UTC");

  const host = document.createElement("div");
  host.id = "time-mocker";
  const root = host.attachShadow({ mode: "open" });

  root.innerHTML = `
    <style>
      * { box-sizing: border-box; font: 13px system-ui, sans-serif; }
      .fab { position: fixed; right: 16px; bottom: 16px; z-index: 2147483647;
             width: 44px; height: 44px; border-radius: 50%; border: 0;
             background: #1f2937; color: #fff; font-size: 20px; cursor: pointer; }
      .panel { position: fixed; right: 16px; bottom: 68px; z-index: 2147483647;
               width: 280px; padding: 12px; border-radius: 8px; background: #fff;
               color: #111; border: 1px solid #d1d5db; box-shadow: 0 4px 16px rgba(0,0,0,.15); }
      .panel[hidden] { display: none; }
      label { display: block; margin-bottom: 8px; }
      input { width: 100%; margin-top: 4px; padding: 4px; }
      .row { display: flex; gap: 6px; margin-bottom: 8px; }
      .row button { flex: 1; padding: 6px 2px; cursor: pointer; }
      .error { color: #b91c1c; min-height: 1em; margin: 0 0 6px; }
      .muted { color: #555; margin: 4px 0 0; word-break: break-all; }
    </style>
    <button class="fab" title="Time Mocker">🕒</button>
    <div class="panel" hidden>
      <label>Date & time <input id="dt" type="datetime-local" /></label>
      <label>Timezone
        <input id="tz" list="zones" placeholder="Type to search, e.g. kara" />
        <datalist id="zones">${zones.map((z) => `<option value="${z}"></option>`).join("")}</datalist>
      </label>
      <div class="row">
        <button id="plus1d">+1 day</button>
        <button id="plus1w">+1 week</button>
        <button id="plus30d">+30 days</button>
        <button id="now">Now</button>
      </div>
      <div class="row"><button id="apply">Apply</button><button id="reset">Reset</button></div>
      <p class="error" id="error"></p>
      <p class="muted" id="preview"></p>
      <p class="muted" id="status"></p>
    </div>`;

  const $ = <T extends HTMLElement>(id: string) => root.getElementById(id) as T;
  const panel = root.querySelector(".panel") as HTMLElement;
  const dt = $<HTMLInputElement>("dt");
  const tz = $<HTMLInputElement>("tz");

  function showError(message: string): void {
    $("error").textContent = message;
  }

  // The instant the current inputs describe, or null if they can't be used
  function inputInstant(): number | null {
    if (!dt.value || !isValidZone(tz.value)) return null;
    try {
      const instant = zonedToInstant(dt.value, tz.value);
      return Number.isNaN(new Date(instant).getTime()) ? null : instant;
    } catch {
      return null; // e.g. a year so large the Date can't hold it
    }
  }

  function updatePreview(): void {
    const instant = inputInstant();
    $("preview").textContent = instant === null ? "" : "UTC: " + new Date(instant).toISOString();
  }

  function render(): void {
    const { instant, zone } = readState();
    tz.value = zone;
    dt.value = instantToLocal(instant ?? Date.now(), zone);
    $("status").textContent =
      instant === null ? "Off: using real time" : "Mocked: " + new Date(instant).toISOString();
    updatePreview();
    showError("");
  }

  function apply(): void {
    if (!dt.value) return showError("Pick a date and time");
    if (!isValidZone(tz.value)) return showError("Unknown timezone");
    const instant = inputInstant();
    if (instant === null) return showError("That date can't be used");
    writeState({ instant, zone: tz.value });
    render();
  }

  function reset(): void {
    const zone = isValidZone(tz.value) ? tz.value : readState().zone;
    writeState({ instant: null, zone });
    render();
  }

  function now(): void {
    const zone = isValidZone(tz.value) ? tz.value : readState().zone;
    writeState({ instant: Date.now(), zone });
    render();
  }

  // Moves the saved instant (or the real time, if nothing is mocked) by `ms`
  function shift(ms: number): void {
    const { instant, zone } = readState();
    writeState({ instant: (instant ?? Date.now()) + ms, zone });
    render();
  }

  root.querySelector(".fab")!.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    render();
  });
  $("apply").addEventListener("click", apply);
  $("reset").addEventListener("click", reset);
  $("now").addEventListener("click", now);
  $("plus1d").addEventListener("click", () => shift(DAY));
  $("plus1w").addEventListener("click", () => shift(7 * DAY));
  $("plus30d").addEventListener("click", () => shift(30 * DAY));
  dt.addEventListener("input", updatePreview);
  tz.addEventListener("input", updatePreview);

  document.body.appendChild(host);
  render();
}