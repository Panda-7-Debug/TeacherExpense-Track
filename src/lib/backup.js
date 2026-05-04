import { TStorage } from './storage.js';
import { shareOrDownload } from './csv.js';

const BACKUP_VERSION = 1;

export async function exportBackup({ expenses, custom, appearance }) {
  const payload = {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    expenses,
    customCategories: custom,
    appearance,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const stamp = new Date().toISOString().slice(0, 10);
  shareOrDownload(blob, `teacher-expenses-backup-${stamp}.json`, 'application/json');
}

export async function readBackupFile(file) {
  const text = await file.text();
  let data;
  try { data = JSON.parse(text); }
  catch (e) { throw new Error('That file isn\'t a valid backup (not JSON).'); }
  if (!data || typeof data !== 'object') throw new Error('Backup file is empty or malformed.');
  if (!Array.isArray(data.expenses)) throw new Error('Backup file is missing the expenses list.');
  if (data.version && data.version > BACKUP_VERSION) {
    throw new Error('Backup is from a newer version of the app. Update first, then restore.');
  }
  for (const e of data.expenses) {
    if (!e || typeof e !== 'object' || !e.date || typeof e.amount !== 'number') {
      throw new Error('Backup contains malformed expense entries.');
    }
  }
  return {
    expenses: data.expenses,
    customCategories: Array.isArray(data.customCategories) ? data.customCategories : [],
    appearance: data.appearance || null,
  };
}

export async function applyRestore(parsed) {
  const existing = await TStorage.list('expenses:');
  for (const k of existing) await TStorage.delete(k);
  for (const e of parsed.expenses) {
    await TStorage.set('expenses:' + e.id, e);
  }
  await TStorage.set('categories', { custom: parsed.customCategories });
  if (parsed.appearance) await TStorage.set('appearance', parsed.appearance);
}
