// Run with: npm test   (plain Node, no test framework needed)
import assert from 'node:assert/strict';
import { canGenerate, generateAssignments, isValidAssignment, repairAssignments, symmetrize } from './matching.js';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('  ok  ' + name); };
const ids = ['vineela', 'saipriya', 'mohanasri', 'aarav', 'ananya', 'rahul'];
const restrictions = { vineela: ['saipriya'], aarav: ['ananya'], rahul: ['mohanasri'], ananya: ['aarav'] };

test('valid draw for 6 people with restrictions (500 random runs)', () => {
  for (let i = 0; i < 500; i++) {
    const res = generateAssignments(ids, restrictions);
    assert.equal(res.ok, true);
    assert.equal(isValidAssignment(res.assignments, ids, restrictions), true);
  }
});
test('draws are randomised', () => {
  const seen = new Set();
  for (let i = 0; i < 60; i++) seen.add(JSON.stringify(generateAssignments(ids, {}).assignments));
  assert.ok(seen.size > 5);
});
test('nobody is assigned to themselves, in any draw', () => {
  for (let i = 0; i < 200; i++) {
    const { assignments } = generateAssignments(ids, {});
    Object.entries(assignments).forEach(([g, r]) => assert.notEqual(g, r));
  }
});
test('impossible: giver restricts everyone else', () => {
  const res = generateAssignments(['a', 'b', 'c'], { a: ['b', 'c'] });
  assert.equal(res.ok, false);
  assert.equal(res.error.code, 'NO_OPTIONS');
});
test('impossible: receiver nobody can give to', () => {
  const res = generateAssignments(['a', 'b', 'c'], { a: ['c'], b: ['c'] });
  assert.equal(res.ok, false);
  assert.equal(res.error.code, 'NO_GIVER');
});
test('impossible: no perfect matching exists', () => {
  const res = generateAssignments(['a', 'b', 'c'], { a: ['b'], b: ['a'] });
  assert.equal(res.ok, false);
  assert.equal(res.error.code, 'NO_VALID_DRAW');
});
test('input validation', () => {
  assert.equal(generateAssignments(['a', 'b'], {}).error.code, 'TOO_FEW');
  assert.equal(generateAssignments(['a', 'a', 'b'], {}).error.code, 'DUPLICATE_PARTICIPANT');
  assert.equal(generateAssignments(['a', 'b', 'c'], { a: ['a'] }).error.code, 'SELF_RESTRICTION');
  assert.equal(generateAssignments(['a', 'b', 'c'], { a: ['zzz'] }).error.code, 'UNKNOWN_PARTICIPANT');
  assert.equal(generateAssignments('nope', {}).error.code, 'INVALID_INPUT');
});
test('dropout repair keeps unaffected assignments and stays valid', () => {
  for (let i = 0; i < 200; i++) {
    const { assignments } = generateAssignments(ids, restrictions);
    const res = repairAssignments(assignments, 'rahul', restrictions);
    if (!res.ok) continue;
    const remaining = ids.filter((x) => x !== 'rahul');
    assert.equal(isValidAssignment(res.assignments, remaining, restrictions), true);
    Object.keys(res.assignments).filter((g) => !res.changed.includes(g)).forEach((g) => assert.equal(res.assignments[g], assignments[g]));
  }
});
test('mutual restrictions block both directions', () => {
  for (let i = 0; i < 300; i++) {
    const { assignments } = generateAssignments(ids, { vineela: ['saipriya'] }, { mutual: true });
    assert.notEqual(assignments.vineela, 'saipriya');
    assert.notEqual(assignments.saipriya, 'vineela');
  }
  assert.deepEqual(symmetrize({ a: ['b'] }), { a: ['b'], b: ['a'] });
});
test('mutual restrictions can make a draw impossible', () => {
  const res = generateAssignments(['a', 'b', 'c'], { a: ['b'], b: ['c'], c: ['a'] }, { mutual: true });
  assert.equal(res.ok, false);
});
test('repeated generation and premature draws are blocked', () => {
  const ready = ids.map((id) => ({ id, name: id, wishlistDone: true, restrictionsDone: true }));
  assert.equal(canGenerate('drawn', ready).error.code, 'ALREADY_DRAWN');
  assert.equal(canGenerate('open', ready).error.code, 'NOT_CLOSED');
  assert.equal(canGenerate('closed', ready.slice(0, 2)).error.code, 'TOO_FEW');
  assert.equal(canGenerate('closed', [...ready.slice(0, 5), { id: 'x', name: 'Xavier', wishlistDone: false, restrictionsDone: true }]).error.code, 'NOT_READY');
  assert.equal(canGenerate('closed', ready).ok, true);
});
test('minimum participant count', () => {
  assert.equal(generateAssignments(['a', 'b'], {}).ok, false);
  assert.equal(generateAssignments(['a', 'b', 'c'], {}).ok, true);
});
console.log(`\n${passed} tests passed`);
