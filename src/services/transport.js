/** One function every service uses: request(method, path, body?, query?). Real mode -> API Gateway. Demo mode -> in-browser copy of the same Lambda code. */
import { config, mode } from './config.js';
import { getIdToken } from './authService.js';

const fail = (status, data) => Object.assign(new Error(data?.message || 'Something went wrong. Please try again.'), { status, fields: data?.fields });

async function apiRequest(method, path, body, query) {
  const token = await getIdToken();
  if (!token) throw fail(401, { message: 'Your session has expired. Please sign in again.' });
  const qs = query ? `?${new URLSearchParams(query)}` : '';
  let res;
  try {
    res = await fetch(`${config.apiBaseUrl}${path}${qs}`, { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: body ? JSON.stringify(body) : undefined });
  } catch { throw fail(0, { message: 'Could not reach the server. Check your connection and try again.' }); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw fail(res.status, data);
  return data;
}

let demoHandler;
async function demoRequest(method, path, body, query) {
  demoHandler ||= (await import('./demo/transport.js')).demoRequest;
  return demoHandler(method, path, body, query);
}

export const request = (...args) => {
  if (mode === 'unconfigured') throw Object.assign(new Error('The backend is not configured yet.'), { status: 0 });
  return (mode === 'demo' ? demoRequest : apiRequest)(...args);
};
export { fail };
