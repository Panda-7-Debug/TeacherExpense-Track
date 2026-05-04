import React, { useState, useEffect, useMemo } from 'react';
import { Icon, ConfirmDialog, Toast } from './components/primitives.jsx';
import { ExpensesView } from './components/ExpensesView.jsx';
import { SummaryView } from './components/SummaryView.jsx';
import { EntrySheet } from './components/EntrySheet.jsx';
import { SettingsSheet } from './components/SettingsSheet.jsx';
import { TStorage } from './lib/storage.js';
import { PRESET_CATEGORIES } from './lib/categories.js';
import { fmtMoney } from './lib/format.js';
import { downloadCSV } from './lib/csv.js';
import { exportBackup, readBackupFile, applyRestore } from './lib/backup.js';
import { seedExpenses } from './lib/seed.js';

const ACCENT_PRESETS = [
  { id: 'sunset',    name: 'Sunset',    accent: '#FF7A00', accent2: '#FF3F8E' },
  { id: 'ocean',     name: 'Ocean',     accent: '#2A8DFF', accent2: '#5AC8FA' },
  { id: 'forest',    name: 'Forest',    accent: '#34C759', accent2: '#7BD389' },
  { id: 'lilac',     name: 'Lilac',     accent: '#AF52DE', accent2: '#E63DC2' },
  { id: 'crimson',   name: 'Crimson',   accent: '#E63946', accent2: '#FF7A6B' },
  { id: 'graphite',  name: 'Graphite',  accent: '#3a3a3a', accent2: '#6e6e6e' },
];
const BG_PRESETS = [
  { id: 'warm',     name: 'Warm Sunset' },
  { id: 'cool',     name: 'Cool Dawn' },
  { id: 'mint',     name: 'Mint Garden' },
  { id: 'lavender', name: 'Lavender' },
  { id: 'neutral',  name: 'Paper' },
];

function TabBar({ tab, setTab, onAdd, accent, accent2 }) {
  const item = (key, label, icon) => (
    <button onClick={() => setTab(key)} className="tap"
      type="button"
      style={{
        flex: 1, display:'flex', flexDirection:'column', alignItems:'center', gap: 1,
        background:'transparent', border:'none',
        color: tab===key ? accent : 'var(--text-2)',
        padding: '6px 0',
      }}>
      <Icon name={icon} size={20} color={tab===key ? accent : 'currentColor'} strokeWidth={tab===key ? 2.4 : 2} />
      <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: 0.1 }}>{label}</span>
    </button>
  );
  return (
    <div style={{
      position:'absolute', left: 14, right: 14,
      bottom: 'max(2px, calc(var(--safe-bottom) - 28px))',
      zIndex: 30,
      display:'flex', alignItems:'center', gap: 10,
    }}>
      <div className="glass-floating" style={{
        flex: 1, height: 52, borderRadius: 24,
        display:'flex', alignItems:'center', padding: '0 4px',
      }}>
        {item('summary', 'Summary', 'PieChart')}
        {item('expenses', 'Expenses', 'List')}
      </div>
      <button onClick={onAdd} className="tap" aria-label="Add expense"
        type="button"
        style={{
          width: 52, height: 52, borderRadius: 26, border: 'none',
          background: `linear-gradient(160deg, ${accent} 0%, ${accent} 50%, ${accent2} 100%)`,
          color: '#fff', display:'flex', alignItems:'center', justifyContent:'center',
          boxShadow:
            'inset 1px 1.5px 0.6px rgba(255,255,255,0.55), '+
            'inset -1px -1px 0.6px rgba(0,0,0,0.12), '+
            `0 6px 18px ${accent}66, `+
            '0 2px 4px rgba(0,0,0,0.12)',
        }}>
        <Icon name="Plus" size={24} color="#fff" strokeWidth={2.6} />
      </button>
    </div>
  );
}

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [custom, setCustom] = useState([]);
  const [tab, setTab] = useState('summary');
  const [entryOpen, setEntryOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmDel, setConfirmDel] = useState(null);
  const [confirmRestore, setConfirmRestore] = useState(null);
  const [toast, setToast] = useState('');
  const [loaded, setLoaded] = useState(false);

  const [appearance, setAppearance] = useState('auto');
  const [systemDark, setSystemDark] = useState(false);
  const [bgPreset, setBgPreset] = useState('warm');
  const [accentId, setAccentId] = useState('sunset');

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => setSystemDark(mq.matches);
    apply();
    mq.addEventListener ? mq.addEventListener('change', apply) : mq.addListener(apply);
    return () => { mq.removeEventListener ? mq.removeEventListener('change', apply) : mq.removeListener(apply); };
  }, []);

  const dark = appearance === 'dark' || (appearance === 'auto' && systemDark);
  const accentDef = ACCENT_PRESETS.find(a => a.id === accentId) || ACCENT_PRESETS[0];

  window.__activeAccent = accentDef.accent;

  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute('data-theme', dark ? 'dark' : 'light');
    html.setAttribute('data-bg', bgPreset);
    html.style.setProperty('--accent', accentDef.accent);
    html.style.setProperty('--accent-2', accentDef.accent2);

    // iOS PWA paints the home-indicator zone using <meta theme-color>.
    // Match it to the bottom of the active gradient so it blends in.
    const BG_BOTTOM_COLORS = {
      'warm-light':     '#e7d8ff',
      'warm-dark':      '#0f0a1a',
      'cool-light':     '#d6f1ee',
      'cool-dark':      '#0a1228',
      'mint-light':     '#dceeff',
      'mint-dark':      '#0a141f',
      'lavender-light': '#dce6ff',
      'lavender-dark':  '#0e0a22',
      'neutral-light':  '#efeae3',
      'neutral-dark':   '#121214',
    };
    const key = `${bgPreset}-${dark ? 'dark' : 'light'}`;
    const themeColor = BG_BOTTOM_COLORS[key] || '#000';
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'theme-color');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', themeColor);
  }, [dark, bgPreset, accentDef.accent, accentDef.accent2]);

  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => setToast(''), 2200);
  };

  useEffect(() => {
    (async () => {
      try {
        const keys = await TStorage.list('expenses:');
        if (!keys || keys.length === 0) {
          const seedKey = await TStorage.get('seeded');
          if (!seedKey && import.meta.env.DEV) {
            const seed = seedExpenses();
            for (const e of seed) await TStorage.set('expenses:' + e.id, e);
            await TStorage.set('seeded', true);
            setExpenses(seed);
          }
        } else {
          const list = [];
          for (const k of keys) {
            const v = await TStorage.get(k);
            if (v) list.push(v);
          }
          setExpenses(list);
        }
        const cats = await TStorage.get('categories');
        setCustom((cats && cats.custom) || []);
        const prefs = await TStorage.get('appearance');
        if (prefs) {
          if (prefs.mode) setAppearance(prefs.mode);
          if (prefs.bg) setBgPreset(prefs.bg);
          if (prefs.accent) setAccentId(prefs.accent);
        }
      } catch (e) { console.warn('load failed', e); }
      setLoaded(true);
    })();
  }, []);

  const persistAppearance = async (next) => {
    try { await TStorage.set('appearance', next); } catch {}
  };

  const allCategories = useMemo(() => [...PRESET_CATEGORIES, ...custom], [custom]);

  const saveExpense = async (e) => {
    try { await TStorage.set('expenses:' + e.id, e); }
    catch { showToast('Saved locally only — storage error'); }
    setExpenses(prev => {
      const i = prev.findIndex(x => x.id === e.id);
      if (i === -1) return [e, ...prev];
      const cp = [...prev]; cp[i] = e; return cp;
    });
    setEntryOpen(false); setEditing(null);
    showToast(editing ? 'Expense updated' : 'Expense added');
  };

  const deleteExpense = async (e) => {
    try { await TStorage.delete('expenses:' + e.id); } catch {}
    setExpenses(prev => prev.filter(x => x.id !== e.id));
    setConfirmDel(null);
    showToast('Deleted');
  };

  const addCustomCategory = async (name) => {
    if (allCategories.some(c => c.toLowerCase() === name.toLowerCase())) return;
    const next = [...custom, name];
    setCustom(next);
    try { await TStorage.set('categories', { custom: next }); } catch {}
  };
  const deleteCustomCategory = async (name) => {
    const next = custom.filter(c => c !== name);
    setCustom(next);
    try { await TStorage.set('categories', { custom: next }); } catch {}
  };

  const handleBackup = async () => {
    try {
      await exportBackup({
        expenses,
        custom,
        appearance: { mode: appearance, bg: bgPreset, accent: accentId },
      });
      showToast('Backup ready — save it to Files');
    } catch (err) {
      showToast('Backup failed');
      console.warn(err);
    }
  };

  const handleRestoreFile = async (file) => {
    try {
      const parsed = await readBackupFile(file);
      setConfirmRestore(parsed);
    } catch (err) {
      showToast(err.message || 'Could not read backup');
    }
  };

  const applyConfirmedRestore = async () => {
    const parsed = confirmRestore;
    setConfirmRestore(null);
    try {
      await applyRestore(parsed);
      setExpenses(parsed.expenses);
      setCustom(parsed.customCategories);
      if (parsed.appearance) {
        if (parsed.appearance.mode) setAppearance(parsed.appearance.mode);
        if (parsed.appearance.bg) setBgPreset(parsed.appearance.bg);
        if (parsed.appearance.accent) setAccentId(parsed.appearance.accent);
      }
      showToast(`Restored ${parsed.expenses.length} expenses`);
    } catch (err) {
      showToast('Restore failed');
      console.warn(err);
    }
  };

  return (
    <div className="app-root"
      style={{
        '--accent': accentDef.accent,
        '--accent-2': accentDef.accent2,
      }}>
      <div style={{
        position:'fixed', inset:0,
        backgroundImage: dark
          ? 'radial-gradient(rgba(255,255,255,0.10) 1px, transparent 1px)'
          : 'radial-gradient(rgba(255,255,255,0.35) 1px, transparent 1px)',
        backgroundSize: '6px 6px', opacity: 0.5, mixBlendMode: 'overlay', pointerEvents: 'none',
      }} />

      <div style={{ position:'relative', width:'100%', height:'100%' }}>
        {!loaded ? (
          <div style={{ height:'100%', display:'flex', alignItems:'center', justifyContent:'center',
            color:'var(--text-3)' }}>Loading…</div>
        ) : tab === 'expenses' ? (
          <ExpensesView
            expenses={expenses}
            allCategories={allCategories}
            accent={accentDef.accent}
            dark={dark}
            onAdd={() => { setEditing(null); setEntryOpen(true); }}
            onOpen={(e) => { setEditing(e); setEntryOpen(true); }}
            onDelete={(e) => setConfirmDel(e)}
            onOpenSettings={() => setSettingsOpen(true)} />
        ) : (
          <SummaryView
            expenses={expenses}
            accent={accentDef.accent}
            accent2={accentDef.accent2}
            dark={dark}
            onOpenSettings={() => setSettingsOpen(true)}
            onExport={(year) => {
              downloadCSV(year, expenses);
              showToast(`Exported teacher-expenses-${year}.csv`);
            }} />
        )}

        <TabBar tab={tab} setTab={setTab} accent={accentDef.accent} accent2={accentDef.accent2}
          onAdd={() => { setEditing(null); setEntryOpen(true); }} />
        <Toast msg={toast} dark={dark} />

        <EntrySheet
          open={entryOpen}
          initial={editing}
          allCategories={allCategories}
          accent={accentDef.accent}
          dark={dark}
          onSave={saveExpense}
          onAddCategory={addCustomCategory}
          onDismiss={() => { setEntryOpen(false); setEditing(null); }} />

        <SettingsSheet
          open={settingsOpen}
          presets={PRESET_CATEGORIES}
          custom={custom}
          accent={accentDef.accent}
          dark={dark}
          appearance={appearance}
          bgPreset={bgPreset}
          accentId={accentId}
          accentPresets={ACCENT_PRESETS}
          bgPresets={BG_PRESETS}
          expenseCount={expenses.length}
          onChangeAppearance={(v) => { setAppearance(v); persistAppearance({ mode: v, bg: bgPreset, accent: accentId }); }}
          onChangeBg={(v) => { setBgPreset(v); persistAppearance({ mode: appearance, bg: v, accent: accentId }); }}
          onChangeAccent={(v) => { setAccentId(v); persistAppearance({ mode: appearance, bg: bgPreset, accent: v }); }}
          onAdd={addCustomCategory}
          onDelete={deleteCustomCategory}
          onBackup={handleBackup}
          onRestore={handleRestoreFile}
          onDismiss={() => setSettingsOpen(false)} />

        <ConfirmDialog
          open={!!confirmDel}
          dark={dark}
          title="Delete expense?"
          message={confirmDel ? `${confirmDel.vendor || 'This expense'} · ${fmtMoney(confirmDel.amount)}` : ''}
          confirmLabel="Delete"
          onConfirm={() => deleteExpense(confirmDel)}
          onCancel={() => setConfirmDel(null)} />

        <ConfirmDialog
          open={!!confirmRestore}
          dark={dark}
          title="Restore from backup?"
          message={confirmRestore
            ? `This will replace your current data with ${confirmRestore.expenses.length} ${confirmRestore.expenses.length === 1 ? 'expense' : 'expenses'} from the backup.`
            : ''}
          confirmLabel="Restore"
          onConfirm={applyConfirmedRestore}
          onCancel={() => setConfirmRestore(null)} />
      </div>
    </div>
  );
}
