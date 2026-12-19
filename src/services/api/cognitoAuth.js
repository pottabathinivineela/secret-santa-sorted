/** Real authentication with Amazon Cognito (SRP, no passwords sent to our API). */
import { AuthenticationDetails, CognitoUser, CognitoUserAttribute, CognitoUserPool } from 'amazon-cognito-identity-js';
import { config } from '../config.js';
import { validateLogin, validateRegister } from '../../utils/validators.js';

let pool;
const getPool = () => (pool ||= new CognitoUserPool({ UserPoolId: config.poolId, ClientId: config.clientId }));
const wrap = (fn) => new Promise((res, rej) => fn((err, data) => (err ? rej(err) : res(data))));
const userFor = (email) => new CognitoUser({ Username: email.trim().toLowerCase(), Pool: getPool() });
const toUser = (session) => { const p = session.getIdToken().decodePayload(); return { id: p.sub, name: p.name || (p.email || 'Friend').split('@')[0], email: p.email }; };

function friendly(e) {
  const f = (fields, message) => Object.assign(new Error(message), { fields });
  switch (e.code || e.name) {
    case 'UsernameExistsException': return f({ email: 'This email is already registered.' }, 'An account with this email already exists. Try signing in.');
    case 'InvalidPasswordException': return f({ password: e.message }, 'That password does not meet the requirements.');
    case 'NotAuthorizedException': return new Error('Email or password is incorrect.');
    case 'UserNotFoundException': return new Error('Email or password is incorrect.');
    case 'UserNotConfirmedException': return Object.assign(new Error('Please confirm your email first. Enter the code we emailed you.'), { needsConfirmation: true });
    case 'CodeMismatchException': return f({ code: 'That code is not right.' }, 'That code is not right. Check the email and try again.');
    case 'ExpiredCodeException': return f({ code: 'That code has expired.' }, 'That code has expired. Request a new one.');
    case 'LimitExceededException': case 'TooManyRequestsException': return new Error('Too many attempts. Please wait a moment and try again.');
    default: return new Error(e.message || 'Authentication failed. Please try again.');
  }
}

export async function getSession() {
  try {
    const u = getPool().getCurrentUser();
    if (!u) return null;
    const s = await wrap((cb) => u.getSession(cb));
    return s.isValid() ? toUser(s) : null;
  } catch { return null; }
}
export async function getIdToken() {
  try {
    const u = getPool().getCurrentUser();
    if (!u) return null;
    const s = await wrap((cb) => u.getSession(cb)); // refreshes automatically when expired
    return s.isValid() ? s.getIdToken().getJwtToken() : null;
  } catch { return null; }
}
export async function register(form) {
  const errors = validateRegister(form);
  if (Object.keys(errors).length) throw Object.assign(new Error('Please fix the highlighted fields.'), { fields: errors });
  const attrs = [new CognitoUserAttribute({ Name: 'email', Value: form.email.trim().toLowerCase() }), new CognitoUserAttribute({ Name: 'name', Value: form.name.trim() })];
  try { await wrap((cb) => getPool().signUp(form.email.trim().toLowerCase(), form.password, attrs, [], cb)); }
  catch (e) { throw friendly(e); }
  return { needsConfirmation: true, email: form.email.trim().toLowerCase() };
}
export async function confirmRegistration(email, code) {
  try { await wrap((cb) => userFor(email).confirmRegistration(code.trim(), true, cb)); } catch (e) { throw friendly(e); }
}
export async function resendCode(email) {
  try { await wrap((cb) => userFor(email).resendConfirmationCode(cb)); } catch (e) { throw friendly(e); }
}
export async function login(form) {
  const errors = validateLogin(form);
  if (Object.keys(errors).length) throw Object.assign(new Error('Please fix the highlighted fields.'), { fields: errors });
  const details = new AuthenticationDetails({ Username: form.email.trim().toLowerCase(), Password: form.password });
  try {
    const session = await new Promise((res, rej) => userFor(form.email).authenticateUser(details, { onSuccess: res, onFailure: rej, newPasswordRequired: () => rej(new Error('A password change is required for this account.')) }));
    return toUser(session);
  } catch (e) { throw friendly(e); }
}
export async function logout() { getPool().getCurrentUser()?.signOut(); }
