/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { CLINICAL_CASES, MUSCLES, NERVES, REFERENCES, STRUCTURES } from './data.ts';
import { FLASHCARDS, LABELING_TARGETS, QUIZ_QUESTIONS } from './quizData.ts';

test('Anatomical database covers all seven extraocular muscles accurately', () => {
  assert.equal(MUSCLES.length, 7);
  const lps = MUSCLES.find((m) => m.id === 'LPS')!;
  assert.equal(lps.rotatesGlobe, false, 'LPS must NOT be marked as globe-rotating');
  assert.equal(lps.nerveId, 'CN3_SUP');

  const lr = MUSCLES.find((m) => m.id === 'LR')!;
  assert.equal(lr.nerveId, 'CN6');

  const so = MUSCLES.find((m) => m.id === 'SO')!;
  assert.equal(so.nerveId, 'CN4');
});

test('Cranial nerve divisions separate CN III superior and inferior branches', () => {
  const ids = NERVES.map((n) => n.id);
  assert.deepEqual(ids.sort(), ['CN3_INF', 'CN3_SUP', 'CN4', 'CN6']);
  const sup = NERVES.find((n) => n.id === 'CN3_SUP')!;
  const inf = NERVES.find((n) => n.id === 'CN3_INF')!;
  assert.deepEqual(sup.innervates.sort(), ['LPS', 'SR']);
  assert.deepEqual(inf.innervates.sort(), ['IO', 'IR', 'MR']);
});

test('All quiz questions, flashcards, and clinical cases have valid cross-references', () => {
  const refIds = new Set(REFERENCES.map((r) => r.id));
  assert.ok(QUIZ_QUESTIONS.length >= 10);
  for (const q of QUIZ_QUESTIONS) {
    assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
    assert.ok(q.explanation.length > 20);
    assert.ok(refIds.has(q.referenceId));
    if (q.highlightStructure) assert.ok(STRUCTURES[q.highlightStructure]);
  }
  assert.equal(FLASHCARDS.length, 7);
  assert.ok(LABELING_TARGETS.length >= 8);
  for (const t of LABELING_TARGETS) assert.ok(STRUCTURES[t.id]);
  for (const c of CLINICAL_CASES) {
    for (const rid of c.referenceIds) assert.ok(refIds.has(rid));
  }
});
