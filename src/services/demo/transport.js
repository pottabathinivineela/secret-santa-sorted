/** DEMO ONLY: runs the exact Lambda route code in the browser, with identity taken from the demo session. */
import { createApp } from '../../../backend/src/app.js';
import { localStore } from './localStore.js';
import { getSession } from './auth.js';
import { fail } from '../transport.js';

const store = localStore();
const handler = createApp(store);

export async function demoRequest(method, path, body, query) {
  const user = await getSession();
  if (!user) throw fail(401, { message: 'Please sign in to continue.' });
  const res = await handler({ rawPath: path, queryStringParameters: query, body: body ? JSON.stringify(body) : undefined, requestContext: { http: { method }, authorizer: { jwt: { claims: { sub: user.id, name: user.name, email: user.email } } } } });
  const data = JSON.parse(res.body);
  if (res.statusCode >= 400) throw fail(res.statusCode, data);
  return data;
}

/** DEMO ONLY helper so one person can try the draw alone. Adds clearly labelled simulated participants. */
export async function addSimulatedParticipants(exchangeId, count) {
  const ex = await store.get(`EXCHANGE#${exchangeId}`, 'META');
  if (!ex || ex.status !== 'open') throw new Error('Simulated participants can only be added while registration is open.');
  const members = await store.query(`EXCHANGE#${exchangeId}`, 'MEMBER#');
  const at = new Date().toISOString();
  for (let i = 0; i < count; i++) {
    const n = members.length + i;
    const id = `sim-${globalThis.crypto.randomUUID()}`;
    await store.put({ PK: `EXCHANGE#${exchangeId}`, SK: `MEMBER#${id}`, userId: id, name: `Simulated Elf ${n}`, role: 'Participant', wishlistDone: true, restrictionsDone: true, joinedAt: at });
    await store.put({ PK: `EXCHANGE#${exchangeId}`, SK: `WISH#${id}#w1`, id: 'w1', name: 'Sample wish (simulated)', description: 'Created by the demo helper', category: 'Other', priority: 'Medium', price: '', url: '' });
    await store.put({ PK: `USER#${id}`, SK: `EXCH#${exchangeId}`, exchangeId });
  }
}
