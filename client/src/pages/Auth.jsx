import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const endpoint = isLogin ? 'login' : 'register';
      const res = await axios.post(`https://movie-database-app-ie0o.onrender.com/api/auth/${endpoint}`, { email, password });
      login(res.data.token, res.data.email);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '60px auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', marginBottom: '20px', borderBottom: '2px solid #eee' }}>
        <button
          onClick={() => { setIsLogin(true); setError(''); }}
          style={{
            flex: 1,
            padding: '12px',
            border: 'none',
            background: 'none',
            fontSize: '16px',
            fontWeight: isLogin ? 'bold' : 'normal',
            color: isLogin ? '#2ecc71' : '#999',
            borderBottom: isLogin ? '2px solid #2ecc71' : '2px solid transparent',
            marginBottom: '-2px',
            cursor: 'pointer'
          }}
        >
          Login
        </button>
        <button
          onClick={() => { setIsLogin(false); setError(''); }}
          style={{
            flex: 1,
            padding: '12px',
            border: 'none',
            background: 'none',
            fontSize: '16px',
            fontWeight: !isLogin ? 'bold' : 'normal',
            color: !isLogin ? '#2ecc71' : '#999',
            borderBottom: !isLogin ? '2px solid #2ecc71' : '2px solid transparent',
            marginBottom: '-2px',
            cursor: 'pointer'
          }}
        >
          Register
        </button>
      </div>

      <h1 style={{ fontSize: '22px' }}>{isLogin ? 'Login to your account' : 'Create an account'}</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ width: '100%', padding: '10px', marginBottom: '10px', boxSizing: 'border-box' }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ width: '100%', padding: '10px', marginBottom: '10px', boxSizing: 'border-box' }}
        />
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <button type="submit" style={{ width: '100%', padding: '10px', backgroundColor: '#2ecc71', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          {isLogin ? 'Login' : 'Register'}
        </button>
      </form>
      {isLogin && <p style={{ marginTop: '10px' }}><Link to="/forgot-password">Forgot password?</Link></p>}
    </div>
  );
}

export default Auth;