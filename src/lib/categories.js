export const PRESET_CATEGORIES = [
  'Classroom Supplies',
  'Books & Curriculum',
  'Technology',
  'Professional Development',
  'Classroom Decor',
  'Student Snacks & Food',
  'Art & Craft Materials',
  'Printing & Copies',
  'Other',
];

const CATEGORY_COLORS = {
  'Classroom Supplies':       '#FF7A59',
  'Books & Curriculum':       '#7C5CFF',
  'Technology':               '#2A8DFF',
  'Professional Development': '#FFB23F',
  'Classroom Decor':          '#FF6FA8',
  'Student Snacks & Food':    '#34C759',
  'Art & Craft Materials':    '#E63DC2',
  'Printing & Copies':        '#5AC8FA',
  'Other':                    '#8E8E93',
};

export const CATEGORY_ICONS = {
  'Classroom Supplies':       'Pencil',
  'Books & Curriculum':       'BookOpen',
  'Technology':               'Laptop',
  'Professional Development': 'GraduationCap',
  'Classroom Decor':          'Sparkles',
  'Student Snacks & Food':    'Apple',
  'Art & Craft Materials':    'Palette',
  'Printing & Copies':        'Printer',
  'Other':                    'Tag',
};

const _CATEGORY_HUE_OFFSETS = {
  'Classroom Supplies':       0,
  'Books & Curriculum':       -130,
  'Technology':               -65,
  'Professional Development': 30,
  'Classroom Decor':          -30,
  'Student Snacks & Food':    100,
  'Art & Craft Materials':    -100,
  'Printing & Copies':        -160,
  'Other':                    180,
};

function _hexToHsl(hex) {
  let h = hex.replace('#',''); if (h.length === 3) h = h.split('').map(c=>c+c).join('');
  const r = parseInt(h.slice(0,2),16)/255, g = parseInt(h.slice(2,4),16)/255, b = parseInt(h.slice(4,6),16)/255;
  const mx = Math.max(r,g,b), mn = Math.min(r,g,b);
  let H, S, L = (mx + mn) / 2;
  if (mx === mn) { H = 0; S = 0; }
  else {
    const d = mx - mn;
    S = L > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    switch (mx) {
      case r: H = (g - b) / d + (g < b ? 6 : 0); break;
      case g: H = (b - r) / d + 2; break;
      default: H = (r - g) / d + 4;
    }
    H *= 60;
  }
  return [H, S, L];
}

function _hslCss(h, s, l) {
  const H = ((h % 360) + 360) % 360;
  return `hsl(${H.toFixed(1)} ${(s*100).toFixed(1)}% ${(l*100).toFixed(1)}%)`;
}

function _hashOffset(name) {
  let h = 0; for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return ((Math.abs(h) % 13) * 47 + 22) % 360 - 180;
}

export function colorForCategory(name) {
  const accent = (typeof window !== 'undefined' && window.__activeAccent) || null;
  if (!accent) return CATEGORY_COLORS[name] || '#8E8E93';
  if (name === 'Other') {
    const [, , L] = _hexToHsl(accent);
    return _hslCss(220, 0.06, Math.min(0.55, Math.max(0.42, L)));
  }
  const [H, S, L] = _hexToHsl(accent);
  const off = (name in _CATEGORY_HUE_OFFSETS) ? _CATEGORY_HUE_OFFSETS[name] : _hashOffset(name);
  const sat = Math.max(0.55, Math.min(0.85, S * 1.05));
  const lig = Math.max(0.50, Math.min(0.66, L + 0.04));
  return _hslCss(H + off, sat, lig);
}
