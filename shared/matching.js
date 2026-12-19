/**
 * Constraint-aware Secret Santa matching. Single source of truth: used by the Lambda backend and the demo layer.
 * Pure functions, no browser APIs: can run unchanged inside AWS Lambda.
 *
 * restrictions: { [giverId]: [receiverId, ...] }  (giver must NOT be assigned to these people)
 * Returns { ok: true, assignments: { [giverId]: receiverId } }
 *      or { ok: false, error: { code, message } }
 */
const fail = (code, message) => ({ ok: false, error: { code, message } });
const nameOf = (names, id) => names[id] || id;

export function shuffle(arr, rng = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function validateInput(ids, restrictions) {
  if (!Array.isArray(ids)) return fail('INVALID_INPUT', 'Participants must be a list.');
  if (ids.some((id) => typeof id !== 'string' || !id)) return fail('INVALID_INPUT', 'Every participant needs a valid id.');
  if (new Set(ids).size !== ids.length) return fail('DUPLICATE_PARTICIPANT', 'The participant list contains duplicates.');
  if (ids.length < 3) return fail('TOO_FEW', 'At least 3 participants are needed for a Secret Santa draw.');
  if (!restrictions || typeof restrictions !== 'object') return fail('INVALID_INPUT', 'Restrictions must be an object.');
  for (const [giver, list] of Object.entries(restrictions)) {
    if (!ids.includes(giver)) return fail('UNKNOWN_PARTICIPANT', 'A restriction belongs to someone who is not in this exchange.');
    if (!Array.isArray(list)) return fail('INVALID_INPUT', 'Each restriction list must be an array.');
    if (list.includes(giver)) return fail('SELF_RESTRICTION', 'Participants cannot restrict themselves.');
    if (list.some((r) => !ids.includes(r))) return fail('UNKNOWN_PARTICIPANT', 'A restriction points to someone who is not in this exchange.');
  }
  return { ok: true };
}

export function buildAllowed(ids, restrictions) {
  const allowed = {};
  ids.forEach((g) => {
    allowed[g] = ids.filter((r) => r !== g && !(restrictions[g] || []).includes(r));
  });
  return allowed;
}

export function generateAssignments(ids, restrictions = {}, options = {}) {
  const { rng = Math.random, names = {}, maxSteps = 200000, mutual = false } = options;
  const check = validateInput(ids, restrictions);
  if (!check.ok) return check;

  const effective = mutual ? symmetrize(restrictions) : restrictions;
  const allowed = buildAllowed(ids, effective);
  for (const g of ids) {
    if (allowed[g].length === 0) {
      return fail('NO_OPTIONS', `${nameOf(names, g)} has no one left to give a gift to. Ask them to remove a restriction.`);
    }
  }
  for (const r of ids) {
    if (!ids.some((g) => allowed[g].includes(r))) {
      return fail('NO_GIVER', `Nobody can be assigned to give ${nameOf(names, r)} a gift. Too many people have restricted them.`);
    }
  }

  const assignments = {};
  const used = new Set();
  let steps = 0;

  const solve = () => {
    if (++steps > maxSteps) return false;
    const open = ids.filter((g) => !(g in assignments));
    if (open.length === 0) return true;
    // Most-constrained giver first keeps the search small.
    let best = null;
    let bestOptions = null;
    for (const g of open) {
      const opts = allowed[g].filter((r) => !used.has(r));
      if (opts.length === 0) return false;
      if (!bestOptions || opts.length < bestOptions.length) { best = g; bestOptions = opts; }
    }
    for (const r of shuffle(bestOptions, rng)) {
      assignments[best] = r;
      used.add(r);
      if (solve()) return true;
      delete assignments[best];
      used.delete(r);
    }
    return false;
  };

  if (!solve()) {
    return fail('NO_VALID_DRAW', 'No valid draw exists with the current restrictions. Ask participants to relax some restrictions and try again.');
  }
  return { ok: true, assignments };
}

/** Independent verifier: used by tests and by the draw service before saving. */
export function isValidAssignment(assignments, ids, restrictions = {}) {
  const givers = Object.keys(assignments);
  const receivers = Object.values(assignments);
  if (givers.length !== ids.length || new Set(receivers).size !== ids.length) return false;
  return ids.every((g) => g in assignments && ids.includes(assignments[g]) && assignments[g] !== g && !(restrictions[g] || []).includes(assignments[g]));
}

/**
 * EXTENSION POINT — Dropout recovery.
 * Removes `leaverId` after the draw and repairs only the affected assignments.
 * Everyone not involved keeps their recipient. Never returns an invalid draw.
 */
export function repairAssignments(assignments, leaverId, restrictions = {}, rng = Math.random) {
  if (!(leaverId in assignments)) return fail('UNKNOWN_PARTICIPANT', 'That person is not part of the draw.');
  if (Object.keys(assignments).length - 1 < 3) return fail('TOO_FEW', 'Too few participants remain. Run a fresh draw instead.');
  const can = (g, r) => g !== r && !(restrictions[g] || []).includes(r);
  const next = { ...assignments };
  const orphanGiver = Object.keys(next).find((g) => next[g] === leaverId); // was giving to the leaver
  const orphanReceiver = next[leaverId]; // was receiving from the leaver
  delete next[leaverId];
  delete next[orphanGiver];
  const changed = [orphanGiver];
  if (can(orphanGiver, orphanReceiver)) {
    next[orphanGiver] = orphanReceiver;
  } else {
    // Swap with one other pair: orphanGiver takes x, g takes orphanReceiver.
    const swap = shuffle(Object.keys(next), rng).find((g) => can(orphanGiver, next[g]) && can(g, orphanReceiver));
    if (!swap) return fail('REPAIR_IMPOSSIBLE', 'The draw cannot be repaired locally. Run a fresh draw instead.');
    next[orphanGiver] = next[swap];
    next[swap] = orphanReceiver;
    changed.push(swap);
  }
  return { ok: true, assignments: next, changed };
}

/** Mutual restrictions: if A must not give to B, then B must not give to A either. */
export function symmetrize(restrictions) {
  const out = {};
  for (const [g, list] of Object.entries(restrictions)) {
    for (const r of list) { (out[g] ||= new Set()).add(r); (out[r] ||= new Set()).add(g); }
  }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, [...v]]));
}

/** Guard used before every draw: blocks repeated generation and premature draws. */
export function canGenerate(status, participants) {
  if (status === 'drawn') return fail('ALREADY_DRAWN', 'The draw has already been made. Assignments cannot be generated twice.');
  if (status !== 'closed') return fail('NOT_CLOSED', 'Close registration before generating the draw.');
  if (participants.length < 3) return fail('TOO_FEW', 'At least 3 participants are needed for a Secret Santa draw.');
  const notReady = participants.filter((p) => !p.wishlistDone || !p.restrictionsDone);
  if (notReady.length) return fail('NOT_READY', `Waiting on ${notReady.map((p) => p.name).join(', ')} to finish their wishlist and restrictions.`);
  return { ok: true };
}
