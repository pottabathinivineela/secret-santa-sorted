import { request } from './transport.js';
export { CATEGORIES, PRIORITIES } from './constants.js';

const enc = encodeURIComponent;
export const getMyWishlist = (exchangeId) => request('GET', `/exchanges/${enc(exchangeId)}/wishlist`);
export const saveItem = (exchangeId, form) => (form.id
  ? request('PUT', `/wishlists/${enc(form.id)}`, form, { exchangeId })
  : request('POST', `/exchanges/${enc(exchangeId)}/wishlist`, form));
export const deleteItem = (exchangeId, itemId) => request('DELETE', `/wishlists/${enc(itemId)}`, null, { exchangeId });
export const setWishlistComplete = (exchangeId, done) => request('PUT', `/exchanges/${enc(exchangeId)}/wishlist/complete`, { done });
