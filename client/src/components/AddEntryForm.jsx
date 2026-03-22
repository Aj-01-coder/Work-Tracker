import { useState } from 'react';

export default function AddEntryForm({ onAdd }) {
  const [form, setForm] = useState({
    date: '', workName: '', quantity: '', price: ''
  });
  const [error, setError] = useState('');

  const totalEarning = form.quantity && form.price
    ? Number(form.quantity) * Number(form.price)
    : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.date || !form.workName || !form.quantity || !form.price) {
      setError('All fields are required.');
      return;
    }
    onAdd(form);
    setForm({ date: '', workName: '', quantity: '', price: '' });
    setError('');
  };

  return (
    <div style={styles.card}>
      <h2 style={styles.heading}>Add Work Entry</h2>

      {error && <p style={styles.error}>{error}</p>}

      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.row}>
          <div style={styles.field}>
            <label style={styles.label}>Date</label>
            <input
              type="date"
              value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value })}
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Work Name</label>
            <input
              type="text"
              placeholder="e.g. Logo Design"
              value={form.workName}
              onChange={e => setForm({ ...form, workName: e.target.value })}
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Quantity</label>
            <input
              type="number"
              placeholder="e.g. 5"
              value={form.quantity}
              onChange={e => setForm({ ...form, quantity: e.target.value })}
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Price per Work (₹)</label>
            <input
              type="number"
              placeholder="e.g. 500"
              value={form.price}
              onChange={e => setForm({ ...form, price: e.target.value })}
              style={styles.input}
            />
          </div>
        </div>

        {/* Auto calculation preview */}
        <div style={styles.preview}>
          <span style={styles.previewText}>
            {form.quantity && form.price
              ? `${form.quantity} × ₹${form.price}`
              : 'Quantity × Price'}
          </span>
          <span style={styles.previewAmount}>
            = ₹{totalEarning.toLocaleString('en-IN')}
          </span>
        </div>

        <button type="submit" style={styles.button}>
          + Add Entry
        </button>
      </form>
    </div>
  );
}

const styles = {
  card: {
    background: '#fff',
    borderRadius: 14,
    padding: '28px 32px',
    boxShadow: '0 2px 16px rgba(0,0,0,0.07)',
    marginBottom: 24,
  },
  heading: { fontSize: 20, fontWeight: 700, marginBottom: 20, color: '#1e293b' },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  row: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: 12, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' },
  input: { padding: '10px 12px', borderRadius: 8, border: '1.5px solid #e2e8f0', fontSize: 14, outline: 'none', fontFamily: 'inherit' },
  preview: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 10, padding: '12px 16px' },
  previewText: { fontSize: 14, color: '#64748b' },
  previewAmount: { fontSize: 18, fontWeight: 700, color: '#6366f1' },
  button: { padding: '12px 24px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: 'pointer', alignSelf: 'flex-start' },
  error: { color: '#ef4444', fontSize: 13, marginBottom: 8 },
};