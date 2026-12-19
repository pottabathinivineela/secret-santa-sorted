import { request } from './transport.js';

const enc = encodeURIComponent;
export const listOrnaments = () => request('GET', '/kindness');
export const addOrnament = (actId) => request('POST', '/kindness', { actId });
export const listWall = (exchangeId) => request('GET', `/exchanges/${enc(exchangeId)}/wall`);
export const postWall = (exchangeId, { text, anonymous }) => request('POST', `/exchanges/${enc(exchangeId)}/wall`, { text, anonymous });
export const reportPost = (exchangeId, postId) => request('POST', `/exchanges/${enc(exchangeId)}/wall/${enc(postId)}/report`);
export const deletePost = (exchangeId, postId) => request('DELETE', `/exchanges/${enc(exchangeId)}/wall/${enc(postId)}`);
