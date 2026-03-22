import { useState, useEffect } from 'react';
import AddEntryForm from './components/AddEntryForm';
import WorkList from './components/WorkList';
import SummaryStats from './components/SummaryStats';
import { getEntries, createEntry, deleteEntry } from './api';

export default function App() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => { fetchEntries(); }, []);

  const fetchEntries = async () => {
    try {
      const res = await getEntries();
      setEntries(res.data);
    } catch (err) {
      setError('Could not load entries. Is the server running?');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (formData) => {
    try {
      const res = await createEntry({
        ...formData,
        quantity: Number(formData.quantity),
        price: Number(formData.price),
      });
      setEntries([res.data, ...entries]);
    } catch (err) {
      alert('Failed to save entry. Check your backend.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteEntry(id);
      setEntries(entries.filter(e => e._id !== id));
    } catch (err) {
      alert('Failed to delete entry.');
    }
  };

  // CSV Export — no library needed
  const handleExport = () => {
    const headers = ['Date,Work Name,Quantity,Price,Total Earning'];
    const rows = entries.map(e =>
      `${e.date},${e.workName},${e.quantity},${e.price},${e.quantity * e.price}`
    );
    const csv = [...headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'work-entries.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '40px 20px' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#1e293b', marginBottom: 4 }}>
            Work Entry Tracker
          </h1>
          <p style={{ color: '#64748b' }}>Track your daily work, quantity and earnings</p>
        </div>
        <button onClick={handleExport} style={exportBtnStyle}>
          ⬇ Export CSV
        </button>
      </div>

      {error && (
        <div style={{ background: '#fee2e2', color: '#ef4444', padding: '12px 16px', borderRadius: 10, marginBottom: 20, fontSize: 14 }}>
          ⚠️ {error}
        </div>
      )}

      {/* Summary Stats */}
      <SummaryStats entries={entries} />

      {/* Add Entry Form */}
      <AddEntryForm onAdd={handleAdd} />

      {/* Search Bar */}
      <div style={{ marginBottom: 16 }}>
        <input
          type="text"
          placeholder="Search by work name..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={searchStyle}
        />
      </div>

      {/* Work List */}
      {loading
        ? <p style={{ textAlign: 'center', color: '#94a3b8', padding: 40 }}>Loading entries...</p>
        : <WorkList
            entries={entries}
            onDelete={handleDelete}
            search={search}
          />
      }
    </div>
  );
}

const exportBtnStyle = {
  padding: '10px 20px',
  background: '#f1f5f9',
  border: '1.5px solid #e2e8f0',
  borderRadius: 10,
  fontSize: 14,
  fontWeight: 600,
  color: '#475569',
  cursor: 'pointer',
};

const searchStyle = {
  width: '100%',
  padding: '11px 16px',
  borderRadius: 10,
  border: '1.5px solid #e2e8f0',
  fontSize: 14,
  outline: 'none',
  fontFamily: 'inherit',
  background: '#fff',
};