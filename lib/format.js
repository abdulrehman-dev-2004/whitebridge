// Small formatting helpers shared by components.
export function money(n) {
  return '$' + Number(n).toFixed(2);
}

export function logoOf(name) {
  const clean = String(name || '').replace(/[^A-Za-z0-9 ]/g, ' ').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (!parts.length) return '•';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase().replace(/^(.)(.)$/, (m, a, b) => a.toUpperCase() + b.toLowerCase());
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
