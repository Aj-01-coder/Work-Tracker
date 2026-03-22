import { useState, useMemo } from 'react';

const formatINR = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0
  }).format(amount);

export default function WorkList({ entries, onDelete, search }) {
  const [sortKey, setSortKey] = useState('date');
  const [sortDir, setSortDir] = useState('desc');

  const handleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };

  const filtered = useMemo(() => {
    let list = entries.filter(e =>
      e.workName.toLowerCase().includes(search.toLowerCase())
    );
    list = [...list].sort((a, b) => {
      let va = sortKey === 'earning' ? a.quantity * a.price : a[sortKey];
      let vb = sortKey === 'earning' ? b.quantity * b.price : b[sortKey];
      if (typeof va === 'string') return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
      return sortDir === 'asc' ? va - vb : vb - va;
    });
    return list;
  }, [entries, search, sortKey, sortDir]);

  const grandTotal = filtered.reduce((s, e) => s + e.quantity * e.price, 0);

  const SortIcon = ({ col }) => (
    <span style={{ marginLeft: 4, opacity: sortKey === col ? 1 : 0.3, fontSize: 10 }}>
      {sortKey === col ? (sortDir === 'asc' ? '▲' : '▼') : '⇅'}
    </span>
  );

  if (entries.length === 0) {
    return (
      <div style={styles.empty}>
        No entries yet. Add your first one above!
      </div>
    );
  }

  return (
    <div style={styles.card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={styles.heading}>Work List</h2>
        {search && (
          <span style={styles.badge}>
            {filtered.length} result{filtered.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.thead}>
              {[
                { key: 'date', label: 'Date' },
                { key: 'workName', label: 'Work Name' },
                { key: 'quantity', label: 'Qty' },
                { key: 'price', label: 'Price / Work' },
                { key: 'earning', label: 'Total Earning' },
              ].map(col => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col.key)}
                  style={styles.th}
                >
                  {col.label}<SortIcon col={col.key} />
                </th>
              ))}
              <th style={styles.th}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }}>
                  No entries match your search.
                </td>
              </tr>
            ) : (
              filtered.map(entry => (
                <tr key={entry._id} style={styles.tr}>
                  <td style={styles.td}>{entry.date}</td>
                  <td style={{ ...styles.td, fontWeight: 600 }}>{entry.workName}</td>
                  <td style={styles.td}>{entry.quantity}</td>
                  <td style={styles.td}>{formatINR(entry.price)}</td>
                  <td style={styles.td}>
                    <span style={styles.earningBadge}>
                      {formatINR(entry.quantity * entry.price)}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <button
                      onClick={() => onDelete(entry._id)}
                      style={styles.deleteBtn}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr style={styles.tfoot}>
              <td colSpan={4} style={{ ...styles.td, fontWeight: 700 }}>
                {search ? 'Filtered Total' : 'Grand Total'}
              </td>
              <td colSpan={2} style={styles.td}>
                <span style={styles.totalBadge}>{formatINR(grandTotal)}</span>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

const styles = {
  card: { background: '#fff', borderRadius: 14, padding: '28px 32px', boxShadow: '0 2px 16px rgba(0,0,0,0.07)' },
  heading: { fontSize: 20, fontWeight: 700, color: '#1e293b' },
  badge: { background: '#ede9fe', color: '#6366f1', padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 600 },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 14 },
  thead: { background: '#f8fafc', borderBottom: '2px solid #e2e8f0' },
  th: { padding: '12px 16px', textAlign: 'left', fontWeight: 700, fontSize: 12, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap' },
  tr: { borderBottom: '1px solid #f1f5f9' },
  tfoot: { borderTop: '2px solid #e2e8f0', background: '#f8fafc' },
  td: { padding: '14px 16px', color: '#334155' },
  earningBadge: { background: '#ede9fe', color: '#6366f1', padding: '4px 12px', borderRadius: 20, fontWeight: 700, fontSize: 13 },
  totalBadge: { background: '#6366f1', color: '#fff', padding: '5px 16px', borderRadius: 20, fontWeight: 700, fontSize: 14 },
  deleteBtn: { background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontSize: 13, fontWeight: 600 },
  empty: { background: '#fff', borderRadius: 14, padding: 40, textAlign: 'center', color: '#94a3b8', boxShadow: '0 2px 16px rgba(0,0,0,0.07)' },
};