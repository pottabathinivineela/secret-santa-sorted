import { HttpError, response } from './lib/http.js';
import { matchRoute } from './router.js';

/** Builds a Lambda handler for API Gateway HTTP API (payload v2). Identity comes ONLY from the Cognito JWT claims. */
export function createApp(store, deps = {}) {
  const now = deps.now || (() => new Date());
  const rng = deps.rng || Math.random;
  return async function handler(event) {
    try {
      const method = event.requestContext?.http?.method;
      const claims = event.requestContext?.authorizer?.jwt?.claims;
      if (!claims?.sub) throw new HttpError(401, 'Please sign in to continue.');
      const user = { id: claims.sub, name: claims.name || (claims.email || 'Participant').split('@')[0], email: claims.email };
      const route = matchRoute(method, event.rawPath || '');
      if (!route) throw new HttpError(404, 'Route not found.');
      let body = {};
      if (event.body) {
        try { body = JSON.parse(event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString() : event.body); }
        catch { throw new HttpError(400, 'Request body must be valid JSON.'); }
        if (body === null || typeof body !== 'object') throw new HttpError(400, 'Request body must be a JSON object.');
      }
      const result = await route.handler({ store, user, params: route.params, query: event.queryStringParameters || {}, body, now, rng });
      return response(result.status, result.body);
    } catch (e) {
      if (e instanceof HttpError) return response(e.status, { message: e.message, fields: e.fields });
      console.error('Unhandled error:', e.message); // never log request bodies or assignments
      return response(500, { message: 'Something went wrong on our side. Please try again.' });
    }
  };
}
