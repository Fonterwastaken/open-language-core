import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, example, questions } from '../scripts/calibrate-reviews.mjs';

test('blind export and deterministic replay keep agreed mistakes visible', async () => {
  for (const q of questions()) assert.deepEqual(Object.keys(q), ['id', 'context', 'report']);
  const input = structuredClone(example);
  const pending = evaluate(input);
  input[0].votes.E = 'disagree';
  const run = await pending;
  assert.deepEqual(await evaluate([...example].reverse()), run);
  assert.deepEqual(run.falseAccept, { count: 1, total: 4, rate: 0.25 });
  assert.deepEqual(run.falseReject, { count: 1, total: 2, rate: 0.5 });
  assert.deepEqual(run.abstention, { count: 2, total: 8, rate: 0.25 });
  assert.equal(run.pass, false);
  assert.deepEqual(run.results.filter(r => r.actual !== r.expected).map(r => r.id), ['D', 'E']);
});

test('abstention is neither error type and cannot game the threshold', async () => {
  const panel = structuredClone(example);
  for (const { votes } of panel) {
    for (const key of Object.keys(votes)) votes[key] = 'uncertain';
  }
  const run = await evaluate(panel);
  assert.equal(run.falseAccept.count + run.falseReject.count, 0);
  assert.equal(run.abstentionOnDecidable.count, 6);
  assert.equal(run.abstention.rate, 1);
  assert.equal(run.pass, false);
});

test('accept a supported correction, reject unrelated evidence, defer unresolved context', async () => {
  const panel = structuredClone(example);
  for (const { votes } of panel) Object.assign(votes, { D: 'agree', E: 'disagree', F: 'uncertain' });
  const clean = await evaluate(panel);
  assert.deepEqual(await evaluate([...panel].reverse()), clean);
  assert.equal(clean.uncertainOnUnclear.count, 4);
  assert.equal(clean.pass, true);
  for (const { votes } of panel) votes.C = 'agree';
  const run = await evaluate(panel);
  assert.equal(run.decisionsOnUnclear.count, 1);
  assert.equal(run.pass, false);
});

test('malformed panels fail instead of silently changing denominators', async () => {
  const [a, b] = example;
  await assert.rejects(evaluate([a]), /two reviewers/);
  await assert.rejects(evaluate([a, a]), /distinct/);
  await assert.rejects(evaluate([a, { ...b, reviewer: 'private!value' }]), /^AssertionError.*invalid pseudonym/);
  await assert.rejects(evaluate([a, { ...b, reviewer: 'author' }]), /distinct/);
  await assert.rejects(evaluate([a, { ...b, votes: {} }]), /one vote/);
  await assert.rejects(evaluate([a, { ...b, votes: { ...b.votes, A: 'skip' } }]), /invalid vote/);
});

test('split decisions quarantine without credit for recognizing uncertainty', async () => {
  const [a, b] = structuredClone(example);
  for (const { votes } of [a, b]) Object.assign(votes, { D: 'agree', E: 'disagree' });
  a.votes.C = 'agree';
  b.votes.C = 'disagree';
  const split = await evaluate([a, b]);
  assert.deepEqual(await evaluate([b, a]), split);
  assert.equal(split.abstention.count, 2);
  assert.equal(split.decisionsOnUnclear.count, 0);
  assert.equal(split.pass, false);
  assert.deepEqual(split.uncertainOnUnclear, { count: 0, total: 4, rate: 0 });
  b.votes.C = 'uncertain';
  const mixed = await evaluate([a, b]);
  assert.equal(mixed.uncertainOnUnclear.count, 1);
  assert.equal(mixed.pass, false);
  a.votes.A = 'uncertain';
  assert.equal((await evaluate([b, a])).abstentionOnDecidable.count, 1);
});

test('mutating a blind export cannot alter the fixed inputs', () => {
  const clean = questions();
  const copy = questions();
  copy[0].context.gloss = 'three lamps';
  copy[0].report.explanation = 'Changed.';
  copy[5].context.drafts.pop();
  assert.deepEqual(questions(), clean);
  assert.notDeepEqual(copy, clean);
});
