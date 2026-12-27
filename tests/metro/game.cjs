'use strict';
const assert = require('node:assert/strict');
const Game = require('../../projects/metro/game.js');
const clues = require('../../projects/metro/clues.js');

const original = structuredClone(clues);
assert.equal(clues.length, 6);
assert.equal(new Set(clues.map(s => s.name)).size, 6);
const counts = Array(6).fill(0);
for (const {name, rounds} of clues) {
  assert.match(name, /^.{2,3}$/u);
  assert.equal(rounds.length, 3);
  assert.equal(new Set(rounds.map(r => JSON.stringify(r))).size, 3);
  for (const question of rounds) {
    assert.equal(question.length, 3);
    assert.equal(new Set(question.map(row => row[0])).size, 3);
    assert.equal(new Set(question.map(row => row[1] + row[2])).size, 3);
    for (const [id, line1, line2, why] of question) {
      assert(Number.isInteger(id) && id >= 0 && id < 6);
      assert.match(line1, /^.{2,5}$/u);
      assert.match(line2, /^.{2,5}$/u);
      assert.match(why, /^.{1,14}$/u);
    }
    counts[question[0][0]]++;
  }
}
assert.deepEqual(counts, [3, 3, 3, 3, 3, 3]);

// Invalid input, taps before arrival, and repeated actions must not alter progress.
const intro = Game.create(clues, () => .99);
assert.deepEqual(Game.current(intro).seats.map(row => row[0]), [0, 1, 2]);
assert.equal(Game.last(intro), undefined);
const before = structuredClone(intro);
for (const i of [-1, 3, 1.5, NaN, '1', null, undefined]) assert.equal(Game.choose(intro, i), false);
assert.equal(Game.next(intro), false);
assert.deepEqual(intro, before);
assert(Game.choose(intro, 1));
assert.equal(Game.tick(intro, 859), false);
assert.equal(intro.phase, 'arrive');
assert.equal(Game.choose(intro, 1), false);
assert.equal(Game.next(intro), false);
assert.equal(Game.tick(intro, 1), true);
assert.equal(intro.phase, 'reveal');
assert.equal(Game.tick(intro, 1000), false);
assert.equal(Game.choose(intro, 0), false);
assert(Game.next(intro));
assert.equal(Game.next(intro), false);
assert.equal(intro.score, 1);
assert.equal(intro.history.length, 1);
assert.equal(intro.index, 1);

// Walk all 3^6 seat combinations for each of three successive trips. Repeating
// the lowest random value forces replay to actively exclude the previous riddle.
const titles = new Map();
let previous = null;
for (const [variant, random] of [0, 0, .999].entries()) {
  let game;
  for (let path = 0; path < 3 ** 6; path++) {
    game = Game.create(clues, () => random, previous);
    assert.equal(game.score, 0);
    assert.equal(game.history.length, 0);
    let score = 0;
    for (let i = 0; i < 6; i++) {
      assert.equal(game.index, i);
      assert.equal(game.phase, 'choose');
      const {seats, question, answer, name} = Game.current(game);
      assert.equal(name, clues[i].name);
      assert.equal(question, clues[i].rounds[variant]);
      if (previous) assert.notDeepEqual(question, previous.stops[i].question);
      assert.deepEqual(new Set(seats), new Set(question));
      assert.equal(seats[answer], question[0]);
      const pick = Math.floor(path / 3 ** i) % 3;
      const hit = seats[pick] === question[0];
      if (hit) score++;
      assert(Game.choose(game, pick));
      assert.equal(game.phase, 'arrive');
      assert.equal(game.score, score);
      assert.equal(game.history.length, i + 1);
      assert.deepEqual(Game.last(game), {i: pick, hit, name, why: seats[pick][3]});
      assert(Game.tick(game, 1000));
      assert.equal(game.phase, 'reveal');
      assert(Game.next(game));
    }
    assert.equal(game.phase, 'ticket');
    assert.equal(Game.next(game), false);
    assert.equal(Game.choose(game, 0), false);
    assert.equal(game.history.length, 6);
    assert.equal(game.score, score);
    const [title, note] = Game.verdict(game);
    assert(title && note);
    if (titles.has(score)) assert.equal(title, titles.get(score));
    titles.set(score, title);
  }
  previous = game;
}
assert.equal(new Set(titles.values()).size, 7);
assert.deepEqual(clues, original);
console.log('通过：18 道题、重入保护、到站时机、2187 条选座路径、7 档结算及连续重玩。');
