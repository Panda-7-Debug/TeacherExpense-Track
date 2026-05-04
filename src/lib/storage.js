import { get, set, del, keys, createStore } from 'idb-keyval';

const store = createStore('teacher-expenses', 'kv');

export const TStorage = {
  async get(key) {
    try { return (await get(key, store)) ?? null; }
    catch (e) { console.warn('storage.get failed', key, e); return null; }
  },
  async set(key, value) {
    try { await set(key, value, store); }
    catch (e) { console.warn('storage.set failed', key, e); throw e; }
  },
  async list(prefix) {
    try {
      const all = await keys(store);
      return all.filter(k => typeof k === 'string' && k.startsWith(prefix));
    } catch (e) { console.warn('storage.list failed', prefix, e); return []; }
  },
  async delete(key) {
    try { await del(key, store); }
    catch (e) { console.warn('storage.delete failed', key, e); }
  },
};
