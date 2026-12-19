const env = import.meta.env;
export const config = {
  apiBaseUrl: (env.VITE_API_BASE_URL || '').replace(/\/$/, ''),
  region: env.VITE_AWS_REGION || '',
  poolId: env.VITE_COGNITO_USER_POOL_ID || '',
  clientId: env.VITE_COGNITO_CLIENT_ID || '',
};
const missing = [['VITE_API_BASE_URL', config.apiBaseUrl], ['VITE_AWS_REGION', config.region], ['VITE_COGNITO_USER_POOL_ID', config.poolId], ['VITE_COGNITO_CLIENT_ID', config.clientId]].filter(([, v]) => !v).map(([k]) => k);
/** 'demo' only when explicitly requested. Otherwise the AWS backend is required, and its absence is shown, never faked. */
export const mode = env.VITE_DEMO_MODE === 'true' ? 'demo' : missing.length ? 'unconfigured' : 'api';
export const missingEnv = missing;
export const isDemo = mode === 'demo';
