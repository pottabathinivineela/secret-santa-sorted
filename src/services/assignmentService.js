import { request } from './transport.js';
export { GIFT_STEPS, getSampleSuggestions } from './constants.js';

const enc = encodeURIComponent;
/** Without { reveal: true } the response contains NO recipient information. */
export const getMyAssignment = (exchangeId, { reveal = false } = {}) => request('GET', `/exchanges/${enc(exchangeId)}/my-assignment`, null, reveal ? { reveal: 'true' } : undefined);
export const getMyGiftStatus = (exchangeId) => request('GET', `/exchanges/${enc(exchangeId)}/gift-status`);
export const setMyGiftStatus = (exchangeId, status) => request('PUT', `/exchanges/${enc(exchangeId)}/gift-status`, { status });
