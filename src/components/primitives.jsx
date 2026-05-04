import React, { useState, useEffect } from 'react';
import {
  Plus, PlusCircle, Settings, Search, SlidersHorizontal, Trash2, Paperclip,
  Receipt, ChevronRight, FileText, Camera, Check, Download, Upload,
  BarChart3, PieChart, List, Pencil, BookOpen, Laptop, GraduationCap,
  Sparkles, Apple, Palette, Printer, Tag,
} from 'lucide-react';

const ICONS = {
  Plus, PlusCircle, Settings, Search, SlidersHorizontal, Trash2, Paperclip,
  Receipt, ChevronRight, FileText, Camera, Check, Download, Upload,
  BarChart3, PieChart, List, Pencil, BookOpen, Laptop, GraduationCap,
  Sparkles, Apple, Palette, Printer, Tag,
};

export function Icon({ name, size = 20, color = 'currentColor', strokeWidth = 2, style = {} }) {
  const Cmp = ICONS[name];
  if (!Cmp) return <span style={{ display:'inline-block', width: size, height: size, ...style }} />;
  return <Cmp size={size} color={color} strokeWidth={strokeWidth} style={{ display:'inline-block', ...style }} />;
}

export function Toggle({ on, onChange }) {
  return (
    <div className={'ios-toggle tap ' + (on ? 'on' : '')} onClick={() => onChange(!on)}>
      <div className="knob" />
    </div>
  );
}

export function Segmented({ value, onChange, options }) {
  return (
    <div className="seg">
      {options.map(opt => (
        <button key={opt.value} type="button"
          className={'tap ' + (value === opt.value ? 'active' : '')}
          onClick={() => onChange(opt.value)}>
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export function Sheet({ open, onDismiss, children, height = '88%' }) {
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  useEffect(() => {
    if (open) { setMounted(true); setClosing(false); }
    else if (mounted) {
      setClosing(true);
      const t = setTimeout(() => { setMounted(false); setClosing(false); }, 280);
      return () => clearTimeout(t);
    }
  }, [open]);
  if (!mounted) return null;
  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 100,
      display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
    }}>
      <div className="fade-anim"
        onClick={onDismiss}
        style={{
          position:'absolute', inset:0,
          background: 'rgba(0,0,0,0.32)',
          opacity: closing ? 0 : 1,
          transition: 'opacity 260ms ease',
        }} />
      <div
        style={{
          position: 'relative',
          height,
          background: 'var(--sheet-bg)',
          backdropFilter: 'blur(40px) saturate(180%)',
          WebkitBackdropFilter: 'blur(40px) saturate(180%)',
          borderRadius: '20px 20px 0 0',
          boxShadow: '0 -2px 0 var(--glass-highlight) inset, 0 -20px 40px rgba(0,0,0,0.18)',
          transform: closing ? 'translateY(100%)' : 'translateY(0)',
          transition: closing ? 'transform 280ms cubic-bezier(.2,.8,.2,1)' : 'none',
          animation: !closing ? 'sheet-in 320ms cubic-bezier(.2,.85,.2,1)' : 'none',
          overflow: 'hidden',
          display: 'flex', flexDirection: 'column',
          color: 'var(--text)',
          paddingBottom: 'var(--safe-bottom)',
        }}>
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 8 }}>
          <div style={{ width: 36, height: 5, borderRadius: 3, background: 'var(--text-4)' }} />
        </div>
        <div style={{ flex: 1, overflow: 'auto' }} className="noscroll">
          {children}
        </div>
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, dark, title, message, confirmLabel = 'Delete', destructive = true, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="fade-anim"
      style={{
        position:'absolute', inset:0, zIndex: 200,
        background: 'rgba(0,0,0,0.32)',
        display:'flex', alignItems:'center', justifyContent:'center', padding:'0 40px',
      }}>
      <div style={{
        width: 270,
        background: dark ? 'rgba(50,48,54,0.92)' : 'rgba(245,245,245,0.85)',
        backdropFilter: 'blur(40px) saturate(180%)',
        WebkitBackdropFilter: 'blur(40px) saturate(180%)',
        borderRadius: 14,
        overflow: 'hidden',
        boxShadow: '0 30px 60px rgba(0,0,0,0.3)',
        color: 'var(--text)',
      }}>
        <div style={{ padding: '20px 16px 16px', textAlign: 'center' }}>
          <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 4 }}>{title}</div>
          {message && <div style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: '17px' }}>{message}</div>}
        </div>
        <div style={{ display:'flex', borderTop: '0.5px solid var(--separator)' }}>
          <button onClick={onCancel} className="tap" style={{
            flex:1, padding: '11px', fontSize: 17, color: '#007AFF',
            border:'none', background: 'transparent',
            borderRight:'0.5px solid var(--separator)',
          }}>Cancel</button>
          <button onClick={onConfirm} className="tap" style={{
            flex:1, padding: '11px', fontSize: 17, fontWeight: 600,
            color: destructive ? '#FF3B30' : '#007AFF',
            border:'none', background: 'transparent',
          }}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

export function Chip({ active, color, onClick, children }) {
  return (
    <button onClick={onClick} className="tap" type="button"
      style={{
        height: 30, padding: '0 12px',
        borderRadius: 999,
        fontSize: 13, fontWeight: 500,
        background: active ? (color || 'var(--accent)') : 'var(--glass-card)',
        color: active ? '#fff' : 'var(--text)',
        border: active ? 'none' : '0.5px solid var(--glass-border)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        boxShadow: active ? '0 2px 6px rgba(0,0,0,0.1)' : 'inset 0 1px 0.5px var(--glass-highlight)',
        whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 6,
      }}>
      {children}
    </button>
  );
}

export function Field({ label, children }) {
  return (
    <div style={{ display:'flex', alignItems:'center', minHeight: 44, padding: '0 16px', gap: 12 }}>
      <div style={{ width: 96, fontSize: 15, color: 'var(--text)', fontWeight: 500 }}>{label}</div>
      <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
    </div>
  );
}

export function InsetCard({ children, style = {} }) {
  return (
    <div style={{
      background: 'var(--glass-card)',
      backdropFilter: 'blur(20px) saturate(180%)',
      WebkitBackdropFilter: 'blur(20px) saturate(180%)',
      borderRadius: 14,
      overflow: 'hidden',
      border: '0.5px solid var(--glass-border)',
      boxShadow: 'inset 1px 1px 0.5px var(--glass-highlight), 0 1px 2px rgba(20,12,40,0.04)',
      ...style,
    }}>
      {children}
    </div>
  );
}

export function Toast({ msg, dark }) {
  if (!msg) return null;
  return (
    <div className="fade-anim" style={{
      position:'absolute', bottom: 110, left: '50%', transform: 'translateX(-50%)',
      zIndex: 80, padding: '10px 18px',
      background: dark ? 'rgba(230,230,235,0.92)' : 'rgba(40,40,45,0.92)',
      color: dark ? '#000' : '#fff',
      borderRadius: 999, fontSize: 13, fontWeight: 500,
      boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
      whiteSpace: 'nowrap',
    }}>{msg}</div>
  );
}
