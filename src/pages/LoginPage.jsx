import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import '../styles/auth.css';

export default function LoginPage() {
  const { user, login } = useAuth();
  const { showToast } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Login - Crochet Corner';
  }, []);

  useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user, from, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const loggedInUser = await login(email, password);
      showToast(`Welcome back, ${loggedInUser.full_name.split(' ')[0]}!`);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="form-logo-container">
        <div className="logo-container">
          <Link to="/">
            <img src="/images/logo.jpg" alt="Crochet Corner Logo" />
          </Link>
        </div>

        <div className="container">
          <h2>Login</h2>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <label htmlFor="email">Email Address:</label>
            <input
              type="email"
              id="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label htmlFor="password">Password:</label>
            <input
              type="password"
              id="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button type="submit" disabled={submitting}>
              {submitting ? 'Logging in...' : 'Log In'}
            </button>
          </form>

          <p>
            Don&apos;t have an account? <Link to="/register">Register here</Link>
          </p>
          <p className="back-home">
            <Link to="/">&larr; Back to Home</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
