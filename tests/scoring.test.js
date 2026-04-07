"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");

const { classifyScore, scoreSdq } = require("../src/sdq");

function answersWith(value) {
  return Object.fromEntries(Array.from({ length: 25 }, (_, index) => [index + 1, value]));
}

test("scores reverse-keyed SDQ items correctly", () => {
  const result = scoreSdq({
    answers: answersWith(0),
    impact: { overallDifficulty: "no" },
  });

  assert.equal(result.scales.emotional.score, 0);
  assert.equal(result.scales.conduct.score, 2);
  assert.equal(result.scales.hyperactivity.score, 4);
  assert.equal(result.scales.peer.score, 4);
  assert.equal(result.scales.prosocial.score, 0);
  assert.equal(result.totalDifficulties, 10);
});

test("calculates high-score profile totals", () => {
  const result = scoreSdq({
    answers: answersWith(2),
    impact: {
      overallDifficulty: "definite",
      distress: 2,
      home: 2,
      friendships: 2,
      learning: 2,
      leisure: 2,
    },
  });

  assert.equal(result.scales.emotional.score, 10);
  assert.equal(result.scales.conduct.score, 8);
  assert.equal(result.scales.hyperactivity.score, 6);
  assert.equal(result.scales.peer.score, 6);
  assert.equal(result.scales.prosocial.score, 10);
  assert.equal(result.totalDifficulties, 30);
  assert.equal(result.internalising, 16);
  assert.equal(result.externalising, 14);
  assert.equal(result.impact.score, 10);
});

test("applies parent-completed four-band total difficulties cut-points", () => {
  assert.equal(classifyScore(13, "totalDifficulties").key, "close-to-average");
  assert.equal(classifyScore(14, "totalDifficulties").key, "slightly-raised");
  assert.equal(classifyScore(17, "totalDifficulties").key, "high");
  assert.equal(classifyScore(20, "totalDifficulties").key, "very-high");
});

test("applies parent-completed four-band prosocial cut-points", () => {
  assert.equal(classifyScore(8, "prosocial").key, "close-to-average");
  assert.equal(classifyScore(7, "prosocial").key, "slightly-lowered");
  assert.equal(classifyScore(6, "prosocial").key, "low");
  assert.equal(classifyScore(5, "prosocial").key, "very-low");
});

test("automatically scores impact as zero when no difficulties are reported", () => {
  const result = scoreSdq({
    answers: answersWith(1),
    impact: {
      overallDifficulty: "no",
      distress: 2,
      home: 2,
      friendships: 2,
      learning: 2,
      leisure: 2,
    },
  });

  assert.equal(result.impact.score, 0);
  assert.equal(result.impact.skippedBecauseNoDifficulty, true);
});

test("pro-rates subscales with at least three completed items", () => {
  const result = scoreSdq({
    answers: {
      3: 2,
      8: 2,
      13: 0,
      5: 1,
      7: 1,
      12: 1,
      2: 1,
      10: 1,
      15: 1,
      6: 1,
      11: 1,
      14: 1,
      1: 2,
      4: 2,
      9: 2,
    },
    impact: { overallDifficulty: "no" },
  });

  assert.equal(result.scales.emotional.score, 7);
  assert.equal(result.scales.emotional.prorated, true);
  assert.equal(result.warnings.some((warning) => warning.includes("pro-rated")), true);
});
