/**
 * DEMO MODE ONLY (VITE_DEMO_MODE=true). Accounts live in this browser. NOT secure, NOT Cognito.
 * It ships with NO preset users or exchanges: everything shown is created by you.
 */
import { validateLogin, validateRegister } from '../../utils/validators.js';

const USERS = 'sss_demo_users_v2';
const SESSION = 'sss_demo_session_v2';
export const DEMO_KEYS = ['sss_demo_users_v2', 'sss_demo_session_v2', 'sss_demo_store_v2'];
const read = () => { try { return JSON.parse(localStorage.getItem(USERS) || '[]'); } catch { return []; } };
const safe = ({ id, name, email }) => ({ id, name, email });
const wait = (ms = 100) => new Promise((r) => setTimeout(r, ms));
const uid = () => `demo-${globalThis.crypto.randomUUID()}`;

export async function getSession() { const id = localStorage.getItem(SESSION); const u = id && read().find((x) => x.id === id); return u ? safe(u) : null; }
export const getIdToken = async () => localStorage.getItem(SESSION);
export async function register(form) {
  await wait();
  const errors = validateRegister(form);
  if (Object.keys(errors).length) throw Object.assign(new Error('Please fix the highlighted fields.'), { fields: errors });
  const users = read(); const email = form.email.trim().toLowerCase();
  if (users.some((u) => u.email === email)) throw Object.assign(new Error('An account with this email already exists.'), { fields: { email: 'This email is already registered.' } });
  const u = { id: uid(), name: form.name.trim(), email, password: form.password };
  localStorage.setItem(USERS, JSON.stringify([...users, u])); localStorage.setItem(SESSION, u.id);
  return { needsConfirmation: false, user: safe(u) };
}
export const confirmRegistration = async () => {};
export const resendCode = async () => {};
export async function login(form) {
  await wait();
  const errors = validateLogin(form);
  if (Object.keys(errors).length) throw Object.assign(new Error('Please fix the highlighted fields.'), { fields: errors });
  const u = read().find((x) => x.email === form.email.trim().toLowerCase());
  if (!u || u.password !== form.password) throw new Error('Email or password is incorrect.');
  localStorage.setItem(SESSION, u.id);
  return safe(u);
}
export async function logout() { localStorage.removeItem(SESSION); }
export function resetDemoData() { DEMO_KEYS.forEach((k) => localStorage.removeItem(k)); }
