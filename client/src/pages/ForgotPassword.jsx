import { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const API_BASE = 'https://movie-database-app-ie0o.onrender.com';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [resetLink, setResetLink] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResetLink('');
    try {
      const res = await axios.post(`${API_BASE}/api/auth/forgot-password`, { email });
      setResetLink(res.data.resetLink);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '60px auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <h1 style={{ fontSize: '22px' }}>Forgot Password</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ width: '100%', padding: '10px', marginBottom: '10px', boxSizing: 'border-box' }}
        />
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <button type="submit" style={{ width: '100%', padding: '10px', backgroundColor: '#2ecc71', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Send Reset Link
        </button>
      </form>

      {resetLink && (
        <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#f0f9f4', borderRadius: '4px' }}>
          <p style={{ fontSize: '14px' }}>Since this demo has no email server, here's your reset link:</p>
          <Link to={resetLink} style={{ wordBreak: 'break-all' }}>{resetLink}</Link>
        </div>
      )}

      <p style={{ marginTop: '15px' }}><Link to="/auth">Back to Login</Link></p>
    </div>
  );
}

export default ForgotPassword;