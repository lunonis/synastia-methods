import assert from 'node:assert/strict';
import { test } from 'node:test';
import { breakingPoint, chance, needed, silences } from '../src/index.js';

test('chance is the exact two-sided binomial p-value', () => {
  assert.equal(chance(5, 10), 1);
  assert.ok(Math.abs(chance(8, 10) - 112 / 1024) < 1e-9);
  assert.ok(Math.abs(chance(14, 20) - 0.1153) < 1e-4);
  assert.throws(() => chance(3, 2), RangeError);
});

test('needed gives the numbers of the Coin-Flip Test page', () => {
  assert.deepEqual([0.55, 0.6, 0.65, 0.7, 0.8].map(s => needed(s)), [420, 110, 54, 33, 15]);
  assert.equal(needed(0.5), null);
});

test('silences are gaps of more than six hours', () => {
  const chat = [['A', '2026-01-01T10:00'], ['B', '2026-01-01T10:05'], ['B', '2026-01-01T17:00'], ['A', '2026-01-02T09:00'], ['B', '2026-01-02T15:00']].map(([sender, time]) => ({ sender, time }));
  assert.deepEqual(silences(chat).map(s => s.by), ['B', 'A']);
  assert.throws(() => silences([{ sender: 'A', time: 'x' }, { sender: 'B', time: 'y' }]), TypeError);
});

test('breakingPoint finds the true medians of two simulated people; counting does not', () => {
  let seed = 5;
  const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  const wait = median => (-Math.log(rnd()) * median) / Math.LN2;
  const s = Array.from({ length: 20000 }, () => { const a = wait(20), b = wait(60); return a < b ? { hours: a, by: 'A' } : { hours: b, by: 'B' }; });
  assert.ok(Math.abs(breakingPoint(s, 'A') / 20 - 1) < 0.05);
  assert.ok(Math.abs(breakingPoint(s, 'B') / 60 - 1) < 0.05);
  const plain = s.filter(x => x.by === 'B').map(x => x.hours).sort((x, y) => x - y);
  assert.ok(plain[plain.length >> 1] < 20);
});
