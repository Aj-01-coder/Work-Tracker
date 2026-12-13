import { useCallback, useEffect, useState } from 'react';
import AddEntryForm from './components/AddEntryForm';
import AuthForm from './components/AuthForm';
import WorkList from './components/WorkList';
import SummaryStats from './components/SummaryStats';
import {
  getCurrentUser,
  getEntries,
  createEntry,
  updateEntry,
  deleteEntry,
  importGuestEntries,
  signIn,
  signOut,
  signUp,
} from './api';

const guestStorageKey = 'work-tracker.guest-entries.v1';

const readGuestEntries = () => {
  const savedEntries = window.localStorage.getItem(guestStorageKey);
  if (!savedEntries) return [];

  const parsedEntries = JSON.parse(savedEntries);
  if (!Array.isArray(parsedEntries)) {
    throw new Error('Saved guest entries are not in a valid format.');
  }
  return parsedEntries;
};

const makeGuestId = () => (
  window.crypto?.randomUUID?.()
  || `guest-${Date.now()}-${Math.random().toString(36).slice(2)}`
);

const prepareGuestImport = (entriesToImport) => entriesToImport.map(
  ({ _id, ...entry }) => ({ ...entry, guestId: _id }),
);

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authCheckError, setAuthCheckError] = useState('');
  const [showAuth, setShowAuth] = useState(false);
  const [guestEntries, setGuestEntries] = useState([]);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [editingEntry, setEditingEntry] = useState(null);

  const persistGuestEntries = (nextEntries) => {
    try {
      window.localStorage.setItem(guestStorageKey, JSON.stringify(nextEntries));
      setGuestEntries(nextEntries);
      setEntries(nextEntries);
      return true;
    } catch {
      setError('Could not save entries in this browser. Check available storage space.');
      return false;
    }
  };

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getEntries();
      setEntries(response.data);
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        setUser(null);
        setEntries(guestEntries);
      } else {
        setError('Unable to load your account entries. Check your connection and try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [guestEntries]);

  useEffect(() => {
    let active = true;
    let savedGuestEntries = [];
    try {
      savedGuestEntries = readGuestEntries();
    } catch {
      if (active) {
        setError('Saved guest data could not be read. Avoid clearing site data until it is recovered.');
      }
    }

    getCurrentUser()
      .then(response => {
        if (active) setUser(response.data.user);
      })
      .catch(requestError => {
        if (!active) return;
        if (requestError.response?.status !== 401) {
          setAuthCheckError('Account service is unavailable. You can continue in guest mode.');
        }
        setEntries(savedGuestEntries);
      })
      .finally(() => {
        if (active) {
          setGuestEntries(savedGuestEntries);
          setAuthLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (user) fetchEntries();
  }, [user, fetchEntries]);

  const handleAuthenticate = async (credentials, mode) => {
    try {
      const response = mode === 'signup'
        ? await signUp(credentials)
        : await signIn(credentials);
      setUser(response.data.user);
      setShowAuth(false);
      setAuthCheckError('');

      if (guestEntries.length > 0) {
        try {
          await importGuestEntries(prepareGuestImport(guestEntries));
          window.localStorage.removeItem(guestStorageKey);
          setGuestEntries([]);
          setError('');
        } catch {
          setError('Signed in, but this browser’s entries could not be saved to your account yet. Use “Save guest entries” to retry.');
        }
      }
      return { ok: true };
    } catch (requestError) {
      return {
        ok: false,
        message: requestError.response?.data?.message
          || 'Unable to access your account. Please try again.',
      };
    }
  };

  const handleSaveGuestEntries = async () => {
    try {
      await importGuestEntries(prepareGuestImport(guestEntries));
      window.localStorage.removeItem(guestStorageKey);
      setGuestEntries([]);
      setError('');
      await fetchEntries();
    } catch {
      setError('Guest entries could not be saved to your account. They remain stored in this browser; please retry.');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      setUser(null);
      setEntries(guestEntries);
      setEditingEntry(null);
      setSearch('');
      setError('');
    } catch {
      setError('Unable to sign out. Please try again.');
    }
  };

  const handleAdd = async (formData) => {
    if (!user) {
      const newEntry = { ...formData, _id: makeGuestId() };
      return persistGuestEntries([newEntry, ...entries])
        ? { ok: true }
        : { ok: false, message: 'Could not save this entry in browser storage.' };
    }

    try {
      const response = await createEntry(formData);
      setEntries(current => [response.data, ...current]);
      return { ok: true };
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        setUser(null);
        return { ok: false, message: 'Your session expired. Sign in again to continue.' };
      }
      return {
        ok: false,
        message: requestError.response?.data?.message
          || 'Unable to save the entry. Please try again.',
      };
    }
  };

  const handleUpdate = async (id, formData) => {
    if (!user) {
      const updatedEntries = entries.map(entry =>
        entry._id === id ? { ...entry, ...formData } : entry
      );
      return persistGuestEntries(updatedEntries)
        ? { ok: true }
        : { ok: false, message: 'Could not save this change in browser storage.' };
    }

    try {
      const response = await updateEntry(id, formData);
      setEntries(current => current.map(entry =>
        entry._id === id ? response.data : entry
      ));
      setEditingEntry(null);
      return { ok: true };
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        setUser(null);
        return { ok: false, message: 'Your session expired. Sign in again to continue.' };
      }
      return {
        ok: false,
        message: requestError.response?.data?.message
          || 'Unable to update the entry. Please try again.',
      };
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this work entry permanently?')) return;

    if (!user) {
      const remainingEntries = entries.filter(entry => entry._id !== id);
      if (persistGuestEntries(remainingEntries) && editingEntry?._id === id) {
        setEditingEntry(null);
      }
      return;
    }

    try {
      await deleteEntry(id);
      setEntries(current => current.filter(entry => entry._id !== id));
      if (editingEntry?._id === id) setEditingEntry(null);
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        setUser(null);
        return;
      }
      setError('Unable to delete the entry. Please try again.');
    }
  };

  const handleExport = (entriesToExport) => {
    if (entriesToExport.length === 0) return;

    const escapeCsv = (value) => `"${String(value).replaceAll('"', '""')}"`;
    const headers = ['Date', 'Work Name', 'Quantity', 'Price', 'Total Earning'];
    const rows = entriesToExport.map(entry => [
      entry.date,
      entry.workName,
      entry.quantity,
      entry.price,
      entry.quantity * entry.price,
    ].map(escapeCsv).join(','));
    const csv = [headers.map(escapeCsv).join(','), ...rows].join('\r\n');
    const blob = new Blob([`\uFEFF${csv}`], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'work-entries.csv';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  if (authLoading) {
    return <main className="auth-page"><p role="status">Loading your tracker...</p></main>;
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <h1 className="app-title">Work Entry Tracker</h1>
          <p className="app-subtitle">
            Track your daily work, quantity, and earnings.
          </p>
        </div>
        <div className="profile-area">
          {user ? (
            <>
              <div className="profile-details">
                <span className="profile-label">Signed in as</span>
                <span className="profile-email" title={user.email}>{user.email}</span>
              </div>
              <button
                type="button"
                className="profile-button"
                onClick={handleSignOut}
              >
                Sign Out
              </button>
              {guestEntries.length > 0 && (
                <button
                  type="button"
                  className="profile-button"
                  onClick={handleSaveGuestEntries}
                >
                  Save guest entries ({guestEntries.length})
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              className="profile-button"
              onClick={() => setShowAuth(true)}
            >
              Save entries to an account
            </button>
          )}
        </div>
      </header>

      {error && <div className="alert" role="alert">{error}</div>}

      <SummaryStats entries={entries} />

      <AddEntryForm
        key={editingEntry?._id || 'new-entry'}
        editingEntry={editingEntry}
        onAdd={handleAdd}
        onUpdate={handleUpdate}
        onCancel={() => setEditingEntry(null)}
      />

      <section className="search-wrap" aria-label="Search work entries">
        <label htmlFor="work-search" className="sr-only">
          Search by work name or date
        </label>
        <input
          id="work-search"
          className="search-input"
          type="search"
          placeholder="Search by work name or date..."
          value={search}
          onChange={event => setSearch(event.target.value)}
        />
      </section>

      {loading
        ? <p className="loading-state" role="status">Loading entries...</p>
        : (
          <WorkList
            entries={entries}
            onEdit={setEditingEntry}
            onDelete={handleDelete}
            onExport={handleExport}
            search={search}
          />
        )}

      {showAuth && (
        <div className="auth-overlay">
          <AuthForm
            onAuthenticate={handleAuthenticate}
            initialError={authCheckError}
            onCancel={() => setShowAuth(false)}
          />
        </div>
      )}
    </main>
  );
}
