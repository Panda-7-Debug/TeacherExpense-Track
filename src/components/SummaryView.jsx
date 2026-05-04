import React, { useState, useMemo } from 'react';
import { Icon, Chip, InsetCard, Toggle } from './primitives.jsx';
import { colorForCategory } from '../lib/categories.js';
import { fmtMoney, fmtMoneyCompact } from '../lib/format.js';

export function SummaryView({ expenses, accent, accent2, dark, onExport, onOpenSettings }) {
  const allYears = useMemo(() => {
    const s = new Set(expenses.map(e => e.date.slice(0, 4)));
    s.add(String(new Date().getFullYear()));
    return [...s].sort().reverse();
  }, [expenses]);
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [includeReimbursed, setIncludeReimbursed] = useState(false);

  const yearItems = expenses.filter(e => e.date.startsWith(year));
  const visible = yearItems.filter(e => includeReimbursed ? true : !e.reimbursed);
  const total = visible.reduce((s, e) => s + e.amount, 0);
  const reimbTotal = yearItems.filter(e => e.reimbursed).reduce((s, e) => s + e.amount, 0);
  const outTotal = yearItems.filter(e => !e.reimbursed).reduce((s, e) => s + e.amount, 0);

  const byCat = {};
  for (const e of visible) byCat[e.category] = (byCat[e.category] || 0) + e.amount;
  const catList = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const maxCat = catList[0]?.[1] || 1;

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const monthly = months.map((m, i) => {
    const t = visible.filter(e => parseInt(e.date.slice(5,7),10) === i+1)
      .reduce((s, e) => s + e.amount, 0);
    return { month: m, total: t };
  });
  const maxMonth = Math.max(...monthly.map(m => m.total), 1);

  return (
    <div style={{ position:'relative', height:'100%', display:'flex', flexDirection:'column' }}>
      <div className="glass-strong" style={{
        position:'sticky', top:0, zIndex:10,
        padding: 'calc(var(--safe-top) + 12px) 20px 12px',
        borderBottom: '0.5px solid var(--separator)',
      }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom: 10 }}>
          <div className="lg-title">Summary</div>
          <button onClick={onOpenSettings} className="glass-pill tap"
            style={{ width: 36, height: 36, borderRadius: 18, display:'flex',
              alignItems:'center', justifyContent:'center', padding: 0, border: 'none' }}>
            <Icon name="Settings" size={18} color="var(--text)" strokeWidth={2} />
          </button>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div style={{ display:'flex', gap: 6, overflowX: 'auto', flex: 1 }} className="noscroll">
            {allYears.map(y => (
              <Chip key={y} active={year===y} onClick={() => setYear(y)}>{y}</Chip>
            ))}
          </div>
        </div>
      </div>

      <div className="noscroll" style={{ flex: 1, overflow: 'auto', padding: '14px 16px 130px' }}>
        {yearItems.length === 0 ? (
          <SummaryEmpty year={year} accent={accent} />
        ) : (
          <>
            <div style={{
              borderRadius: 24,
              padding: '20px 22px 18px',
              background: `linear-gradient(135deg, ${accent}d8 0%, ${accent2}d8 60%, ${accent}b0)`,
              border: '0.5px solid rgba(255,255,255,0.7)',
              boxShadow: 'inset 1px 1.5px 0.6px rgba(255,255,255,0.85), 0 8px 22px rgba(20,12,40,0.18)',
              color: '#fff', position: 'relative', overflow: 'hidden',
            }}>
              <div style={{
                position:'absolute', top: -40, right: -30, width: 120, height: 120,
                borderRadius: '50%', background: 'rgba(255,255,255,0.25)', filter: 'blur(20px)',
              }} />
              <div style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.85)',
                textTransform: 'uppercase', letterSpacing: 0.6 }}>
                {includeReimbursed ? 'Total Spend' : 'Out-of-Pocket'} · {year}
              </div>
              <div style={{ fontSize: 44, fontWeight: 700, marginTop: 4, letterSpacing: -0.5,
                fontVariantNumeric: 'tabular-nums' }}>
                {fmtMoney(total)}
              </div>
              <div style={{ display:'flex', gap: 14, marginTop: 12 }}>
                <div style={{ flex:1,
                  background:'rgba(255,255,255,0.22)', borderRadius: 14, padding: '8px 12px',
                  backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
                  border: '0.5px solid rgba(255,255,255,0.45)' }}>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.85)', fontWeight: 600, letterSpacing: 0.4, textTransform: 'uppercase' }}>Out-of-pocket</div>
                  <div style={{ fontSize: 18, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{fmtMoney(outTotal)}</div>
                </div>
                <div style={{ flex:1,
                  background:'rgba(255,255,255,0.22)', borderRadius: 14, padding: '8px 12px',
                  backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
                  border: '0.5px solid rgba(255,255,255,0.45)' }}>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.85)', fontWeight: 600, letterSpacing: 0.4, textTransform: 'uppercase' }}>Reimbursed</div>
                  <div style={{ fontSize: 18, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{fmtMoney(reimbTotal)}</div>
                </div>
              </div>
            </div>

            <div style={{
              marginTop: 14,
              display:'flex', alignItems:'center', justifyContent:'space-between',
              padding: '10px 14px',
              background: 'var(--glass-card)',
              backdropFilter: 'blur(20px) saturate(180%)',
              WebkitBackdropFilter: 'blur(20px) saturate(180%)',
              borderRadius: 14,
              border: '0.5px solid var(--glass-border)',
            }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 500 }}>Include reimbursed</div>
                <div style={{ fontSize: 12, color: 'var(--text-2)' }}>
                  Shows gross spend instead of tax-deductible total
                </div>
              </div>
              <Toggle on={includeReimbursed} onChange={setIncludeReimbursed} />
            </div>

            <div style={{ marginTop: 18 }}>
              <SectionHeader title="Monthly trend" />
              <div style={{
                background: 'var(--glass-card)',
                backdropFilter: 'blur(20px) saturate(180%)',
                WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                borderRadius: 18,
                border: '0.5px solid var(--glass-border)',
                padding: '16px 14px 10px',
              }}>
                <div style={{ display:'flex', alignItems:'flex-end', gap: 6, height: 130 }}>
                  {monthly.map(m => (
                    <div key={m.month} style={{ flex:1, display:'flex', flexDirection:'column',
                      alignItems:'center', gap: 6, height: '100%', justifyContent:'flex-end' }}>
                      <div style={{ fontSize: 10, color: 'var(--text-2)', fontWeight: 500,
                        fontVariantNumeric: 'tabular-nums' }}>
                        {m.total > 0 ? fmtMoneyCompact(m.total) : ''}
                      </div>
                      <div
                        style={{
                          width: '100%',
                          height: `${Math.max((m.total / maxMonth) * 90, m.total > 0 ? 4 : 2)}px`,
                          opacity: m.total > 0 ? 1 : 0.18,
                          borderRadius: '4px 4px 2px 2px',
                          background: m.total > 0
                            ? `linear-gradient(180deg, ${accent}, ${accent2})`
                            : 'var(--text-4)',
                        }} />
                      <div style={{ fontSize: 10, color: 'var(--text-2)', fontWeight: 500 }}>
                        {m.month}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ marginTop: 18 }}>
              <SectionHeader title="By category" />
              <InsetCard>
                {catList.map(([cat, t], i) => (
                  <div key={cat} style={{
                    padding: '10px 14px',
                    borderBottom: i === catList.length - 1 ? 'none' : '0.5px solid var(--separator)',
                  }}>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: 6 }}>
                      <div style={{ display:'flex', alignItems:'center', gap: 8 }}>
                        <span className="dot" style={{ background: colorForCategory(cat), width: 10, height: 10 }} />
                        <span style={{ fontSize: 14, fontWeight: 500 }}>{cat}</span>
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                        {fmtMoney(t)}
                      </div>
                    </div>
                    <div style={{ height: 6, borderRadius: 3, background: 'var(--fill-2)', overflow:'hidden' }}>
                      <div style={{
                        width: `${(t / maxCat) * 100}%`,
                        height: '100%', borderRadius: 3,
                        background: colorForCategory(cat),
                      }} />
                    </div>
                  </div>
                ))}
              </InsetCard>
            </div>

            <div style={{ marginTop: 22 }}>
              <button onClick={() => onExport(year)} className="tap"
                style={{
                  width: '100%', height: 48, borderRadius: 14,
                  background: accent, color: '#fff',
                  border:'none', fontSize: 16, fontWeight: 600,
                  display:'flex', alignItems:'center', justifyContent:'center', gap: 8,
                  boxShadow: `0 4px 14px ${accent}55`,
                }}>
                <Icon name="Download" size={18} color="#fff" strokeWidth={2.4} />
                Export {year} as CSV
              </button>
              <div style={{
                fontSize: 11, color: 'var(--text-2)',
                textAlign: 'center', marginTop: 8, lineHeight: '15px',
                padding: '0 16px',
              }}>
                Receipt photos aren't included in the CSV — they stay in the app.
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function SectionHeader({ title }) {
  return (
    <div style={{
      padding: '0 4px 8px',
      fontSize: 13, fontWeight: 600,
      color: 'var(--text-2)',
      textTransform: 'uppercase', letterSpacing: 0.4,
    }}>{title}</div>
  );
}

function SummaryEmpty({ year, accent }) {
  return (
    <div style={{
      display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
      textAlign:'center', padding: '60px 30px', height: '70%', gap: 12,
    }}>
      <div style={{
        width: 88, height: 88, borderRadius: 26,
        background: 'var(--glass-card)',
        backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
        border: '0.5px solid var(--glass-border)',
        boxShadow: 'inset 1px 1px 0.5px var(--glass-highlight), 0 6px 16px rgba(20,12,40,0.1)',
        display:'flex', alignItems:'center', justifyContent:'center',
      }}>
        <Icon name="BarChart3" size={38} color={accent} strokeWidth={1.8} />
      </div>
      <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--text)' }}>Nothing for {year} yet</div>
      <div style={{ fontSize: 14, color: 'var(--text-2)', maxWidth: 240 }}>
        Once you log expenses for this year, your totals and breakdowns will appear here.
      </div>
    </div>
  );
}
