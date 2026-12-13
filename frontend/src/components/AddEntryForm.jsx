import { useState } from 'react';

const emptyForm = {
  date: '',
  workName: '',
  quantity: '',
  price: '',
};

export default function AddEntryForm({
  editingEntry,
  onAdd,
  onUpdate,
  onCancel,
}) {
  const [form, setForm] = useState(() => editingEntry
    ? {
      date: editingEntry.date,
      workName: editingEntry.workName,
      quantity: String(editingEntry.quantity),
      price: String(editingEntry.price),
    }
    : emptyForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const quantity = Number(form.quantity);
  const price = Number(form.price);
  const totalEarning = Number.isFinite(quantity * price)
    ? quantity * price
    : 0;

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm(current => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const workName = form.workName.trim();
    if (!form.date || !workName || form.quantity === '' || form.price === '') {
      setError('All fields are required.');
      return;
    }
    if (!Number.isFinite(quantity) || !Number.isFinite(price) || quantity <= 0 || price <= 0) {
      setError('Quantity and price must be greater than zero.');
      return;
    }

    setSubmitting(true);
    setError('');
    const payload = {
      date: form.date,
      workName,
      quantity,
      price,
    };
    const result = editingEntry
      ? await onUpdate(editingEntry._id, payload)
      : await onAdd(payload);

    setSubmitting(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }

    setForm(emptyForm);
  };

  const handleCancel = () => {
    setForm(emptyForm);
    setError('');
    onCancel();
  };

  return (
    <section className="entry-form-card" aria-labelledby="entry-form-heading">
      <h2 id="entry-form-heading" className="card-heading">
        {editingEntry ? 'Edit Work Entry' : 'Add Work Entry'}
      </h2>

      {error && (
        <p className="form-error" role="alert">{error}</p>
      )}

      <form className="entry-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="entry-date">Date</label>
            <input
              id="entry-date"
              className="form-input"
              type="date"
              name="date"
              value={form.date}
              onChange={updateField}
              required
              disabled={submitting}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="entry-work-name">Work Name</label>
            <input
              id="entry-work-name"
              className="form-input"
              type="text"
              name="workName"
              placeholder="For example, Logo Design"
              value={form.workName}
              onChange={updateField}
              required
              maxLength={100}
              disabled={submitting}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="entry-quantity">Quantity</label>
            <input
              id="entry-quantity"
              className="form-input"
              type="number"
              name="quantity"
              min="1"
              step="1"
              placeholder="For example, 5"
              value={form.quantity}
              onChange={updateField}
              required
              disabled={submitting}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="entry-price">Price per Work (₹)</label>
            <input
              id="entry-price"
              className="form-input"
              type="number"
              name="price"
              min="0.01"
              step="0.01"
              placeholder="For example, 500"
              value={form.price}
              onChange={updateField}
              required
              disabled={submitting}
            />
          </div>
        </div>

        <div className="earning-preview" aria-live="polite">
          <span className="preview-text">
            {form.quantity && form.price
              ? `${quantity} × ₹${price}`
              : 'Quantity × Price'}
          </span>
          <span className="preview-amount">
            = ₹{totalEarning.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="submit-button"
            disabled={submitting}
          >
            {submitting
              ? 'Saving...'
              : editingEntry
                ? 'Update Entry'
                : 'Add Entry'}
          </button>
          {editingEntry && (
            <button
              type="button"
              className="cancel-button"
              onClick={handleCancel}
              disabled={submitting}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
