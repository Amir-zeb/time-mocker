// src/time.ts

type Parts = {
    year: number; month: number; day: number;
    hour: number; minute: number; second: number;
};

// The wall-clock parts of an instant, as seen in a given zone
function partsIn(zone: string, ts: number): Parts {
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: zone, hourCycle: 'h23',
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).formatToParts(new Date(ts));
    const out: Record<string, number> = {};
    for (const { type, value } of parts) out[type] = Number(value);
    return out as Parts;
}

// How far ahead of UTC the zone is at that instant, in ms (Karachi = +5h)
function offsetAt(zone: string, ts: number): number {
    const p = partsIn(zone, ts);
    const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    return asUtc - Math.floor(ts / 1000) * 1000;
}

// "2026-12-31T23:59" typed as wall-clock time in `zone` -> the real instant (ms)
export function zonedToInstant(local: string, zone: string): number {
    const [date, time] = local.split('T');
    const [y, m, d] = date.split('-').map(Number);
    const [h, mi] = time.split(':').map(Number);
    const guess = Date.UTC(y, m - 1, d, h, mi);
    const first = guess - offsetAt(zone, guess);
    return guess - offsetAt(zone, first); // second pass handles DST boundaries
}

// instant -> "YYYY-MM-DDTHH:mm" in `zone`, the format a datetime-local input wants
export function instantToLocal(ts: number, zone: string): string {
    const p = partsIn(zone, ts);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`;
}