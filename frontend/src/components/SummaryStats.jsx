const formatINR = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);

export default function SummaryStats({ entries }) {
  const totalEntries = entries.length;
  const totalQuantity = entries.reduce(
    (sum, entry) => sum + Number(entry.quantity),
    0,
  );
  const grandTotal = entries.reduce(
    (sum, entry) => sum + Number(entry.quantity) * Number(entry.price),
    0,
  );

  const stats = [
    {
      label: 'Total Entries',
      value: totalEntries,
      icon: '1',
    },
    {
      label: 'Total Quantity',
      value: totalQuantity,
      icon: 'Q',
    },
    {
      label: 'Grand Total',
      value: formatINR(grandTotal),
      icon: '₹',
    },
  ];

  return (
    <section className="stats-grid" aria-label="Work summary">
      {stats.map(stat => (
        <article className="stat-card" key={stat.label}>
          <span
            className="stat-icon"
            aria-hidden="true"
          >
            {stat.icon}
          </span>
          <div>
            <div className="stat-value">
              {stat.value}
            </div>
            <div className="stat-label">{stat.label}</div>
          </div>
        </article>
      ))}
    </section>
  );
}
