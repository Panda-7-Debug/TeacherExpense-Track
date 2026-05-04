import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Icon, Chip, InsetCard } from './primitives.jsx';
import { colorForCategory, CATEGORY_ICONS } from '../lib/categories.js';
import { fmtMoney, fmtListDate } from '../lib/format.js';

export function ExpensesView({ expenses, allCategories, accent, dark, onAdd, onOpen, onDelete, onOpenSettings }) {
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterYear, setFilterYear] = useState('All');
  const [filterReimb, setFilterReimb] = useState('all');
  const [swipeId, setSwipeId] = useState(null);

  const years = useMemo(() => {
    const s = new Set(expenses.map(e => e.date.slice(0, 4)));
    return ['All', ...[...s].sort().reverse()];
  }, [expenses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses.filter(e => {
      if (filterCategory !== 'All' && e.category !== filterCategory) return false;
      if (filterYear !== 'All' && !e.date.startsWith(filterYear)) return false;
      if (filterReimb === 'reimbursed' && !e.reimbursed) return false;
      if (filterReimb === 'out' && e.reimbursed) return false;
      if (q) {
        const hay = (e.vendor + ' ' + e.description + ' ' + e.category).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => (b.date + b.createdAt).localeCompare(a.date + a.createdAt));
  }, [expenses, search, filterCategory, filterYear, filterReimb]);

  const totalShown = filtered.reduce((s, e) => s + (e.reimbursed ? 0 : e.amount), 0);
  const activeFilterCount =
    (filterCategory !== 'All' ? 1 : 0) +
    (filterYear !== 'All' ? 1 : 0) +
    (filterReimb !== 'all' ? 1 : 0);

  return (
    <div style={{ position:'relative', height:'100%', display:'flex', flexDirection:'column' }}>
      <div className="glass-strong" style={{
        position:'sticky', top:0, zIndex:10,
        padding: 'calc(var(--safe-top) + 12px) 20px 12px',
        borderBottom: '0.5px solid var(--separator)',
      }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom: 10 }}>
          <div className="lg-title">Expenses</div>
          <button onClick={onOpenSettings} className="glass-pill tap"
            style={{ width: 36, height: 36, borderRadius: 18, display:'flex',
              alignItems:'center', justifyContent:'center', padding: 0, border: 'none' }}>
            <Icon name="Settings" size={18} color="var(--text)" strokeWidth={2} />
          </button>
        </div>

        <div style={{
          height: 36, borderRadius: 10,
          background: 'var(--fill-2)',
          display:'flex', alignItems:'center', padding: '0 8px', gap: 6,
        }}>
          <Icon name="Search" size={16} color="var(--text-3)" strokeWidth={2.5} />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search vendor or description"
            style={{
              flex: 1, border:'none', background: 'transparent', outline: 'none',
              fontSize: 15, color: 'var(--text)',
            }} />
          {search && (
            <button onClick={() => setSearch('')} className="tap" style={{
              border:'none', background: 'var(--text-4)', borderRadius: 999,
              width: 18, height: 18, display:'flex', alignItems:'center', justifyContent:'center',
              padding: 0, color: dark ? '#000' : '#fff', fontSize: 11, lineHeight: 1,
            }}>×</button>
          )}
          <button onClick={() => setShowFilters(s => !s)} className="tap" style={{
            border:'none', background: 'transparent', padding: 0, marginLeft: 2,
            display:'flex', alignItems:'center', gap: 3,
          }}>
            <Icon name="SlidersHorizontal" size={16}
              color={showFilters || activeFilterCount ? accent : 'var(--text-3)'}
              strokeWidth={2.5} />
            {activeFilterCount > 0 && (
              <span style={{
                background: accent, color: '#fff', fontSize: 10, fontWeight: 700,
                borderRadius: 999, padding: '1px 5px', lineHeight: 1.4,
              }}>{activeFilterCount}</span>
            )}
          </button>
        </div>

        {showFilters && (
          <div className="fade-anim" style={{ marginTop: 10, display:'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display:'flex', gap: 6, overflowX: 'auto' }} className="noscroll">
              <Chip active={filterCategory==='All'} onClick={() => setFilterCategory('All')}>All categories</Chip>
              {allCategories.map(c => (
                <Chip key={c} active={filterCategory===c} color={colorForCategory(c)}
                  onClick={() => setFilterCategory(filterCategory===c ? 'All' : c)}>
                  <span className="dot" style={{ background: filterCategory===c ? '#fff' : colorForCategory(c) }} />
                  {c}
                </Chip>
              ))}
            </div>
            <div style={{ display:'flex', gap: 8, alignItems: 'center' }}>
              <div style={{ display:'flex', gap: 6, overflowX: 'auto' }} className="noscroll">
                {years.map(y => (
                  <Chip key={y} active={filterYear===y} onClick={() => setFilterYear(y)}>{y}</Chip>
                ))}
              </div>
              <div style={{ width: 1, height: 22, background: 'var(--separator)' }} />
              <div className="seg" style={{ flex: 1, minWidth: 180 }}>
                <button className={'tap ' + (filterReimb==='all' ? 'active' : '')}
                  onClick={() => setFilterReimb('all')}>All</button>
                <button className={'tap ' + (filterReimb==='out' ? 'active' : '')}
                  onClick={() => setFilterReimb('out')}>Out-of-pocket</button>
                <button className={'tap ' + (filterReimb==='reimbursed' ? 'active' : '')}
                  onClick={() => setFilterReimb('reimbursed')}>Reimbursed</button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="noscroll" style={{ flex: 1, overflow: 'auto', padding: '12px 16px 130px' }}>
        {filtered.length === 0 ? (
          <EmptyState hasAny={expenses.length > 0} accent={accent} onAdd={onAdd} />
        ) : (
          <>
            <div style={{
              fontSize: 12, fontWeight: 500, color: 'var(--text-2)',
              padding: '4px 4px 8px', display: 'flex', justifyContent: 'space-between',
            }}>
              <span>{filtered.length} {filtered.length === 1 ? 'expense' : 'expenses'}</span>
              <span>Out-of-pocket: <span style={{ color:'var(--text)', fontWeight: 600 }}>{fmtMoney(totalShown)}</span></span>
            </div>

            {groupByMonth(filtered).map(({ label, items }) => (
              <div key={label} style={{ marginBottom: 14 }}>
                <div style={{
                  padding: '6px 8px',
                  fontSize: 12, fontWeight: 600,
                  color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: 0.4,
                }}>{label}</div>
                <InsetCard>
                  {items.map((e, i) => (
                    <ExpenseRow key={e.id} e={e}
                      isLast={i === items.length - 1}
                      accent={accent}
                      swipeOpen={swipeId === e.id}
                      onSwipeOpen={(open) => setSwipeId(open ? e.id : null)}
                      onClick={() => { setSwipeId(null); onOpen(e); }}
                      onDelete={() => onDelete(e)} />
                  ))}
                </InsetCard>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

function groupByMonth(list) {
  const m = new Map();
  for (const e of list) {
    const d = new Date(e.date + 'T00:00:00');
    const key = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    if (!m.has(key)) m.set(key, []);
    m.get(key).push(e);
  }
  return [...m.entries()].map(([label, items]) => ({ label, items }));
}

function ExpenseRow({ e, isLast, accent, swipeOpen, onSwipeOpen, onClick, onDelete }) {
  const [dragX, setDragX] = useState(0);
  const startX = useRef(0);
  const dragging = useRef(false);
  const REVEAL = 84;

  const onDown = (ev) => {
    const x = ev.touches ? ev.touches[0].clientX : ev.clientX;
    startX.current = x;
    dragging.current = true;
  };
  const onMove = (ev) => {
    if (!dragging.current) return;
    const x = ev.touches ? ev.touches[0].clientX : ev.clientX;
    let dx = x - startX.current + (swipeOpen ? -REVEAL : 0);
    if (dx > 0) dx = 0;
    if (dx < -REVEAL - 30) dx = -REVEAL - 30;
    setDragX(dx);
  };
  const onUp = () => {
    if (!dragging.current) return;
    dragging.current = false;
    if (dragX < -REVEAL/2) { onSwipeOpen(true); setDragX(-REVEAL); }
    else { onSwipeOpen(false); setDragX(0); }
  };

  useEffect(() => {
    if (!swipeOpen) setDragX(0);
    else setDragX(-REVEAL);
  }, [swipeOpen]);

  const color = colorForCategory(e.category);

  return (
    <div style={{ position: 'relative', overflow: 'hidden',
      borderBottom: isLast ? 'none' : '0.5px solid var(--separator)' }}>
      <div style={{ position: 'absolute', top:0, right:0, bottom:0, width: REVEAL,
        display:'flex', alignItems:'center', justifyContent:'center',
        background: '#FF3B30' }}>
        <button onClick={(ev) => { ev.stopPropagation(); onDelete(); }}
          className="tap"
          style={{ border:'none', background:'transparent', color:'#fff',
            display:'flex', flexDirection:'column', alignItems:'center', gap: 2,
            fontSize: 13, fontWeight: 500 }}>
          <Icon name="Trash2" size={20} color="#fff" strokeWidth={2} />
          Delete
        </button>
      </div>

      <div className="swipe-row tap"
        onMouseDown={onDown} onMouseMove={onMove} onMouseUp={onUp} onMouseLeave={onUp}
        onTouchStart={onDown} onTouchMove={onMove} onTouchEnd={onUp}
        onClick={(ev) => {
          if (swipeOpen) { ev.stopPropagation(); onSwipeOpen(false); return; }
          if (Math.abs(dragX) < 4) onClick();
        }}
        style={{
          position: 'relative',
          background:
            `linear-gradient(90deg, var(--glass-card) 0%, var(--glass-card) 35%, ${accent}55 90%, ${accent}77 100%), ` +
            `var(--glass-card)`,
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          padding: '10px 14px',
          display:'flex', alignItems:'center', gap: 12,
          transform: `translateX(${dragX}px)`,
          transition: dragging.current ? 'none' : 'transform 220ms cubic-bezier(.2,.8,.2,1)',
          userSelect: 'none', cursor: 'pointer',
        }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: color + '22',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          border: '0.5px solid ' + color + '55',
        }}>
          <Icon name={CATEGORY_ICONS[e.category] || 'Tag'} size={18} color={color} strokeWidth={2} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display:'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {e.vendor || 'Unnamed'}
            </div>
            {e.reimbursed && (
              <span style={{
                fontSize: 10, fontWeight: 600, color: '#0a7a2a',
                background: 'rgba(52,199,89,0.22)', padding: '1.5px 6px',
                borderRadius: 999, letterSpacing: 0.2,
              }}>REIMBURSED</span>
            )}
            {e.photoDataUrl && (
              <Icon name="Paperclip" size={11} color="var(--text-3)" strokeWidth={2.5} />
            )}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {e.description || e.category}
          </div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0, minWidth: 78 }}>
          <div style={{
            fontSize: 16, fontWeight: 600,
            color: e.reimbursed ? 'var(--text-3)' : 'var(--text)',
            textDecoration: e.reimbursed ? 'line-through' : 'none',
            fontVariantNumeric: 'tabular-nums',
            lineHeight: 1.15,
          }}>
            {fmtMoney(e.amount)}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 2 }}>
            {fmtListDate(e.date)}
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ hasAny, accent, onAdd }) {
  return (
    <div style={{
      display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
      textAlign:'center', padding: '60px 30px', height: '70%', gap: 16,
    }}>
      <div style={{
        width: 96, height: 96, borderRadius: 28,
        background: 'var(--glass-card)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        border: '0.5px solid var(--glass-border)',
        boxShadow: 'inset 1px 1px 0.5px var(--glass-highlight), 0 6px 16px rgba(20,12,40,0.10)',
        display:'flex', alignItems:'center', justifyContent:'center',
      }}>
        <Icon name="Receipt" size={42} color={accent} strokeWidth={1.6} />
      </div>
      <div>
        <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 4, color: 'var(--text)' }}>
          {hasAny ? 'No matches' : 'No expenses yet'}
        </div>
        <div style={{ fontSize: 14, color: 'var(--text-2)', maxWidth: 240, lineHeight: '19px' }}>
          {hasAny
            ? 'Try clearing filters or adjusting your search.'
            : 'Tap + to log your first classroom purchase.'}
        </div>
      </div>
      {!hasAny && (
        <button onClick={onAdd} className="tap" style={{
          height: 40, padding: '0 20px',
          background: accent, color: '#fff',
          border:'none', borderRadius: 14, fontSize: 15, fontWeight: 600,
          boxShadow: `0 4px 12px ${accent}55`,
        }}>
          Add an expense
        </button>
      )}
    </div>
  );
}
