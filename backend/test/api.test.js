// Runs the REAL route handlers against an in-memory store. Verifies authorization and privacy rules.
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { memoryStore } from '../src/lib/store.js';

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log('  ok  ' + name); };
const TODAY = new Date('2026-12-18T10:00:00Z');

function world() {
  const store = memoryStore();
  const handler = createApp(store, { now: () => TODAY });
  const as = (id, name) => async (method, path, body, query) => {
    const res = await handler({ rawPath: path, queryStringParameters: query, body: body ? JSON.stringify(body) : undefined, requestContext: { http: { method }, authorizer: { jwt: { claims: { sub: id, name, email: `${id}@x.test` } } } } });
    return { status: res.statusCode, body: JSON.parse(res.body), raw: res.body };
  };
  const anon = (method, path) => handler({ rawPath: path, requestContext: { http: { method } } });
  return { store, as, anon };
}
const EX = { name: 'Test Exchange', description: 'A test exchange for checks', budget: 500, currency: 'INR', date: '2026-12-25' };
async function setup(n = 4, restrictions = {}) {
  const w = world();
  const users = Array.from({ length: n }, (_, i) => ({ id: `u${i}`, name: `User${i}` }));
  const api = users.map((u) => w.as(u.id, u.name));
  const made = await api[0]('POST', '/exchanges', EX);
  assert.equal(made.status, 201);
  const ex = made.body;
  for (const a of api.slice(1)) assert.equal((await a('POST', `/exchanges/${ex.id}/join`, { code: ex.code })).status, 200);
  for (let i = 0; i < n; i++) {
    await api[i]('POST', `/exchanges/${ex.id}/wishlist`, { name: `Gift for ${users[i].name}`, category: 'Books', priority: 'High', price: 100 });
    await api[i]('PUT', `/exchanges/${ex.id}/wishlist/complete`, { done: true });
    await api[i]('POST', `/exchanges/${ex.id}/restrictions`, { blocked: restrictions[users[i].id] || [] });
  }
  return { ...w, users, api, ex };
}

await test('rejects requests without a verified identity', async () => {
  const { anon } = world();
  assert.equal((await anon('GET', '/exchanges')).statusCode, 401);
});
await test('creating an exchange validates input and makes the creator organizer + first participant', async () => {
  const { as } = world();
  const a = as('u0', 'Org');
  const bad = await a('POST', '/exchanges', { ...EX, name: '', date: '2020-01-01' });
  assert.equal(bad.status, 422); assert.ok(bad.body.fields.name && bad.body.fields.date);
  const ok = await a('POST', '/exchanges', EX);
  assert.match(ok.body.code, /^SANTA-[A-Z0-9]{6}$/);
  const detail = await a('GET', `/exchanges/${ok.body.id}`);
  assert.equal(detail.body.participants.length, 1); assert.equal(detail.body.isOrganizer, true);
});
await test('invite codes are validated; duplicate joins and non-members are blocked', async () => {
  const rest = await setup(3);
  const { as, ex } = rest; const stranger = as('zz', 'Stranger');
  assert.equal((await stranger('GET', '/invites/SANTA-NOPE00')).status, 404);
  assert.equal((await stranger('GET', `/invites/${ex.code}`)).body.participantCount, 3);
  assert.equal((await stranger('POST', `/exchanges/${ex.id}/join`, { code: 'SANTA-WRONG1' })).status, 400);
  assert.equal((await rest.api[1]('POST', `/exchanges/${ex.id}/join`, { code: ex.code })).status, 409);
  assert.equal((await stranger('GET', `/exchanges/${ex.id}`)).status, 403);
  assert.equal((await stranger('GET', `/exchanges/${ex.id}/my-assignment`)).status, 403);
  assert.equal((await stranger('GET', `/exchanges/${ex.id}/wall`)).status, 403);
});
await test('only the organizer can manage; the code is hidden from participants', async () => {
  const { api, ex } = await setup(3);
  assert.equal((await api[1]('POST', `/exchanges/${ex.id}/close`)).status, 403);
  assert.equal((await api[1]('PUT', `/exchanges/${ex.id}`, { name: 'Hacked name' })).status, 403);
  assert.equal((await api[1]('POST', `/exchanges/${ex.id}/generate`)).status, 403);
  assert.equal((await api[1]('DELETE', `/exchanges/${ex.id}`)).status, 403);
  assert.equal((await api[1]('GET', `/exchanges/${ex.id}`)).body.code, undefined);
  assert.ok((await api[0]('GET', `/exchanges/${ex.id}`)).body.code);
});
await test('draw is gated: must close first, must be ready, cannot repeat', async () => {
  const { api, ex } = await setup(4);
  assert.equal((await api[0]('POST', `/exchanges/${ex.id}/generate`)).status, 409);
  assert.equal((await api[0]('POST', `/exchanges/${ex.id}/close`)).status, 200);
  const res = await api[0]('POST', `/exchanges/${ex.id}/generate`);
  assert.equal(res.status, 200);
  assert.deepEqual(Object.keys(res.body).sort(), ['ok', 'participantCount']); // no assignment data
  assert.equal((await api[0]('POST', `/exchanges/${ex.id}/generate`)).status, 409);
  assert.equal((await api[1]('POST', `/exchanges/${ex.id}/join`, { code: ex.code })).status, 409);
});
await test('each user sees only their own recipient; nothing is revealed without reveal=true', async () => {
  const { api, users, ex } = await setup(5);
  await api[0]('POST', `/exchanges/${ex.id}/close`); await api[0]('POST', `/exchanges/${ex.id}/generate`);
  const names = new Set();
  for (let i = 0; i < users.length; i++) {
    const meta = await api[i]('GET', `/exchanges/${ex.id}/my-assignment`);
    assert.equal(meta.body.recipientName, undefined); assert.equal(meta.body.wishlist, undefined);
    users.forEach((u) => assert.ok(!meta.raw.includes(u.name) && !meta.raw.includes(u.id)));
    const full = await api[i]('GET', `/exchanges/${ex.id}/my-assignment`, null, { reveal: 'true' });
    assert.notEqual(full.body.recipientName, users[i].name);
    assert.equal(full.body.wishlist[0].name, `Gift for ${full.body.recipientName}`); // recipient's wishlist only
    names.add(full.body.recipientName);
  }
  assert.equal(names.size, users.length); // everyone receives exactly one gift
  for (const a of api) { // no endpoint leaks the full map
    const detail = await a('GET', `/exchanges/${ex.id}`); const parts = await a('GET', `/exchanges/${ex.id}/participants`);
    for (const r of [detail, parts]) assert.ok(!/recipientId|giverId|ASSIGN/.test(r.raw));
  }
});
await test('restrictions (mutual) are respected across many draws', async () => {
  for (let i = 0; i < 12; i++) {
    const { api, users, ex } = await setup(5, { u0: ['u1'], u3: ['u4'] });
    await api[0]('POST', `/exchanges/${ex.id}/close`); await api[0]('POST', `/exchanges/${ex.id}/generate`);
    const r = async (k) => (await api[k]('GET', `/exchanges/${ex.id}/my-assignment`, null, { reveal: 'true' })).body.recipientName;
    assert.notEqual(await r(0), 'User1'); assert.notEqual(await r(1), 'User0');
    assert.notEqual(await r(3), 'User4'); assert.notEqual(await r(4), 'User3');
  }
});
await test('impossible restrictions fail with a clear error and no partial draw', async () => {
  const { api, ex } = await setup(3, { u0: ['u1', 'u2'] });
  await api[0]('POST', `/exchanges/${ex.id}/close`);
  const res = await api[0]('POST', `/exchanges/${ex.id}/generate`);
  assert.equal(res.status, 422); assert.match(res.body.message, /User0/);
  assert.equal((await api[0]('GET', `/exchanges/${ex.id}`)).body.status, 'closed');
  assert.equal((await api[1]('GET', `/exchanges/${ex.id}/my-assignment`)).body.ready, false);
});
await test('wishlist items are private to their owner and validated', async () => {
  const { api, ex } = await setup(3);
  const mine = (await api[0]('GET', `/exchanges/${ex.id}/wishlist`)).body.items[0];
  assert.equal((await api[1]('PUT', `/wishlists/${mine.id}`, { name: 'x', category: 'Books', priority: 'Low' }, { exchangeId: ex.id })).status, 404);
  assert.equal((await api[1]('DELETE', `/wishlists/${mine.id}`, null, { exchangeId: ex.id })).status, 404);
  assert.equal((await api[1]('GET', `/exchanges/${ex.id}/wishlist`)).body.items.every((i) => i.id !== mine.id), true);
  assert.equal((await api[0]('POST', `/exchanges/${ex.id}/wishlist`, { name: '', category: 'Nope', priority: 'High', url: 'javascript:alert(1)' })).status, 422);
  assert.equal((await api[0]('PUT', `/wishlists/${mine.id}`, { name: 'Renamed', category: 'Tech', priority: 'Low', price: '' }, { exchangeId: ex.id })).status, 200);
  assert.equal((await api[0]('DELETE', `/wishlists/${mine.id}`, null, { exchangeId: ex.id })).status, 200);
  assert.equal((await api[0]('GET', `/exchanges/${ex.id}/wishlist`)).body.done, false);
});
await test('restrictions: no self-restriction, members only, private', async () => {
  const { api, ex } = await setup(3);
  assert.equal((await api[0]('POST', `/exchanges/${ex.id}/restrictions`, { blocked: ['u0'] })).status, 422);
  assert.equal((await api[0]('POST', `/exchanges/${ex.id}/restrictions`, { blocked: ['ghost'] })).status, 422);
  await api[0]('POST', `/exchanges/${ex.id}/restrictions`, { blocked: ['u1'] });
  assert.deepEqual((await api[1]('GET', `/exchanges/${ex.id}/restrictions`)).body.blocked, []);
});
await test('gift tracking is personal and opens after the draw', async () => {
  const { api, ex } = await setup(3);
  assert.equal((await api[0]('PUT', `/exchanges/${ex.id}/gift-status`, { status: 'Purchased' })).status, 409);
  await api[0]('POST', `/exchanges/${ex.id}/close`); await api[0]('POST', `/exchanges/${ex.id}/generate`);
  assert.equal((await api[0]('PUT', `/exchanges/${ex.id}/gift-status`, { status: 'Bogus' })).status, 400);
  await api[0]('PUT', `/exchanges/${ex.id}/gift-status`, { status: 'Wrapped' });
  assert.equal((await api[0]('GET', `/exchanges/${ex.id}/gift-status`)).body.status, 'Wrapped');
  assert.equal((await api[1]('GET', `/exchanges/${ex.id}/gift-status`)).body.status, 'Not Started');
});
await test('participants: leave before draw, no removal after, organizer cannot leave', async () => {
  const { api, ex } = await setup(4);
  assert.equal((await api[1]('DELETE', `/exchanges/${ex.id}/participants/u2`)).status, 403);
  assert.equal((await api[1]('DELETE', `/exchanges/${ex.id}/participants/u1`)).status, 200);
  assert.equal((await api[0]('DELETE', `/exchanges/${ex.id}/participants/u0`)).status, 409);
  assert.equal((await api[0]('GET', `/exchanges/${ex.id}/participants`)).body.length, 3);
  await api[0]('POST', `/exchanges/${ex.id}/close`); await api[0]('POST', `/exchanges/${ex.id}/generate`);
  assert.equal((await api[2]('DELETE', `/exchanges/${ex.id}/participants/u2`)).status, 409);
});
await test('message wall: moderation, anonymity, reporting, rate limit, members only', async () => {
  const { api, ex } = await setup(3);
  const w = `/exchanges/${ex.id}/wall`;
  assert.equal((await api[0]('POST', w, { text: 'visit www.spam.com now' })).status, 422);
  assert.equal((await api[0]('POST', w, { text: 'call me 9876543210 please' })).status, 422);
  assert.equal((await api[0]('POST', w, { text: 'hi' })).status, 422);
  const post = await api[0]('POST', w, { text: 'Wishing everyone a warm Christmas!', anonymous: true });
  assert.equal(post.status, 201);
  const seen = (await api[1]('GET', w)).body;
  assert.equal(seen[0].author, 'A fellow elf'); assert.ok(!JSON.stringify(seen).includes('User0'));
  assert.equal((await api[1]('POST', `${w}/${post.body.id}/report`)).status, 200);
  assert.equal((await api[1]('POST', `${w}/${post.body.id}/report`)).status, 409);
  assert.equal((await api[2]('POST', `${w}/${post.body.id}/report`)).status, 200);
  assert.equal((await api[1]('GET', w)).body.length, 0); // hidden after 2 reports
  for (let i = 0; i < 5; i++) await api[1]('POST', w, { text: `Kind wish number ${i}` });
  assert.equal((await api[1]('POST', w, { text: 'One wish too many' })).status, 429);
});
await test('kindness ornaments persist per user and limit one per act per day', async () => {
  const { as } = world(); const a = as('k1', 'Kay');
  assert.equal((await a('POST', '/kindness', { actId: 'call-a-friend' })).status, 201);
  assert.equal((await a('POST', '/kindness', { actId: 'call-a-friend' })).status, 409);
  assert.equal((await a('POST', '/kindness', { actId: '../bad' })).status, 400);
  assert.equal((await a('GET', '/kindness')).body.length, 1);
  assert.equal((await as('k2', 'Other')('GET', '/kindness')).body.length, 0);
});
await test('dashboard lists only my exchanges; activity is real and delete cleans up', async () => {
  const { api, as, ex } = await setup(3);
  assert.equal((await as('zz', 'Z')('GET', '/exchanges')).body.length, 0);
  const list = (await api[1]('GET', '/exchanges')).body;
  assert.equal(list.length, 1); assert.equal(list[0].role, 'Participant'); assert.equal(list[0].readyCount, 3);
  assert.ok((await api[0]('GET', '/activity')).body.length >= 3);
  assert.equal((await api[0]('DELETE', `/exchanges/${ex.id}`)).status, 200);
  assert.equal((await api[1]('GET', '/exchanges')).body.length, 0);
  assert.equal((await as('zz', 'Z')('GET', `/invites/${ex.code}`)).status, 404);
});
console.log(`\n${passed} backend tests passed`);
