/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyClinicalConstraint,
  buildSpiralOfTillauxPoints,
  buildWrappedMusclePath,
  computeMuscleActivations,
  gazeToQuaternion,
  rotateVec3ByQuat,
  sampleHTest,
} from './biomechanics.ts';
import { GLOBE_RADIUS, MUSCLE_ANCHORS, SPIRAL_OF_TILLAUX_MM } from './constants.ts';

test('Spiral of Tillaux follows classical ascending distance ordering', () => {
  assert.ok(SPIRAL_OF_TILLAUX_MM.MR < SPIRAL_OF_TILLAUX_MM.IR);
  assert.ok(SPIRAL_OF_TILLAUX_MM.IR < SPIRAL_OF_TILLAUX_MM.LR);
  assert.ok(SPIRAL_OF_TILLAUX_MM.LR < SPIRAL_OF_TILLAUX_MM.SR);
  const pts = buildSpiralOfTillauxPoints(12);
  assert.ok(pts.length > 30);
  for (const p of pts) {
    const r = Math.hypot(p.x, p.y, p.z);
    assert.ok(r > GLOBE_RADIUS, `Spiral point must lie outside sclera radius (${r})`);
  }
});

test('Right Eye (OD) gaze-to-quaternion obeys anterior clinical signs', () => {
  const cornea = { x: 0, y: 0, z: 1 };
  const twelve = { x: 0, y: 1, z: 0 };

  // Abduction (patient right, viewer's left = -X)
  const qAbd = gazeToQuaternion({ yawDeg: -30, pitchDeg: 0, torsionDeg: 0, eyelidOpen: 0.9 });
  const pAbd = rotateVec3ByQuat(cornea, qAbd);
  assert.ok(pAbd.x < -0.45, `Abduction must point laterally (-X), got x=${pAbd.x}`);

  // Adduction (patient left, viewer's right = +X)
  const qAdd = gazeToQuaternion({ yawDeg: 30, pitchDeg: 0, torsionDeg: 0, eyelidOpen: 0.9 });
  const pAdd = rotateVec3ByQuat(cornea, qAdd);
  assert.ok(pAdd.x > 0.45, `Adduction must point medially (+X), got x=${pAdd.x}`);

  // Elevation (up = +Y)
  const qElev = gazeToQuaternion({ yawDeg: 0, pitchDeg: 25, torsionDeg: 0, eyelidOpen: 1 });
  const pElev = rotateVec3ByQuat(cornea, qElev);
  assert.ok(pElev.y > 0.35, `Elevation must tilt cornea superiorly (+Y), got y=${pElev.y}`);

  // Depression (down = -Y)
  const qDepr = gazeToQuaternion({ yawDeg: 0, pitchDeg: -25, torsionDeg: 0, eyelidOpen: 0.6 });
  const pDepr = rotateVec3ByQuat(cornea, qDepr);
  assert.ok(pDepr.y < -0.35, `Depression must tilt cornea inferiorly (-Y), got y=${pDepr.y}`);

  // Intorsion (12 o'clock tilts nasally / +X)
  const qInt = gazeToQuaternion({ yawDeg: 0, pitchDeg: 0, torsionDeg: -20, eyelidOpen: 0.9 });
  const tInt = rotateVec3ByQuat(twelve, qInt);
  assert.ok(tInt.x > 0.25, `Intorsion must tilt 12 o'clock nasally (+X), got x=${tInt.x}`);

  // Extorsion (12 o'clock tilts temporally / -X)
  const qExt = gazeToQuaternion({ yawDeg: 0, pitchDeg: 0, torsionDeg: 20, eyelidOpen: 0.9 });
  const tExt = rotateVec3ByQuat(twelve, qExt);
  assert.ok(tExt.x < -0.25, `Extorsion must tilt 12 o'clock temporally (-X), got x=${tExt.x}`);
});

test('Position-dependent muscle activation matches orbital diagnostic fields', () => {
  // Elevation in abduction: SR beats IO
  const srField = computeMuscleActivations({
    yawDeg: -25,
    pitchDeg: 25,
    torsionDeg: 0,
    eyelidOpen: 1,
  });
  assert.ok(srField.SR.activation > srField.IO.activation);

  // Elevation in adduction: IO beats SR
  const ioField = computeMuscleActivations({
    yawDeg: 32,
    pitchDeg: 25,
    torsionDeg: 0,
    eyelidOpen: 1,
  });
  assert.ok(ioField.IO.activation > ioField.SR.activation);

  // Depression in abduction: IR beats SO
  const irField = computeMuscleActivations({
    yawDeg: -25,
    pitchDeg: -25,
    torsionDeg: 0,
    eyelidOpen: 0.6,
  });
  assert.ok(irField.IR.activation > irField.SO.activation);

  // Depression in adduction: SO beats IR
  const soField = computeMuscleActivations({
    yawDeg: 32,
    pitchDeg: -25,
    torsionDeg: 0,
    eyelidOpen: 0.6,
  });
  assert.ok(soField.SO.activation > soField.IR.activation);

  // Horizontal gaze: LR/MR reciprocity
  const abd = computeMuscleActivations({
    yawDeg: -30,
    pitchDeg: 0,
    torsionDeg: 0,
    eyelidOpen: 0.86,
  });
  assert.ok(abd.LR.activation > abd.MR.activation);
  assert.equal(abd.LPS.role, 'eyelid');
});

test('Clinical palsy constraints enforce hallmark anatomical deficits', () => {
  const attemptedUpIn = { yawDeg: 28, pitchDeg: 24, torsionDeg: 0, eyelidOpen: 1.0 };

  // CN III palsy: down-and-out + severe ptosis
  const cn3 = applyClinicalConstraint(attemptedUpIn, 'cn3_palsy');
  assert.ok(cn3.yawDeg < 0);
  assert.ok(cn3.pitchDeg < 0);
  assert.ok(cn3.eyelidOpen < 0.25);

  // CN VI palsy: cannot abduct laterally
  const cn6 = applyClinicalConstraint(
    { yawDeg: -30, pitchDeg: 0, torsionDeg: 0, eyelidOpen: 0.9 },
    'cn6_palsy',
  );
  assert.ok(cn6.yawDeg > 0);
});

test('Geodesic muscle wrapping never penetrates the sclera sphere', () => {
  const q = gazeToQuaternion({ yawDeg: -25, pitchDeg: 20, torsionDeg: -5, eyelidOpen: 1 });
  const ins = rotateVec3ByQuat(MUSCLE_ANCHORS.SR.insertion, q);
  const pts = buildWrappedMusclePath(MUSCLE_ANCHORS.SR.origin, ins, GLOBE_RADIUS + 0.05, 24);
  for (const p of pts) {
    const d = Math.hypot(p.x, p.y, p.z);
    assert.ok(d >= GLOBE_RADIUS + 0.049, `Wrapped point clipped sclera: d=${d}`);
  }
});

test('H-test trajectory visits all diagnostic fields across [0, 1]', () => {
  const visited = new Set<string>();
  for (let i = 0; i <= 100; i++) {
    const sample = sampleHTest(i / 100);
    visited.add(sample.primaryMuscle);
  }
  for (const req of ['LR', 'SR', 'IR', 'MR', 'IO', 'SO']) {
    assert.ok(visited.has(req), `H-test missing primary muscle field: ${req}`);
  }
});
