# Synastia methods

Two small statistics for a chat between two people. Plain JavaScript, no dependencies, MIT.

- **Coin-Flip Test**: you started 14 of the last 20 conversations. Is that a pattern, or could a fair coin do it?
- **Who Breaks the Silence**: how long does each person usually wait before writing first?

Try them in the browser, without code: [Coin-Flip Test](https://synastia.com/coin-flip-test) · [Who Breaks the Silence](https://synastia.com/who-breaks-the-silence)

## Use

Copy `src/index.js` into your project, or clone the repository.

```js
import { breakingPoint, chance, needed, silences } from './src/index.js';

chance(14, 20);   // 0.115: a fair pair splits 20 conversations 14 to 6 or worse 12% of the time
needed(0.6);      // 110: conversations before a 60/40 split drops under 5%

const gaps = silences([
  { sender: 'Ana', time: '2026-01-01T10:00:00' },
  { sender: 'Ben', time: '2026-01-02T09:00:00' },
  // ...
]);
breakingPoint(gaps, 'Ana'); // hours, or null when half is never reached
```

## Coin-Flip Test

An exact two-sided binomial test against 50/50. A conversation starts with the first message after more than six hours of silence.

| One person starts | Conversations needed to pass 5% |
| --- | --- |
| 55% | 420 |
| 60% | 110 |
| 65% | 54 |
| 70% | 33 |
| 80% | 15 |

Conversations are not independent: a busy month can put many starts on one side in a row, so a result can look surer than it is.

## Who Breaks the Silence

If Ana always writes after a day, the chat never shows how long Ben would have waited. The silences Ben did end are the short ones, so counting makes Ben look quicker than he is.

Every silence Ana ended still says that Ben waited at least that long. That is right-censored data, and the Kaplan-Meier estimator uses it. `breakingPoint` returns the median: the silence by which that person would have written first half the time.

The test simulates 20,000 silences between two people with true medians of 20 and 60 hours. The estimate is within a few percent of both. The plain median of the silences the slower person ended is about 15 hours.

With fewer than about 20 silences, treat the number as a first impression. Waiting longer is not the same as caring less.

## Score Range

Our third method, [Score Range](https://synastia.com/score-range), shows how far a birthday compatibility score moves over all 576 pairs of birth hours. It needs our score formula, so it runs on the site and is not in this repository.

## Test

```sh
npm test
```

## Credit

Made by [Synastia](https://synastia.com/methods), the sister site of [Lunonis](https://lunonis.com). Code: MIT. The methods are described under CC BY 4.0; please credit them by name, for example "Coin-Flip Test by Synastia".
