import { useMemo, useState } from 'react';

const formatINR = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);

const formatDate = (date) =>
  new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${date}T00:00:00`));

export default function WorkList({
  entries,
  onEdit,
  onDelete,
  onExport,
  search,
}) {
  const [sortKey, setSortKey] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc');

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDirection(current =>
        current === 'asc' ? 'desc' : 'asc'
      );
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  const filteredEntries = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const matchingEntries = entries.filter(entry =>
      entry.workName.toLowerCase().includes(normalizedSearch)
      || entry.date.includes(normalizedSearch)
    );

    return [...matchingEntries].sort((first, second) => {
      let firstValue = first[sortKey];
      let secondValue = second[sortKey];

      if (sortKey === 'earning') {
        firstValue = first.quantity * first.price;
        secondValue = second.quantity * second.price;
      }

      if (typeof firstValue === 'string') {
        const comparison = firstValue.localeCompare(String(secondValue), 'en-IN');
        return sortDirection === 'asc' ? comparison : -comparison;
      }

      const comparison = Number(firstValue) - Number(secondValue);
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [entries, search, sortKey, sortDirection]);

  const filteredTotal = filteredEntries.reduce(
    (sum, entry) => sum + entry.quantity * entry.price,
    0,
  );

  if (entries.length === 0) {
    return (
      <>
        <section className="empty-state-card">
          <p className="empty-state">
            No work entries yet. Add your first entry above.
          </p>
        </section>
        <div className="earnings-footer">
          <div className="footer-total">
            <span className="footer-total-label">Grand Total Earnings</span>
            <strong className="footer-total-value">{formatINR(0)}</strong>
          </div>
          <button type="button" className="export-button" disabled>
            Export CSV
          </button>
        </div>
      </>
    );
  }

  const columns = [
    { key: 'date', label: 'Date' },
    { key: 'workName', label: 'Work Name' },
    { key: 'quantity', label: 'Quantity' },
    { key: 'price', label: 'Price per Work' },
    { key: 'earning', label: 'Total Earning' },
  ];

  return (
    <section className="work-list-card" aria-labelledby="work-list-heading">
      <div className="list-header">
        <h2 id="work-list-heading" className="list-heading">Work List</h2>
        {search && (
          <span className="result-badge">
            {filteredEntries.length} result{filteredEntries.length === 1 ? '' : 's'}
          </span>
        )}
      </div>

      <div className="table-wrap">
        <table className="work-table">
          <thead>
            <tr>
              {columns.map(column => (
                <th
                  key={column.key}
                  scope="col"
                  onClick={() => handleSort(column.key)}
                  aria-sort={
                    sortKey === column.key
                      ? sortDirection === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : 'none'
                  }
                >
                  {column.label}
                  <span aria-hidden="true">
                    {sortKey === column.key
                      ? sortDirection === 'asc' ? ' ▲' : ' ▼'
                      : ' ⇅'}
                  </span>
                </th>
              ))}
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredEntries.length === 0 ? (
              <tr>
                <td colSpan={6} className="empty-state">
                  No entries match your search.
                </td>
              </tr>
            ) : filteredEntries.map(entry => (
              <tr key={entry._id}>
                <td>{formatDate(entry.date)}</td>
                <td className="work-name">{entry.workName}</td>
                <td>{entry.quantity}</td>
                <td>{formatINR(entry.price)}</td>
                <td>
                  <span className="earning-badge">
                    {formatINR(entry.quantity * entry.price)}
                  </span>
                </td>
                <td className="action-cell">
                  <button
                    type="button"
                    className="edit-button"
                    onClick={() => onEdit(entry)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => onDelete(entry._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="earnings-footer">
        <div className="footer-total">
          <span className="footer-total-label">
            {search ? 'Filtered Earnings' : 'Grand Total Earnings'}
          </span>
          <strong className="footer-total-value">
            {formatINR(filteredTotal)}
          </strong>
        </div>
        <button
          type="button"
          className="export-button"
          onClick={() => onExport(filteredEntries)}
          disabled={filteredEntries.length === 0}
        >
          Export CSV
        </button>
      </div>
    </section>
  );
}
