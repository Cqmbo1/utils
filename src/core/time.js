const UNIT_MS = {
  ms: 1,
  millisecond: 1,
  milliseconds: 1,
  s: 1000,
  sec: 1000,
  second: 1000,
  seconds: 1000,
  m: 60_000,
  min: 60_000,
  minute: 60_000,
  minutes: 60_000,
  h: 3_600_000,
  hr: 3_600_000,
  hour: 3_600_000,
  hours: 3_600_000,
  d: 86_400_000,
  day: 86_400_000,
  days: 86_400_000,
  w: 604_800_000,
  week: 604_800_000,
  weeks: 604_800_000,
};

const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const LONG_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LONG_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function normalizeUnit(unit) {
  const key = String(unit).toLowerCase().trim();
  if (!(key in UNIT_MS)) throw new Error(`Unsupported time unit: "${unit}"`);
  return key;
}

export const time = {
  now: () => Date.now(),
  unix: () => Math.floor(Date.now() / 1000),

  toDate(input = Date.now()) {
    if (input instanceof Date) return new Date(input.getTime());
    if (typeof input === 'number') {
      // Heuristic: treat 10-digit epoch values as seconds
      return new Date(Math.abs(input) < 1e11 ? input * 1000 : input);
    }
    return new Date(input);
  },

  isValid(input) {
    const d = this.toDate(input);
    return !Number.isNaN(d.getTime());
  },

  iso(input = Date.now()) {
    return this.toDate(input).toISOString();
  },

  format(input = Date.now(), pattern = 'YYYY-MM-DD HH:mm:ss', { utc = false } = {}) {
    const d = this.toDate(input);
    if (Number.isNaN(d.getTime())) return 'Invalid Date';

    const year = utc ? d.getUTCFullYear() : d.getFullYear();
    const month = utc ? d.getUTCMonth() : d.getMonth();
    const date = utc ? d.getUTCDate() : d.getDate();
    const day = utc ? d.getUTCDay() : d.getDay();
    const hours = utc ? d.getUTCHours() : d.getHours();
    const minutes = utc ? d.getUTCMinutes() : d.getMinutes();
    const seconds = utc ? d.getUTCSeconds() : d.getSeconds();
    const ms = utc ? d.getUTCMilliseconds() : d.getMilliseconds();
    const hours12 = hours % 12 || 12;

    const pad = (n, len = 2) => String(n).padStart(len, '0');
    const offsetMin = utc ? 0 : -d.getTimezoneOffset();
    const sign = offsetMin >= 0 ? '+' : '-';
    const absOff = Math.abs(offsetMin);
    const tz = utc ? 'Z' : `${sign}${pad(Math.floor(absOff / 60))}:${pad(absOff % 60)}`;

    const tokens = {
      YYYY: String(year),
      YY: String(year).slice(-2),
      MMMM: LONG_MONTHS[month],
      MMM: SHORT_MONTHS[month],
      MM: pad(month + 1),
      M: String(month + 1),
      DD: pad(date),
      D: String(date),
      dddd: LONG_DAYS[day],
      ddd: SHORT_DAYS[day],
      HH: pad(hours),
      H: String(hours),
      hh: pad(hours12),
      h: String(hours12),
      mm: pad(minutes),
      m: String(minutes),
      ss: pad(seconds),
      s: String(seconds),
      SSS: pad(ms, 3),
      A: hours >= 12 ? 'PM' : 'AM',
      a: hours >= 12 ? 'pm' : 'am',
      Z: tz,
    };

    return String(pattern).replace(
      /YYYY|YY|MMMM|MMM|MM|M|DD|D|dddd|ddd|HH|H|hh|h|mm|m|ss|s|SSS|A|a|Z/g,
      (tok) => tokens[tok]
    );
  },

  add(input, amount, unit = 'ms') {
    const d = this.toDate(input);
    const u = normalizeUnit(unit);
    return new Date(d.getTime() + amount * UNIT_MS[u]);
  },

  subtract(input, amount, unit = 'ms') {
    return this.add(input, -amount, unit);
  },

  diff(dateA, dateB, unit = 'ms') {
    const a = this.toDate(dateA).getTime();
    const b = this.toDate(dateB).getTime();
    const u = normalizeUnit(unit);
    return (a - b) / UNIT_MS[u];
  },

  startOf(input, unit = 'day') {
    const d = this.toDate(input);
    const u = String(unit).toLowerCase();
    if (u === 'year') d.setMonth(0, 1);
    if (u === 'year' || u === 'month') d.setDate(1);
    if (u === 'week') d.setDate(d.getDate() - d.getDay());
    if (u === 'year' || u === 'month' || u === 'week' || u === 'day') d.setHours(0, 0, 0, 0);
    else if (u === 'hour') d.setMinutes(0, 0, 0);
    else if (u === 'minute') d.setSeconds(0, 0);
    else if (u === 'second') d.setMilliseconds(0);
    return d;
  },

  endOf(input, unit = 'day') {
    const d = this.toDate(input);
    const u = String(unit).toLowerCase();
    if (u === 'year') d.setMonth(11, 31);
    if (u === 'month') d.setMonth(d.getMonth() + 1, 0);
    if (u === 'week') d.setDate(d.getDate() + (6 - d.getDay()));
    if (u === 'year' || u === 'month' || u === 'week' || u === 'day') d.setHours(23, 59, 59, 999);
    else if (u === 'hour') d.setMinutes(59, 59, 999);
    else if (u === 'minute') d.setSeconds(59, 999);
    else if (u === 'second') d.setMilliseconds(999);
    return d;
  },

  isSameDay(a, b) {
    const da = this.toDate(a);
    const db = this.toDate(b);
    return (
      da.getFullYear() === db.getFullYear() &&
      da.getMonth() === db.getMonth() &&
      da.getDate() === db.getDate()
    );
  },

  isBefore(a, b) {
    return this.toDate(a).getTime() < this.toDate(b).getTime();
  },

  isAfter(a, b) {
    return this.toDate(a).getTime() > this.toDate(b).getTime();
  },

  isBetween(target, start, end, { inclusive = true } = {}) {
    const t = this.toDate(target).getTime();
    const s = this.toDate(start).getTime();
    const e = this.toDate(end).getTime();
    return inclusive ? t >= s && t <= e : t > s && t < e;
  },

  relative(input, { base = Date.now(), locale = 'en' } = {}) {
    const diffSec = Math.round((this.toDate(input).getTime() - this.toDate(base).getTime()) / 1000);
    const divisions = [
      { amount: 60, unit: 'second' },
      { amount: 60, unit: 'minute' },
      { amount: 24, unit: 'hour' },
      { amount: 7, unit: 'day' },
      { amount: 4.34524, unit: 'week' },
      { amount: 12, unit: 'month' },
      { amount: Number.POSITIVE_INFINITY, unit: 'year' },
    ];

    let duration = diffSec;
    let chosenUnit = 'second';
    for (const div of divisions) {
      if (Math.abs(duration) < div.amount) {
        chosenUnit = div.unit;
        break;
      }
      duration /= div.amount;
    }

    const rounded = Math.round(duration);
    if (typeof Intl !== 'undefined' && typeof Intl.RelativeTimeFormat === 'function') {
      return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(rounded, chosenUnit);
    }
    const abs = Math.abs(rounded);
    const label = abs === 1 ? chosenUnit : `${chosenUnit}s`;
    return rounded < 0 ? `${abs} ${label} ago` : `in ${abs} ${label}`;
  },

  timeAgo(input, options) {
    return this.relative(input, options);
  },

  /** Parse duration strings like "1h 30m", "2d", or "500ms" into milliseconds */
  parseDuration(str) {
    if (typeof str === 'number') return str;
    const regex = /(-?\d+(?:\.\d+)?)\s*(ms|milliseconds?|s|sec|seconds?|m|min|minutes?|h|hr|hours?|d|days?|w|weeks?)/gi;
    let total = 0;
    let matched = false;
    let m;
    while ((m = regex.exec(String(str))) !== null) {
      matched = true;
      total += Number(m[1]) * UNIT_MS[m[2].toLowerCase()];
    }
    if (!matched) throw new Error(`Invalid duration string: "${str}"`);
    return total;
  },

  formatDuration(ms, { compact = true } = {}) {
    const sign = ms < 0 ? '-' : '';
    let rem = Math.abs(Math.floor(ms));
    if (rem === 0) return '0ms';

    const parts = [];
    const units = [
      ['d', 86_400_000],
      ['h', 3_600_000],
      ['m', 60_000],
      ['s', 1000],
      ['ms', 1],
    ];

    for (const [label, size] of units) {
      if (rem >= size) {
        const val = Math.floor(rem / size);
        rem %= size;
        parts.push(`${val}${label}`);
      }
    }

    return `${sign}${compact ? parts.slice(0, 3).join(' ') : parts.join(' ')}`;
  },

  stopwatch() {
    const perf = typeof performance !== 'undefined' ? performance : Date;
    let start = perf.now();
    let laps = [];

    return {
      elapsed: () => perf.now() - start,
      lap(label = `lap-${laps.length + 1}`) {
        const now = perf.now();
        const entry = { label, elapsed: now - start };
        laps.push(entry);
        return entry;
      },
      laps: () => [...laps],
      reset() {
        start = perf.now();
        laps = [];
      },
    };
  },
};