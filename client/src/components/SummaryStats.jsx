const formatINR = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0
  }).format(amount);

export default function SummaryStats({ entries }) {
  const totalEntries = entries.length;
  const totalQuantity = entries.reduce((s, e) => s + e.quantity, 0);
  const grandTotal = entries.reduce((s, e) => s + e.quantity * e.price, 0);

  const stats = [
    { label: 'Total Entries', value: totalEntries, icon: '📋', color: '#6366f1', bg: '#ede9fe' },
    { label: 'Total Quantity', value: totalQuantity, icon: '📦', color: '#0ea5e9', bg: '#e0f2fe' },
    { label: 'Grand Total', value: formatINR(grandTotal), icon: '💰', color: '#10b981', bg: '#d1fae5' },
  ];

  return (
    <div style={styles.grid}>
      {stats.map(stat => (
        <div key={stat.label} style={styles.card}>
          <div style={{ ...styles.iconBox, background: stat.bg, color: stat.color }}>
            {stat.icon}
          </div>
          <div>
            <div style={{ ...styles.value, color: stat.color }}>{stat.value}</div>
            <div style={styles.label}>{stat.label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

const styles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: 16,
    marginBottom: 24,
  },
  card: {
    background: '#fff',
    borderRadius: 14,
    padding: '20px 24px',
    boxShadow: '0 2px 16px rgba(0,0,0,0.07)',
    display: 'flex',
    alignItems: 'center',
    gap: 16,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 22,
    flexShrink: 0,
  },
  value: { fontSize: 22, fontWeight: 800, lineHeight: 1.2 },
  label: { fontSize: 12, color: '#94a3b8', fontWeight: 600, marginTop: 2, textTransform: 'uppercase', letterSpacing: '0.05em' },
};