/** DEMO ONLY: the same get/put/del/query interface as the DynamoDB store, persisted to LocalStorage. */
const KEY = 'sss_demo_store_v2';
export function localStore() {
  let items = {};
  try { items = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { items = {}; }
  const k = (pk, sk) => `${pk}\u0000${sk}`;
  const save = () => localStorage.setItem(KEY, JSON.stringify(items));
  return {
    async get(pk, sk) { return items[k(pk, sk)] ? structuredClone(items[k(pk, sk)]) : null; },
    async put(item, { ifNotExists = false } = {}) {
      if (ifNotExists && items[k(item.PK, item.SK)]) throw Object.assign(new Error('exists'), { code: 'EXISTS' });
      items[k(item.PK, item.SK)] = structuredClone(item); save();
    },
    async del(pk, sk) { delete items[k(pk, sk)]; save(); },
    async query(pk, prefix = '') {
      return Object.values(items).filter((i) => i.PK === pk && i.SK.startsWith(prefix)).sort((a, b) => (a.SK < b.SK ? -1 : 1)).map((i) => structuredClone(i));
    },
  };
}
