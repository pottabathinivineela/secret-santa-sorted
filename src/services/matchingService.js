import { request } from './transport.js';

/** Organizer-only. The backend generates and stores assignments; the response contains none. */
export const runDraw = (exchangeId) => request('POST', `/exchanges/${encodeURIComponent(exchangeId)}/generate`);
