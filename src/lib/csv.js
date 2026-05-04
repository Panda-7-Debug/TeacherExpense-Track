export function downloadCSV(year, expenses) {
  const items = expenses.filter(e => e.date.startsWith(year))
    .sort((a, b) => a.date.localeCompare(b.date));
  const esc = (s) => {
    const v = String(s ?? '');
    return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  };
  const rows = [
    ['Date','Amount','Category','Vendor','Description','Reimbursed','Photo Attached'],
    ...items.map(e => [
      e.date, e.amount.toFixed(2), e.category, e.vendor, e.description,
      e.reimbursed ? 'Yes' : 'No',
      e.photoDataUrl ? 'Yes' : 'No',
    ]),
  ];
  const csv = rows.map(r => r.map(esc).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const filename = `teacher-expenses-${year}.csv`;
  shareOrDownload(blob, filename, 'text/csv');
}

export function shareOrDownload(blob, filename, mime) {
  const file = new File([blob], filename, { type: mime });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    navigator.share({ files: [file], title: filename })
      .catch(() => fallbackDownload(blob, filename));
    return;
  }
  fallbackDownload(blob, filename);
}

function fallbackDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click();
  setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 100);
}
