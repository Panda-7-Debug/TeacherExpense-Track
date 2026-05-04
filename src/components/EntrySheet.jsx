import React, { useState, useRef, useEffect } from 'react';
import { Icon, Sheet, Toggle, Field, InsetCard } from './primitives.jsx';
import { colorForCategory } from '../lib/categories.js';
import { todayISO, uid } from '../lib/format.js';

export function EntrySheet({ open, initial, allCategories, accent, dark, onSave, onDismiss, onAddCategory }) {
  const isEdit = !!initial;
  const [date, setDate] = useState(initial?.date || todayISO());
  const [amount, setAmount] = useState(initial?.amount != null ? String(initial.amount) : '');
  const [category, setCategory] = useState(initial?.category || 'Classroom Supplies');
  const [vendor, setVendor] = useState(initial?.vendor || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [photoDataUrl, setPhotoDataUrl] = useState(initial?.photoDataUrl || null);
  const [photoType, setPhotoType] = useState(initial?.photoType || null);
  const [reimbursed, setReimbursed] = useState(!!initial?.reimbursed);
  const [warning, setWarning] = useState('');
  const [showCatPicker, setShowCatPicker] = useState(false);

  useEffect(() => {
    if (open) {
      setDate(initial?.date || todayISO());
      setAmount(initial?.amount != null ? String(initial.amount) : '');
      setCategory(initial?.category || 'Classroom Supplies');
      setVendor(initial?.vendor || '');
      setDescription(initial?.description || '');
      setPhotoDataUrl(initial?.photoDataUrl || null);
      setPhotoType(initial?.photoType || null);
      setReimbursed(!!initial?.reimbursed);
      setWarning('');
    }
  }, [open, initial]);

  const fileInput = useRef();
  const handleFile = (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setWarning('File is over 5MB and may not save reliably. Try a smaller image.');
    } else { setWarning(''); }
    const isPdf = file.type === 'application/pdf';
    const reader = new FileReader();
    reader.onload = () => {
      setPhotoDataUrl(reader.result);
      setPhotoType(isPdf ? 'pdf' : 'image');
    };
    reader.readAsDataURL(file);
  };

  const valid = amount && parseFloat(amount) > 0 && category;

  const save = () => {
    if (!valid) return;
    onSave({
      id: initial?.id || uid(),
      date, amount: parseFloat(amount), category,
      vendor: vendor.trim(), description: description.trim(),
      photoDataUrl, photoType: photoDataUrl ? photoType : null,
      reimbursed,
      createdAt: initial?.createdAt || new Date().toISOString(),
    });
  };

  return (
    <Sheet open={open} onDismiss={onDismiss}>
      <div style={{
        display:'flex', justifyContent:'space-between', alignItems:'center',
        padding: '8px 16px 12px',
      }}>
        <button onClick={onDismiss} className="tap" style={{
          border:'none', background:'transparent', color: accent,
          fontSize: 17, padding: '6px 4px', fontWeight: 400,
        }}>Cancel</button>
        <div style={{ fontSize: 17, fontWeight: 600 }}>{isEdit ? 'Edit Expense' : 'New Expense'}</div>
        <button onClick={save} disabled={!valid} className="tap" style={{
          border:'none', background:'transparent',
          color: valid ? accent : 'var(--text-4)',
          fontSize: 17, fontWeight: 600, padding: '6px 4px',
        }}>Save</button>
      </div>

      <div style={{ padding: '0 16px 24px', display:'flex', flexDirection:'column', gap: 14 }}>
        <div style={{
          background: 'var(--glass-card)',
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          borderRadius: 18, padding: '18px 16px',
          border: '0.5px solid var(--glass-border)',
          boxShadow: 'inset 1px 1px 0.5px var(--glass-highlight)',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: 12, color: 'var(--text-2)', fontWeight: 600, letterSpacing: 0.4, textTransform: 'uppercase', marginBottom: 4 }}>Amount</div>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap: 4 }}>
            <span style={{ fontSize: 36, fontWeight: 600, color: amount ? 'var(--text)' : 'var(--text-4)' }}>$</span>
            <input
              autoFocus={!isEdit}
              type="text" inputMode="decimal"
              value={amount}
              onChange={(ev) => {
                const v = ev.target.value.replace(/[^0-9.]/g, '');
                if ((v.match(/\./g) || []).length <= 1) setAmount(v);
              }}
              placeholder="0.00"
              style={{
                width: 180, border:'none', background:'transparent', outline:'none',
                fontSize: 44, fontWeight: 600, textAlign: 'left',
                fontFamily: 'inherit', color: 'var(--text)',
                fontVariantNumeric: 'tabular-nums',
              }} />
          </div>
        </div>

        <InsetCard>
          <Field label="Date">
            <input type="date" value={date}
              onChange={(ev) => setDate(ev.target.value)}
              style={{
                width: '100%', border: 'none', background: 'transparent', outline: 'none',
                fontSize: 15, padding: '10px 0', textAlign: 'right', color: 'var(--text)',
                fontFamily: 'inherit', colorScheme: dark ? 'dark' : 'light',
              }} />
          </Field>
          <div style={{ height: 0.5, background: 'var(--separator)', marginLeft: 16 }} />
          <Field label="Category">
            <button onClick={() => setShowCatPicker(true)} className="tap"
              style={{
                width: '100%', border: 'none', background: 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6,
                padding: '10px 0', fontSize: 15, color: 'var(--text)',
              }}>
              <span className="dot" style={{ background: colorForCategory(category) }} />
              <span>{category}</span>
              <Icon name="ChevronRight" size={14} color="var(--text-4)" strokeWidth={2.5} />
            </button>
          </Field>
        </InsetCard>

        <InsetCard>
          <Field label="Vendor">
            <input value={vendor} onChange={(ev) => setVendor(ev.target.value)}
              placeholder="Target, Amazon, …"
              style={{
                width: '100%', border:'none', background:'transparent', outline:'none',
                fontSize: 15, padding: '10px 0', textAlign: 'right', color: 'var(--text)',
              }} />
          </Field>
          <div style={{ height: 0.5, background: 'var(--separator)', marginLeft: 16 }} />
          <div style={{ padding: '10px 16px', display:'flex', flexDirection:'column', gap: 6 }}>
            <div style={{ fontSize: 15, fontWeight: 500 }}>Description <span style={{ color: 'var(--text-3)', fontWeight: 400 }}>(optional)</span></div>
            <textarea value={description} onChange={(ev) => setDescription(ev.target.value)}
              placeholder="Pencils, glue sticks, lined paper…"
              rows={2}
              style={{
                width: '100%', border:'none', background:'transparent', outline:'none',
                fontSize: 15, color: 'var(--text)', resize: 'none', padding: 0,
                fontFamily: 'inherit', lineHeight: '20px',
              }} />
          </div>
        </InsetCard>

        <InsetCard>
          <div style={{ padding: '10px 16px' }}>
            <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 8 }}>Receipt</div>
            {photoDataUrl ? (
              <div style={{ display:'flex', alignItems:'center', gap: 12 }}>
                <div style={{
                  width: 64, height: 64, borderRadius: 12, overflow: 'hidden',
                  background: 'var(--fill-2)', flexShrink: 0,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  border: '0.5px solid var(--separator)',
                }}>
                  {photoType === 'pdf' ? (
                    <Icon name="FileText" size={28} color={accent} strokeWidth={1.6} />
                  ) : (
                    <img src={photoDataUrl} alt="receipt"
                      style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>
                    {photoType === 'pdf' ? 'PDF receipt' : 'Receipt photo'}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-2)' }}>Attached</div>
                </div>
                <button onClick={() => { setPhotoDataUrl(null); setPhotoType(null); setWarning(''); }}
                  className="tap" style={{
                    border:'none', background: 'var(--fill-1)',
                    borderRadius: 999, padding: '6px 12px', fontSize: 13, color: 'var(--text)',
                  }}>Remove</button>
              </div>
            ) : (
              <button onClick={() => fileInput.current && fileInput.current.click()} className="tap"
                style={{
                  width: '100%', border: '1px dashed var(--text-4)',
                  background: 'var(--glass-thin)',
                  borderRadius: 12, padding: '14px',
                  display:'flex', alignItems:'center', justifyContent:'center', gap: 8,
                  fontSize: 14, color: 'var(--text)', fontWeight: 500,
                }}>
                <Icon name="Camera" size={18} color={accent} strokeWidth={2} />
                Add photo or PDF
              </button>
            )}
            <input ref={fileInput} type="file" accept="image/*,application/pdf"
              capture="environment"
              style={{ display: 'none' }}
              onChange={(ev) => handleFile(ev.target.files && ev.target.files[0])} />
            {warning && (
              <div style={{ marginTop: 8, fontSize: 12, color: '#FF6B6B', lineHeight: '16px' }}>{warning}</div>
            )}
          </div>
          <div style={{ height: 0.5, background: 'var(--separator)', marginLeft: 16 }} />
          <div style={{ padding: '10px 16px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 500 }}>Reimbursed</div>
              <div style={{ fontSize: 12, color: 'var(--text-2)' }}>Excluded from tax totals when on</div>
            </div>
            <Toggle on={reimbursed} onChange={setReimbursed} />
          </div>
        </InsetCard>
      </div>

      <CategoryPicker
        open={showCatPicker}
        value={category}
        accent={accent}
        allCategories={allCategories}
        onPick={(c) => { setCategory(c); setShowCatPicker(false); }}
        onAddCategory={(name) => { onAddCategory(name); setCategory(name); setShowCatPicker(false); }}
        onDismiss={() => setShowCatPicker(false)} />
    </Sheet>
  );
}

function CategoryPicker({ open, value, accent, allCategories, onPick, onAddCategory, onDismiss }) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  useEffect(() => { if (!open) { setAdding(false); setName(''); } }, [open]);
  return (
    <Sheet open={open} onDismiss={onDismiss} height="62%">
      <div style={{
        display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 16px 12px',
      }}>
        <button onClick={onDismiss} className="tap" style={{
          border:'none', background:'transparent', color: accent,
          fontSize: 17, padding: '6px 4px',
        }}>Done</button>
        <div style={{ fontSize: 17, fontWeight: 600 }}>Category</div>
        <div style={{ width: 50 }} />
      </div>
      <div style={{ padding: '0 16px 24px' }}>
        <InsetCard>
          {allCategories.map((c) => (
            <button key={c} onClick={() => onPick(c)} className="tap"
              style={{
                width:'100%', display:'flex', alignItems:'center', gap: 12,
                padding: '12px 14px', background: 'transparent', border: 'none',
                borderBottom: '0.5px solid var(--separator)',
                fontSize: 15, color: 'var(--text)', textAlign: 'left',
              }}>
              <span className="dot" style={{ background: colorForCategory(c), width: 12, height: 12 }} />
              <span style={{ flex: 1 }}>{c}</span>
              {value === c && <Icon name="Check" size={18} color={accent} strokeWidth={2.5} />}
            </button>
          ))}
          {adding ? (
            <div style={{ display:'flex', gap: 8, padding: '10px 14px' }}>
              <input value={name} onChange={(ev) => setName(ev.target.value)}
                autoFocus placeholder="New category name"
                style={{
                  flex:1, border:'none', background:'var(--fill-2)',
                  borderRadius: 8, padding: '8px 10px', fontSize: 15, outline:'none',
                  color: 'var(--text)',
                }} />
              <button onClick={() => { if (name.trim()) onAddCategory(name.trim()); }} className="tap"
                style={{ border:'none', background: accent, color:'#fff',
                  padding: '6px 14px', borderRadius: 8, fontSize: 14, fontWeight: 600 }}>Add</button>
            </div>
          ) : (
            <button onClick={() => setAdding(true)} className="tap"
              style={{
                width:'100%', display:'flex', alignItems:'center', gap: 10,
                padding: '12px 14px',
                background: 'transparent', border: 'none',
                fontSize: 15, color: accent, fontWeight: 500, textAlign: 'left',
              }}>
              <Icon name="PlusCircle" size={18} color={accent} strokeWidth={2} />
              Add new category…
            </button>
          )}
        </InsetCard>
      </div>
    </Sheet>
  );
}
