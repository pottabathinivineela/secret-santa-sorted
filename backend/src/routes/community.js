import { randomUUID } from '../lib/rand.js';
import { HttpError, ok, created } from '../lib/http.js';
import { exKey, isoDay, requireMember } from '../lib/access.js';

const MAX_POSTS_PER_USER = 5;
const REPORTS_TO_HIDE = 2;
const BUILTIN_BLOCKED = ['idiot', 'stupid', 'hate you', 'shut up'];

/** First-line moderation. For production-grade moderation add Amazon Comprehend or Bedrock Guardrails here. */
export function moderate(text) {
  const t = String(text || '').trim();
  if (t.length < 3 || t.length > 280) return 'Messages must be 3 to 280 characters.';
  if (/(https?:\/\/|www\.|\b[\w-]+\.(com|net|org|io|in)\b)/i.test(t)) return 'Links are not allowed on the message wall.';
  if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(t) || /\+?\d[\d\s-]{8,}\d/.test(t)) return 'Please do not share email addresses or phone numbers.';
  const extra = (globalThis.process?.env?.WALL_BLOCKED_TERMS || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
  const lower = t.toLowerCase();
  if ([...BUILTIN_BLOCKED, ...extra].some((w) => lower.includes(w))) return 'Please keep the wall kind and positive.';
  return null;
}

export default {
  // ---- Kindness ornaments (personal, backed by DynamoDB) ----
  'GET /kindness': async ({ store, user }) => {
    const items = await store.query(`USER#${user.id}`, 'KIND#');
    return ok(items.map(({ id, actId, at }) => ({ id, actId, at })));
  },
  'POST /kindness': async ({ store, user, body, now }) => {
    if (!/^[a-z0-9-]{1,40}$/.test(String(body.actId || ''))) throw new HttpError(400, 'Unknown kind act.');
    const id = randomUUID();
    try { await store.put({ PK: `USER#${user.id}`, SK: `KIND#${isoDay(now())}#${body.actId}`, id, actId: body.actId, at: now().toISOString() }, { ifNotExists: true }); }
    catch (e) { if (e.code === 'EXISTS') throw new HttpError(409, 'You already hung this ornament today. Try a different act!'); throw e; }
    const total = (await store.query(`USER#${user.id}`, 'KIND#')).length;
    return created({ id, total });
  },

  // ---- Message wall: members only, anonymous option, reporting and organizer moderation ----
  'GET /exchanges/:exchangeId/wall': async ({ store, user, params }) => {
    const { ex } = await requireMember(store, params.exchangeId, user);
    const posts = (await store.query(exKey(ex.id), 'WALL#')).filter((p) => !p.hidden).reverse();
    return ok(posts.map((p) => ({ id: p.id, text: p.text, author: p.anonymous ? 'A fellow elf' : p.authorName, mine: p.authorId === user.id, createdAt: p.createdAt })));
  },
  'POST /exchanges/:exchangeId/wall': async ({ store, user, params, body, now }) => {
    const { ex, member } = await requireMember(store, params.exchangeId, user);
    const problem = moderate(body.text);
    if (problem) throw new HttpError(422, problem, { text: problem });
    const mine = (await store.query(exKey(ex.id), 'WALL#')).filter((p) => p.authorId === user.id).length;
    if (mine >= MAX_POSTS_PER_USER) throw new HttpError(429, `You can leave up to ${MAX_POSTS_PER_USER} wishes per exchange.`);
    const id = randomUUID();
    const at = now().toISOString();
    await store.put({ PK: exKey(ex.id), SK: `WALL#${at}#${id.slice(0, 6)}`, id, text: body.text.trim(), anonymous: !!body.anonymous, authorId: user.id, authorName: member.name, createdAt: at, hidden: false });
    return created({ id });
  },
  'POST /exchanges/:exchangeId/wall/:postId/report': async ({ store, user, params }) => {
    const { ex } = await requireMember(store, params.exchangeId, user);
    const post = (await store.query(exKey(ex.id), 'WALL#')).find((p) => p.id === params.postId);
    if (!post) throw new HttpError(404, 'That message no longer exists.');
    try { await store.put({ PK: exKey(ex.id), SK: `WREPORT#${post.id}#${user.id}` }, { ifNotExists: true }); }
    catch (e) { if (e.code === 'EXISTS') throw new HttpError(409, 'You already reported this message.'); throw e; }
    const reports = await store.query(exKey(ex.id), `WREPORT#${post.id}#`);
    if (reports.length >= REPORTS_TO_HIDE) await store.put({ ...post, hidden: true });
    return ok({ reported: true });
  },
  'DELETE /exchanges/:exchangeId/wall/:postId': async ({ store, user, params }) => {
    const { ex } = await requireMember(store, params.exchangeId, user);
    const post = (await store.query(exKey(ex.id), 'WALL#')).find((p) => p.id === params.postId);
    if (!post) throw new HttpError(404, 'That message no longer exists.');
    if (post.authorId !== user.id && ex.ownerId !== user.id) throw new HttpError(403, 'Only the author or the organizer can remove this message.');
    await store.del(post.PK, post.SK);
    return ok({ deleted: true });
  },

  // ---- Recent activity (real events across the caller's exchanges) ----
  'GET /activity': async ({ store, user }) => {
    const idx = await store.query(`USER#${user.id}`, 'EXCH#');
    const rows = await Promise.all(idx.map(async (i) => {
      const ex = await store.get(exKey(i.exchangeId), 'META');
      if (!ex) return [];
      return (await store.query(exKey(ex.id), 'ACT#')).slice(-5).map((a) => ({ id: a.SK, text: a.text, at: a.at, exchangeId: ex.id, exchangeName: ex.name }));
    }));
    return ok(rows.flat().sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 8));
  },
};
