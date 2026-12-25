import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import '../pages.css';

const API_BASE = 'https://movie-database-app-ie0o.onrender.com';

function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isLogin ? 'login' : 'register';
      const res = await axios.post(`${API_BASE}/api/auth/${endpoint}`, { email, password });
      login(res.data.token, res.data.email);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const switchTab = (toLogin) => {
    setIsLogin(toLogin);
    setError('');
  };

  return (
    <div>
      <Navbar />
      <main className="container">
        <div className="auth-card">
          <div className="tabs">
            <button className={`tab ${isLogin ? 'active' : ''}`} onClick={() => switchTab(true)}>
              Login
            </button>
            <button className={`tab ${!isLogin ? 'active' : ''}`} onClick={() => switchTab(false)}>
              Register
            </button>
          </div>

          <h1 className="auth-title">{isLogin ? 'Login to your account' : 'Create an account'}</h1>

          <form onSubmit={handleSubmit}>
            <input
              className="field"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              className="field"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {error && <p className="notice">{error}</p>}
            <button className="btn full" type="submit" disabled={loading}>
              {loading ? 'Please wait...' : isLogin ? 'Login' : 'Register'}
            </button>
            {loading && (
              <p className="page-sub" style={{ marginTop: '10px' }}>
                The first request can take up to a minute while the server wakes up.
              </p>
            )}
          </form>
        </div>
      </main>
    </div>
  );
}

export default Auth;