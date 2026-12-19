import { request } from './transport.js';
import { isDemo } from './config.js';

const enc = encodeURIComponent;
export const listMyExchanges = () => request('GET', '/exchanges');
export const getExchange = (id) => request('GET', `/exchanges/${enc(id)}`);
export const createExchange = (form) => request('POST', '/exchanges', form);
export const updateExchange = (id, patch) => request('PUT', `/exchanges/${enc(id)}`, patch);
export const deleteExchange = (id) => request('DELETE', `/exchanges/${enc(id)}`);
export const closeRegistration = (id) => request('POST', `/exchanges/${enc(id)}/close`);
export const previewByCode = (code) => {
  if (!code || !code.trim()) throw new Error('Enter an invitation code.');
  return request('GET', `/invites/${enc(code.trim().toUpperCase())}`);
};
export async function joinByCode(code) {
  const p = await previewByCode(code); // the backend validates the code both here and again on join
  if (p.alreadyJoined) throw new Error('You are already part of this exchange.');
  await request('POST', `/exchanges/${enc(p.id)}/join`, { code: code.trim().toUpperCase() });
  return { id: p.id };
}
export const removeParticipant = (id, participantId) => request('DELETE', `/exchanges/${enc(id)}/participants/${enc(participantId)}`);
export const getMyRestrictions = async (id) => (await request('GET', `/exchanges/${enc(id)}/restrictions`)).blocked;
export const saveMyRestrictions = (id, blocked) => request('POST', `/exchanges/${enc(id)}/restrictions`, { blocked });
export const listActivity = () => request('GET', '/activity');
export async function demoAddParticipants(id, n = 3) {
  if (!isDemo) throw new Error('Only available in demo mode.');
  return (await import('./demo/transport.js')).addSimulatedParticipants(id, n);
}
