import { useState } from 'react';

export default function AuthForm({
  onAuthenticate,
  initialError = '',
  onCancel,
}) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(initialError);
  const [submitting, setSubmitting] = useState(false);
  const isSignup = mode === 'signup';
  const containerClass = onCancel ? 'auth-overlay-content' : 'auth-page';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    const result = await onAuthenticate({ email: email.trim(), password }, mode);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.message);
    }
  };

  const toggleMode = () => {
    setMode(current => current === 'login' ? 'signup' : 'login');
    setPassword('');
    setError('');
  };

  return (
    <div className={containerClass}>
      <section className="auth-card" aria-labelledby="auth-heading">
        <h1 id="auth-heading" className="auth-title">Work Entry Tracker</h1>
        <p className="auth-description">
          {isSignup
            ? 'Create an account to keep your work entries private.'
            : 'Sign in to manage your work entries securely.'}
        </p>

        {error && <p className="form-error" role="alert">{error}</p>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label className="form-label" htmlFor="account-email">Email</label>
            <input
              id="account-email"
              className="form-input"
              type="email"
              autoComplete="email"
              maxLength={254}
              value={email}
              onChange={event => setEmail(event.target.value)}
              required
              disabled={submitting}
            />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="account-password">Password</label>
            <input
              id="account-password"
              className="form-input"
              type="password"
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              minLength={isSignup ? 8 : undefined}
              maxLength={128}
              value={password}
              onChange={event => setPassword(event.target.value)}
              required
              disabled={submitting}
            />
            {isSignup && (
              <span className="auth-hint">
                Use at least 8 characters.
              </span>
            )}
          </div>
          <button
            className="submit-button auth-submit"
            type="submit"
            disabled={submitting}
          >
            {submitting
              ? 'Please wait...'
              : isSignup ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <p className="auth-switch">
          {isSignup ? 'Already have an account?' : 'New to Work Tracker?'}
          {' '}
          <button type="button" onClick={toggleMode} disabled={submitting}>
            {isSignup ? 'Sign in' : 'Sign up'}
          </button>
        </p>
        {onCancel && (
          <button
            type="button"
            className="cancel-button auth-cancel"
            onClick={onCancel}
            disabled={submitting}
          >
            Continue without an account
          </button>
        )}
      </section>
    </div>
  );
}
