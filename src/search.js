export function search(rows, query, kind) {
  const q = query.trim().toLowerCase();
  const pool = kind === 'all' ? rows : rows.filter((r) => r.kind === kind);
  if (!q) return pool;
  const exact = [];
  const prefix = [];
  const rest = [];
  for (const r of pool) {
    if (!r.hay.includes(q)) continue;
    if (r.model === q || r.hex.toLowerCase() === q || String(r.signed) === q) exact.push(r);
    else if (r.model.startsWith(q)) prefix.push(r);
    else rest.push(r);
  }
  return exact.concat(prefix, rest);
}
