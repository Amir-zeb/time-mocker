# time-mocker

A small dev widget for testing how your app handles dates and timezones. Pick a date and a timezone in a floating panel, and read the result in your code with `tmDate()`.

It's meant for things like checking what happens when a subscription expires, a trial ends, or a date is saved and shown in another timezone, without changing your system clock or waiting.

## How it works

- `mountWidget()` adds a small 🕒 button to the page. It opens a panel where you set a date, a time and an IANA timezone (like `Asia/Karachi`).
- The choice is saved in `localStorage`.
- `tmDate()` returns that moment as a normal `Date`. `tmZone()` returns the timezone name.
- If nothing is set, `tmDate()` returns the real current time.

time-mocker does not patch `Date` or change any global. Only the code where you call `tmDate()` sees the mocked time.

## Install

```bash
npm i -D github:amir-zeb/time-mocker
```

To pin a version:

```bash
npm i -D github:amir-zeb/time-mocker#v0.0.1
```

The package builds itself on install, so the first install takes a little longer.

## Usage

```ts
import { mountWidget, tmDate, tmZone } from "time-mocker";

const testing = process.env.NODE_ENV !== "production"; // Vite: import.meta.env.DEV

if (testing) mountWidget();

export const getNow = () => (testing ? tmDate() : new Date());
```

Then use `getNow()` wherever you'd normally write `new Date()` for things you want to test.

To show the date in the chosen timezone:

```ts
getNow().toLocaleString("en-GB", { timeZone: tmZone() });
```

### Next.js

`mountWidget()` needs `document`, so call it from a client component:

```tsx
"use client";
import { useEffect } from "react";
import { mountWidget } from "time-mocker";

export default function TimeMocker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") mountWidget();
  }, []);
  return null;
}
```

## API

| Function | Returns | Notes |
| --- | --- | --- |
| `mountWidget()` | `void` | Adds the widget to the page. Does nothing on the server or if already mounted. |
| `tmDate()` | `Date` | The selected moment, or the real time if nothing is set. A new `Date` on every call. |
| `tmZone()` | `string` | The selected IANA timezone. Defaults to the browser's timezone. |

## What the widget does

- Pick a date and time with the browser's date picker.
- Search timezones by typing (for example `kara`).
- Quick buttons: +1 day, +1 week, +30 days, Now.
- Apply sets the mock. Reset goes back to real time.

## Limitations

- **Browser only.** The state lives in `localStorage`, so server-side code can't see it. `tmDate()` on the server returns the real time.
- **Only your own calls are affected.** Libraries, third-party SDKs, the database and anything else using its own clock stay on real time.
- **The time is frozen.** It stays at the value you set and doesn't tick.
- **Minute precision.** The picker sets seconds to `00`.
- **"+1 day" adds 24 hours.** In a timezone with daylight saving, that can land on a different clock time when it crosses a change.
- **Dev use only.** Don't ship the widget to production.

## Development

```bash
npm install
npm run dev        # demo page with the widget
npm run typecheck
npm run build      # creates dist/
```

## License

MIT