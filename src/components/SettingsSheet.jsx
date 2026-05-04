import React, { useState, useEffect, useRef } from 'react';
import { Icon, Sheet, Segmented, InsetCard } from './primitives.jsx';
import { colorForCategory } from '../lib/categories.js';

export function SettingsSheet({
  open, presets, custom, accent, dark,
  appearance, bgPreset, accentId, accentPresets, bgPresets,
  onChangeAppearance, onChangeBg, onChangeAccent,
  onAdd, onDelete, onDismiss,
  onBackup, onRestore, expenseCount,
}) {
  const [name, setName] = useState('');
  const [adding, setAdding] = useState(false);
  const restoreInput = useRef();
  useEffect(() => { if (!open) { setName(''); setAdding(false); } }, [open]);

  const submit = () => {
    const v = name.trim();
    if (!v) return;
    if ([...presets, ...custom].some(c => c.toLowerCase() === v.toLowerCase())) return;
    onAdd(v); setName(''); setAdding(false);
  };

  const SectionLabel = ({ children }) => (
    <div style={{
      fontSize: 12, fontWeight: 600, color: 'var(--text-2)',
      textTransform: 'uppercase', letterSpacing: 0.4,
      padding: '20px 8px 8px',
    }}>{children}</div>
  );

  return (
    <Sheet open={open} onDismiss={onDismiss} height="92%">
      <div style={{
        display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 16px 12px',
      }}>
        <div style={{ width: 60 }} />
        <div style={{ fontSize: 17, fontWeight: 600 }}>Settings</div>
        <button onClick={onDismiss} className="tap" style={{
          border:'none', background:'transparent', color: accent,
          fontSize: 17, padding: '6px 4px', fontWeight: 600,
        }}>Done</button>
      </div>

      <div style={{ padding: '0 16px 32px' }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)',
          textTransform: 'uppercase', letterSpacing: 0.4, padding: '4px 8px 8px' }}>
          Appearance
        </div>
        <InsetCard>
          <div style={{ padding: '12px 14px' }}>
            <div style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 8 }}>Mode</div>
            <Segmented value={appearance} onChange={onChangeAppearance}
              options={[
                { value: 'auto',  label: 'Auto' },
                { value: 'light', label: 'Light' },
                { value: 'dark',  label: 'Dark' },
              ]} />
            <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 6 }}>
              {appearance === 'auto' ? "Follows your device's system setting" : `Always ${appearance}`}
            </div>
          </div>
        </InsetCard>

        <SectionLabel>Accent color</SectionLabel>
        <InsetCard>
          <div style={{ padding: '12px 14px',
            display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 10 }}>
            {accentPresets.map(p => (
              <button key={p.id} onClick={() => onChangeAccent(p.id)}
                className="tap"
                aria-label={p.name}
                style={{
                  width: 40, height: 40, borderRadius: 20, border: 'none',
                  background: `linear-gradient(160deg, ${p.accent}, ${p.accent2})`,
                  position: 'relative', cursor: 'pointer', padding: 0,
                  outline: accentId === p.id ? `2.5px solid ${p.accent}` : 'none',
                  outlineOffset: 2,
                  boxShadow:
                    'inset 1px 1.5px 0.6px rgba(255,255,255,0.5), '+
                    'inset -1px -1px 0.6px rgba(0,0,0,0.15), '+
                    `0 4px 10px ${p.accent}44`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                {accentId === p.id && (
                  <Icon name="Check" size={18} color="#fff" strokeWidth={3} />
                )}
              </button>
            ))}
          </div>
        </InsetCard>

        <SectionLabel>Background</SectionLabel>
        <InsetCard>
          <div style={{ padding: '12px 14px',
            display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
            {bgPresets.map(p => (
              <button key={p.id} onClick={() => onChangeBg(p.id)}
                className="tap"
                style={{
                  height: 60, borderRadius: 12, border: 'none', cursor: 'pointer',
                  padding: 0, position: 'relative', overflow: 'hidden',
                  outline: bgPreset === p.id ? `2.5px solid ${accent}` : '0.5px solid var(--glass-border)',
                  outlineOffset: bgPreset === p.id ? 2 : 0,
                }}>
                <div data-bg={p.id} data-theme={dark ? 'dark' : 'light'}
                  style={{ position: 'absolute', inset: 0 }}>
                  <div className="stage-bg" style={{ position: 'absolute', inset: 0 }} />
                </div>
              </button>
            ))}
          </div>
          <div style={{ padding: '0 14px 12px', fontSize: 12, color: 'var(--text-2)' }}>
            {bgPresets.find(b => b.id === bgPreset)?.name}
          </div>
        </InsetCard>

        <SectionLabel>Backup & restore</SectionLabel>
        <InsetCard>
          <button onClick={onBackup} className="tap"
            style={{
              width:'100%', display:'flex', alignItems:'center', gap: 12,
              padding: '12px 14px', background: 'transparent', border: 'none',
              borderBottom: '0.5px solid var(--separator)',
              fontSize: 15, color: 'var(--text)', textAlign: 'left',
            }}>
            <Icon name="Download" size={18} color={accent} strokeWidth={2} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 500 }}>Back up to file</div>
              <div style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 2 }}>
                Saves a JSON file (everything, including photos) you can store in iCloud Drive
              </div>
            </div>
          </button>
          <button onClick={() => restoreInput.current && restoreInput.current.click()} className="tap"
            style={{
              width:'100%', display:'flex', alignItems:'center', gap: 12,
              padding: '12px 14px', background: 'transparent', border: 'none',
              fontSize: 15, color: 'var(--text)', textAlign: 'left',
            }}>
            <Icon name="Upload" size={18} color={accent} strokeWidth={2} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 500 }}>Restore from file</div>
              <div style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 2 }}>
                Replaces your current data with a backup file
              </div>
            </div>
          </button>
          <input ref={restoreInput} type="file" accept="application/json,.json"
            style={{ display: 'none' }}
            onChange={(ev) => {
              const f = ev.target.files && ev.target.files[0];
              if (f) onRestore(f);
              ev.target.value = '';
            }} />
        </InsetCard>

        <SectionLabel>Preset categories</SectionLabel>
        <InsetCard>
          {presets.map((c, i) => (
            <div key={c} style={{
              display:'flex', alignItems:'center', gap: 10, padding: '11px 14px',
              borderBottom: i === presets.length - 1 ? 'none' : '0.5px solid var(--separator)',
            }}>
              <span className="dot" style={{ background: colorForCategory(c), width: 12, height: 12 }} />
              <div style={{ flex: 1, fontSize: 15 }}>{c}</div>
              <span style={{ fontSize: 12, color:'var(--text-3)' }}>built-in</span>
            </div>
          ))}
        </InsetCard>

        <SectionLabel>Your categories</SectionLabel>
        <InsetCard>
          {custom.length === 0 && !adding && (
            <div style={{ padding: '14px', fontSize: 14, color: 'var(--text-2)', textAlign: 'center' }}>
              No custom categories yet
            </div>
          )}
          {custom.map((c, i) => (
            <div key={c} style={{
              display:'flex', alignItems:'center', gap: 10, padding: '8px 8px 8px 14px',
              borderBottom: (i === custom.length - 1 && !adding) ? 'none' : '0.5px solid var(--separator)',
            }}>
              <span className="dot" style={{ background: colorForCategory(c), width: 12, height: 12 }} />
              <div style={{ flex: 1, fontSize: 15 }}>{c}</div>
              <button onClick={() => onDelete(c)} className="tap" style={{
                border:'none', background:'rgba(255,59,48,0.18)',
                borderRadius:999, padding:'5px 10px', color:'#FF3B30',
                fontSize: 12, fontWeight: 600,
              }}>Delete</button>
            </div>
          ))}
          {adding ? (
            <div style={{ display:'flex', gap: 8, padding: '10px 14px' }}>
              <input value={name} onChange={(ev) => setName(ev.target.value)}
                onKeyDown={(ev) => { if (ev.key === 'Enter') submit(); }}
                autoFocus placeholder="Category name"
                style={{
                  flex:1, border:'none', background:'var(--fill-2)',
                  borderRadius: 8, padding: '8px 10px', fontSize: 15, outline:'none',
                  color: 'var(--text)',
                }} />
              <button onClick={submit} className="tap"
                style={{ border:'none', background: accent, color:'#fff',
                  padding: '6px 14px', borderRadius: 8, fontSize: 14, fontWeight: 600 }}>
                Add
              </button>
            </div>
          ) : (
            <button onClick={() => setAdding(true)} className="tap"
              style={{
                width:'100%', display:'flex', alignItems:'center', gap: 8,
                padding: '11px 14px',
                background: 'transparent', border: 'none',
                fontSize: 15, color: accent, fontWeight: 500, textAlign: 'left',
              }}>
              <Icon name="PlusCircle" size={18} color={accent} strokeWidth={2} />
              Add custom category…
            </button>
          )}
        </InsetCard>

        <div style={{
          marginTop: 18, padding: '14px',
          background: 'var(--glass-card)',
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          borderRadius: 14,
          border: '0.5px solid var(--glass-border)',
          fontSize: 12, color: 'var(--text-2)', lineHeight: '17px',
        }}>
          <div style={{ fontWeight: 600, color: 'var(--text)', marginBottom: 4, fontSize: 13 }}>
            About your data
          </div>
          {expenseCount} {expenseCount === 1 ? 'expense' : 'expenses'} stored on this device only.
          Tap "Back up to file" monthly and save the file to iCloud Drive so you have a copy if anything happens.
          The CSV export on the Summary tab is for tax records.
        </div>
      </div>
    </Sheet>
  );
}
