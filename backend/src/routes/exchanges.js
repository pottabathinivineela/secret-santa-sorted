import { randomUUID, randomInt } from '../lib/rand.js';
import { HttpError, ok, created } from '../lib/http.js';
import { exKey, isoDay, isReady, listMembers, loadExchange, logActivity, publicMember, requireMember, requireOrganizer, strip } from '../lib/access.js';
import { validateExchange } from '../lib/validate.js';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const makeCode = () => `SANTA-${Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('')}`;
const clean = (b) => ({
  name: b.name.trim(), description: b.description.trim(), budget: Number(b.budget), currency: b.currency || 'INR',
  maxParticipants: b.maxParticipants === '' || b.maxParticipants == null ? null : Number(b.maxParticipants),
  deadline: b.deadline || '', deliveryDeadline: b.deliveryDeadline || '', date: b.date,
  location: (b.location || '').trim(), instructions: (b.instructions || '').trim(), mutualRestrictions: b.mutualRestrictions !== false,
});
const view = (ex, isOrganizer) => { const v = strip(ex); if (!isOrganizer) delete v.code; return v; };
const fail422 = (fields) => new HttpError(422, 'Please fix the highlighted fields.', fields);

export default {
  'POST /exchanges': async ({ store, user, body, now }) => {
    const errors = validateExchange(body, isoDay(now()));
    if (Object.keys(errors).length) throw fail422(errors);
    const id = randomUUID();
    let code = null;
    for (let i = 0; i < 8 && !code; i++) {
      const c = makeCode();
      try { await store.put({ PK: `CODE#${c}`, SK: 'META', exchangeId: id }, { ifNotExists: true }); code = c; }
      catch (e) { if (e.code !== 'EXISTS') throw e; }
    }
    if (!code) throw new HttpError(500, 'Could not generate a unique invite code. Please try again.');
    const at = now().toISOString();
    await store.put({ PK: exKey(id), SK: 'META', id, code, ownerId: user.id, organizerName: user.name, status: 'open', createdAt: at, ...clean(body) });
    await store.put({ PK: exKey(id), SK: `MEMBER#${user.id}`, userId: user.id, name: user.name, role: 'Organizer', wishlistDone: false, restrictionsDone: false, joinedAt: at });
    await store.put({ PK: `USER#${user.id}`, SK: `EXCH#${id}`, exchangeId: id });
    await logActivity(store, id, `${user.name} created the exchange.`, now);
    return created({ id, code, name: body.name.trim() });
  },

  'GET /exchanges': async ({ store, user }) => {
    const idx = await store.query(`USER#${user.id}`, 'EXCH#');
    const rows = await Promise.all(idx.map(async (i) => {
      const ex = await store.get(exKey(i.exchangeId), 'META');
      if (!ex) return null;
      const members = await listMembers(store, ex.id);
      const me = members.find((m) => m.userId === user.id);
      if (!me) return null;
      const gift = await store.get(exKey(ex.id), `GIFT#${user.id}`);
      const mine = ex.ownerId === user.id;
      return { ...view(ex, mine), participantCount: members.length, readyCount: members.filter(isReady).length, role: mine ? 'Organizer' : 'Participant', me: { wishlistDone: me.wishlistDone, restrictionsDone: me.restrictionsDone }, myGiftStatus: gift?.status || 'Not Started' };
    }));
    return ok(rows.filter(Boolean));
  },

  'GET /exchanges/:exchangeId': async ({ store, user, params }) => {
    const { ex, member } = await requireMember(store, params.exchangeId, user);
    const members = await listMembers(store, ex.id);
    const mine = ex.ownerId === user.id;
    // Participants expose names and readiness flags only. Never wishlist contents, restrictions or assignments.
    return ok({ ...view(ex, mine), participants: members.map((m) => publicMember(m, user.id)), me: publicMember(member, user.id), isOrganizer: mine });
  },

  'PUT /exchanges/:exchangeId': async ({ store, user, params, body, now }) => {
    const { ex } = await requireOrganizer(store, params.exchangeId, user);
    if (ex.status === 'drawn') throw new HttpError(409, 'Details are locked after the draw.');
    const merged = { ...ex, ...body };
    const errors = validateExchange(merged, '');
    if (Object.keys(errors).length) throw fail422(errors);
    await store.put({ ...ex, ...clean(merged), updatedAt: now().toISOString() });
    return ok({ id: ex.id });
  },

  'DELETE /exchanges/:exchangeId': async ({ store, user, params }) => {
    const { ex } = await requireOrganizer(store, params.exchangeId, user);
    const items = await store.query(exKey(ex.id));
    for (const m of items.filter((i) => i.SK.startsWith('MEMBER#'))) await store.del(`USER#${m.userId}`, `EXCH#${ex.id}`);
    for (const i of items) await store.del(i.PK, i.SK);
    await store.del(`CODE#${ex.code}`, 'META');
    return ok({ deleted: true });
  },

  'POST /exchanges/:exchangeId/close': async ({ store, user, params, now }) => {
    const { ex } = await requireOrganizer(store, params.exchangeId, user);
    if (ex.status !== 'open') throw new HttpError(409, 'Registration is already closed.');
    const members = await listMembers(store, ex.id);
    if (members.length < 3) throw new HttpError(409, 'You need at least 3 participants before closing registration.');
    await store.put({ ...ex, status: 'closed' });
    await logActivity(store, ex.id, 'Registration was closed.', now);
    return ok({ status: 'closed' });
  },

  // Invite code validation. Returns a limited preview only for a real code.
  'GET /invites/:code': async ({ store, user, params }) => {
    const ref = await store.get(`CODE#${params.code.trim().toUpperCase()}`, 'META');
    if (!ref) throw new HttpError(404, 'No exchange matches that code. Check the code and try again.');
    const ex = await loadExchange(store, ref.exchangeId);
    const members = await listMembers(store, ex.id);
    return ok({ id: ex.id, name: ex.name, organizerName: ex.organizerName, budget: ex.budget, currency: ex.currency, date: ex.date, deadline: ex.deadline, participantCount: members.length, maxParticipants: ex.maxParticipants, status: ex.status, alreadyJoined: members.some((m) => m.userId === user.id) });
  },

  'POST /exchanges/:exchangeId/join': async ({ store, user, params, body, now }) => {
    const ex = await loadExchange(store, params.exchangeId);
    if (String(body.code || '').trim().toUpperCase() !== ex.code) throw new HttpError(400, 'That invite code is not valid for this exchange.');
    if (ex.status !== 'open') throw new HttpError(409, 'Registration for this exchange is closed.');
    if (ex.deadline && isoDay(now()) > ex.deadline) throw new HttpError(409, 'The joining deadline for this exchange has passed.');
    const members = await listMembers(store, ex.id);
    if (members.some((m) => m.userId === user.id)) throw new HttpError(409, 'You are already part of this exchange.');
    if (ex.maxParticipants && members.length >= ex.maxParticipants) throw new HttpError(409, 'This exchange is full.');
    try {
      await store.put({ PK: exKey(ex.id), SK: `MEMBER#${user.id}`, userId: user.id, name: user.name, role: 'Participant', wishlistDone: false, restrictionsDone: false, joinedAt: now().toISOString() }, { ifNotExists: true });
    } catch (e) { if (e.code === 'EXISTS') throw new HttpError(409, 'You are already part of this exchange.'); throw e; }
    await store.put({ PK: `USER#${user.id}`, SK: `EXCH#${ex.id}`, exchangeId: ex.id });
    await logActivity(store, ex.id, `${user.name} joined the exchange.`, now);
    return ok({ id: ex.id });
  },

  'GET /exchanges/:exchangeId/participants': async ({ store, user, params }) => {
    await requireMember(store, params.exchangeId, user);
    return ok((await listMembers(store, params.exchangeId)).map((m) => publicMember(m, user.id)));
  },

  // Organizer removes someone, or a participant removes themselves. Blocked after the draw (assignments depend on everyone).
  'DELETE /exchanges/:exchangeId/participants/:participantId': async ({ store, user, params }) => {
    const { ex } = await requireMember(store, params.exchangeId, user);
    const target = params.participantId;
    if (target !== user.id && ex.ownerId !== user.id) throw new HttpError(403, 'Only the organizer can remove other participants.');
    if (target === ex.ownerId) throw new HttpError(409, 'The organizer cannot leave. Delete the exchange instead.');
    if (ex.status === 'drawn') throw new HttpError(409, 'The draw is complete, so participants can no longer be removed.');
    if (!(await store.get(exKey(ex.id), `MEMBER#${target}`))) throw new HttpError(404, 'That participant is not in this exchange.');
    const mine = await store.query(exKey(ex.id));
    for (const i of mine.filter((x) => [`MEMBER#${target}`, `RESTR#${target}`, `GIFT#${target}`].includes(x.SK) || x.SK.startsWith(`WISH#${target}#`))) await store.del(i.PK, i.SK);
    await store.del(`USER#${target}`, `EXCH#${ex.id}`);
    return ok({ removed: true });
  },
};
