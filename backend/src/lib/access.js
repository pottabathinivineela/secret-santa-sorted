/** Authorization helpers. EVERY protected route calls one of these: the UI is never trusted. */
import { randomUUID } from './rand.js';
import { HttpError } from './http.js';

export const exKey = (id) => `EXCHANGE#${id}`;
export const isoDay = (d) => d.toISOString().slice(0, 10);
export const strip = ({ PK, SK, ...rest }) => rest;

export async function loadExchange(store, id) {
  const ex = await store.get(exKey(id), 'META');
  if (!ex) throw new HttpError(404, 'This exchange does not exist.');
  return ex;
}
export async function requireMember(store, id, user) {
  const ex = await loadExchange(store, id);
  const member = await store.get(exKey(id), `MEMBER#${user.id}`);
  if (!member) throw new HttpError(403, 'You are not a member of this exchange.');
  return { ex, member };
}
export async function requireOrganizer(store, id, user) {
  const r = await requireMember(store, id, user);
  if (r.ex.ownerId !== user.id) throw new HttpError(403, 'Only the organizer can do this.');
  return r;
}
export const listMembers = (store, id) => store.query(exKey(id), 'MEMBER#');
export const publicMember = (m, myId) => ({ userId: m.userId, name: m.name, role: m.role, wishlistDone: m.wishlistDone, restrictionsDone: m.restrictionsDone, isMe: m.userId === myId });
export const isReady = (m) => m.wishlistDone && m.restrictionsDone;

/** Activity entries describe events only. They never mention who is assigned to whom. */
export async function logActivity(store, exchangeId, text, now) {
  await store.put({ PK: exKey(exchangeId), SK: `ACT#${now().toISOString()}#${randomUUID().slice(0, 6)}`, text, at: now().toISOString() });
}
