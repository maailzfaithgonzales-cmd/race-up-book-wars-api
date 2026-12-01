// Unit tests for the scoring rule in answer.service.js.
// pointsFor is a pure function: no database, no fakes needed.
const { pointsFor } = require('../../src/services/answer.service');

function question(limitSec) {
  return { time_limit_sec: limitSec };
}

test('correct answer at 0 ms earns full point', () => {
  expect(pointsFor(question(20), true, 0)).toBe(1);
});

test('correct answer at half the limit earns full point', () => {
  expect(pointsFor(question(20), true, 10000)).toBe(1);
});

test('correct answer at the limit earns full point', () => {
  expect(pointsFor(question(20), true, 20000)).toBe(1);
});

test('correct answer 1 ms past the limit earns full point', () => {
  expect(pointsFor(question(20), true, 20001)).toBe(1);
});

test('wrong answer earns 0 points at any time', () => {
  expect(pointsFor(question(20), false, 0)).toBe(0);
  expect(pointsFor(question(20), false, 1000)).toBe(0);
  expect(pointsFor(question(20), false, 20000)).toBe(0);
});

test('no answer earns 0 points', () => {
  expect(pointsFor(question(20), false, 0)).toBe(0);
});
