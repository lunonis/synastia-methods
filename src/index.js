/** Exact two-sided binomial test against a fair coin, and the Kaplan-Meier median waiting time in a two-person chat. */

const HOUR = 36e5;

/** The chance that a fair pair splits n conversations k to n-k or more unevenly, either way round. */
export function chance(k, n) {
  if (!Number.isInteger(k) || !Number.isInteger(n) || n < 1 || k < 0 || k > n) throw new RangeError('need whole numbers with 0 <= k <= n and n >= 1');
  const top = Math.max(k, n - k);
  if (2 * top === n) return 1;
  let logC = 0, p = 0; // log of C(n, i), from i = n down
  for (let i = n; i >= top; i--) {
    p += Math.exp(logC - n * Math.LN2);
    logC += Math.log(i) - Math.log(n - i + 1);
  }
  return Math.min(1, 2 * p);
}

/** Conversations needed before a split of `share` (0 to 1) stays under `level`, or null above `max`. */
export function needed(share, level = 0.05, max = 2000) {
  const s = Math.max(share, 1 - share);
  if (chance(Math.round(s * max), max) >= level) return null;
  let n = max;
  while (n > 1 && chance(Math.round(s * (n - 1)), n - 1) < level) n--;
  return n;
}

/**
 * The silences in a chat: every gap longer than `minHours`, with the person who wrote first after it.
 * `messages`: [{ sender, time }] in order; time is an ISO string or a number of milliseconds.
 */
export function silences(messages, minHours = 6) {
  const at = m => (typeof m.time === 'number' ? m.time : Date.parse(/[zZ]|[+-]\d\d:\d\d$/.test(m.time) ? m.time : `${m.time}Z`));
  const out = [];
  for (let i = 1; i < messages.length; i++) {
    const hours = (at(messages[i]) - at(messages[i - 1])) / HOUR;
    if (Number.isNaN(hours)) throw new TypeError('every message needs a time');
    if (hours > minHours) out.push({ hours, by: messages[i].sender });
  }
  return out;
}

/**
 * The length of silence by which `who` would have written first half the time (Kaplan-Meier median).
 * A silence the other person ended counts as "at least this long". Null when half is never reached.
 */
export function breakingPoint(list, who) {
  const s = [...list].sort((a, b) => a.hours - b.hours || Number(b.by === who) - Number(a.by === who));
  let quiet = 1;
  for (let i = 0; i < s.length; i++) {
    if (s[i].by !== who) continue;
    quiet *= 1 - 1 / (s.length - i);
    if (quiet <= 0.5) return s[i].hours;
  }
  return null;
}
