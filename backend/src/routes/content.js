import { randomUUID } from '../lib/rand.js';
import { HttpError, ok, created } from '../lib/http.js';
import { exKey, listMembers, logActivity, requireMember, requireOrganizer } from '../lib/access.js';
import { GIFT_STEPS, validateWish } from '../lib/validate.js';
import { canGenerate, generateAssignments, isValidAssignment, symmetrize } from '../shared/matching.js';

const cleanWish = (b) => ({ name: b.name.trim(), description: (b.description || '').trim(), category: b.category, priority: b.priority, price: b.price === '' || b.price == null ? '' : Number(b.price), url: (b.url || '').trim() });
const wishView = ({ id, name, description, category, priority, price, url }) => ({ id, name, description, category, priority, price, url });
const fields = (e) => new HttpError(422, 'Please fix the highlighted fields.', e);

async function setFlag(store, exchangeId, userId, patch) {
  const m = await store.get(exKey(exchangeId), `MEMBER#${userId}`);
  await store.put({ ...m, ...patch });
}

export default {
  // ---- Wishlist: a participant can only ever read or change their OWN items here ----
  'GET /exchanges/:exchangeId/wishlist': async ({ store, user, params }) => {
    const { member } = await requireMember(store, params.exchangeId, user);
    const items = await store.query(exKey(params.exchangeId), `WISH#${user.id}#`);
    return ok({ items: items.map(wishView), done: member.wishlistDone });
  },
  'POST /exchanges/:exchangeId/wishlist': async ({ store, user, params, body }) => {
    await requireMember(store, params.exchangeId, user);
    const errors = validateWish(body);
    if (Object.keys(errors).length) throw fields(errors);
    const id = randomUUID();
    await store.put({ PK: exKey(params.exchangeId), SK: `WISH#${user.id}#${id}`, id, ...cleanWish(body) });
    return created({ id });
  },
  'PUT /exchanges/:exchangeId/wishlist/complete': async ({ store, user, params, body }) => {
    await requireMember(store, params.exchangeId, user);
    const items = await store.query(exKey(params.exchangeId), `WISH#${user.id}#`);
    if (body.done && !items.length) throw new HttpError(409, 'Add at least one wishlist item before marking it complete.');
    await setFlag(store, params.exchangeId, user.id, { wishlistDone: !!body.done });
    return ok({ done: !!body.done });
  },
  'PUT /wishlists/:itemId': async ({ store, user, params, query, body }) => {
    await requireMember(store, query.exchangeId, user);
    const sk = `WISH#${user.id}#${params.itemId}`; // the caller's own id is part of the key: others' items are unreachable
    if (!(await store.get(exKey(query.exchangeId), sk))) throw new HttpError(404, 'That item no longer exists.');
    const errors = validateWish(body);
    if (Object.keys(errors).length) throw fields(errors);
    await store.put({ PK: exKey(query.exchangeId), SK: sk, id: params.itemId, ...cleanWish(body) });
    return ok({ id: params.itemId });
  },
  'DELETE /wishlists/:itemId': async ({ store, user, params, query }) => {
    await requireMember(store, query.exchangeId, user);
    const sk = `WISH#${user.id}#${params.itemId}`;
    if (!(await store.get(exKey(query.exchangeId), sk))) throw new HttpError(404, 'That item no longer exists.');
    await store.del(exKey(query.exchangeId), sk);
    if (!(await store.query(exKey(query.exchangeId), `WISH#${user.id}#`)).length) await setFlag(store, query.exchangeId, user.id, { wishlistDone: false });
    return ok({ deleted: true });
  },

  // ---- Restrictions: private, own list only ----
  'GET /exchanges/:exchangeId/restrictions': async ({ store, user, params }) => {
    await requireMember(store, params.exchangeId, user);
    const r = await store.get(exKey(params.exchangeId), `RESTR#${user.id}`);
    return ok({ blocked: r?.blocked || [] });
  },
  'POST /exchanges/:exchangeId/restrictions': async ({ store, user, params, body }) => {
    const { ex } = await requireMember(store, params.exchangeId, user);
    if (ex.status === 'drawn') throw new HttpError(409, 'Restrictions are locked after the draw.');
    const blocked = body.blocked;
    if (!Array.isArray(blocked) || blocked.some((x) => typeof x !== 'string')) throw new HttpError(400, 'blocked must be a list of participant ids.');
    if (blocked.includes(user.id)) throw new HttpError(422, 'You cannot restrict yourself.');
    const ids = new Set((await listMembers(store, ex.id)).map((m) => m.userId));
    if (blocked.some((x) => !ids.has(x))) throw new HttpError(422, 'One of the selected people is not in this exchange.');
    await store.put({ PK: exKey(ex.id), SK: `RESTR#${user.id}`, blocked: [...new Set(blocked)] });
    await setFlag(store, ex.id, user.id, { restrictionsDone: true });
    return ok({ blocked });
  },

  // ---- Draw: generated ON THE BACKEND. The response never contains assignments. ----
  'POST /exchanges/:exchangeId/generate': async ({ store, user, params, now, rng }) => {
    const { ex } = await requireOrganizer(store, params.exchangeId, user);
    const members = await listMembers(store, ex.id);
    const gate = canGenerate(ex.status, members);
    if (!gate.ok) throw new HttpError(409, gate.error.message);
    const ids = members.map((m) => m.userId);
    const names = Object.fromEntries(members.map((m) => [m.userId, m.name]));
    const restrictions = {};
    for (const r of await store.query(exKey(ex.id), 'RESTR#')) restrictions[r.SK.slice(6)] = (r.blocked || []).filter((x) => ids.includes(x));
    const mutual = ex.mutualRestrictions !== false;
    const result = generateAssignments(ids, restrictions, { names, mutual, rng });
    if (!result.ok) throw new HttpError(422, result.error.message);
    if (!isValidAssignment(result.assignments, ids, mutual ? symmetrize(restrictions) : restrictions)) throw new HttpError(500, 'The draw failed verification and was discarded.');
    for (const [giver, recipient] of Object.entries(result.assignments)) await store.put({ PK: exKey(ex.id), SK: `ASSIGN#${giver}`, giverId: giver, recipientId: recipient });
    await store.put({ ...ex, status: 'drawn', drawnAt: now().toISOString() });
    await logActivity(store, ex.id, 'The Secret Santa draw is complete.', now);
    return ok({ ok: true, participantCount: ids.length });
  },

  // The caller id comes from the verified token, never from the URL. Recipient details need ?reveal=true.
  'GET /exchanges/:exchangeId/my-assignment': async ({ store, user, params, query }) => {
    const { ex } = await requireMember(store, params.exchangeId, user);
    const base = { exchangeName: ex.name, budget: ex.budget, currency: ex.currency, date: ex.date };
    if (ex.status !== 'drawn') return ok({ ready: false, status: ex.status, ...base });
    const a = await store.get(exKey(ex.id), `ASSIGN#${user.id}`);
    if (!a) throw new HttpError(404, 'No assignment was found for you in this exchange.');
    if (query.reveal !== 'true') return ok({ ready: true, ...base });
    const recipient = await store.get(exKey(ex.id), `MEMBER#${a.recipientId}`);
    const wishes = await store.query(exKey(ex.id), `WISH#${a.recipientId}#`);
    return ok({ ready: true, ...base, recipientName: recipient?.name || 'Your person', wishlist: wishes.map(wishView) });
  },

  // ---- Gift tracking: each participant sees only their own progress ----
  'GET /exchanges/:exchangeId/gift-status': async ({ store, user, params }) => {
    const { ex } = await requireMember(store, params.exchangeId, user);
    const g = await store.get(exKey(ex.id), `GIFT#${user.id}`);
    return ok({ drawn: ex.status === 'drawn', status: g?.status || 'Not Started' });
  },
  'PUT /exchanges/:exchangeId/gift-status': async ({ store, user, params, body }) => {
    const { ex } = await requireMember(store, params.exchangeId, user);
    if (!GIFT_STEPS.includes(body.status)) throw new HttpError(400, 'That is not a valid gift status.');
    if (ex.status !== 'drawn') throw new HttpError(409, 'Gift tracking opens after the draw.');
    await store.put({ PK: exKey(ex.id), SK: `GIFT#${user.id}`, status: body.status });
    return ok({ status: body.status });
  },
};
