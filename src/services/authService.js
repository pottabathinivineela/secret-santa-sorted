/** Facade: real Amazon Cognito, or the clearly labelled DEMO auth. Pages only import from here. */
import { mode } from './config.js';
import * as cognito from './api/cognitoAuth.js';
import * as demo from './demo/auth.js';

const impl = mode === 'demo' ? demo : cognito;
export const getSession = (...a) => impl.getSession(...a);
export const getIdToken = (...a) => impl.getIdToken(...a);
export const register = (...a) => impl.register(...a);
export const confirmRegistration = (...a) => impl.confirmRegistration(...a);
export const resendCode = (...a) => impl.resendCode(...a);
export const login = (...a) => impl.login(...a);
export const logout = (...a) => impl.logout(...a);
