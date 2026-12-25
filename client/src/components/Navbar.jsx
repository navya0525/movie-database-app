import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar({ query, setQuery, onSearch }) {
  const { email, logout } = useAuth();
  const initial = email ? email[0].toUpperCase() : '';

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="brand">🎬 Movie Database</Link>

        {onSearch && (
          <div className="topbar-search">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onSearch()}
              placeholder="Search for a movie..."
            />
            <button onClick={() => onSearch()}>Search</button>
          </div>
        )}

        <nav className="nav">
          {email ? (
            <>
              <Link to="/watchlist">My Watchlist</Link>
              <span className="avatar" title={email}>{initial}</span>
              <button className="link-btn" onClick={logout}>Logout</button>
            </>
          ) : (
            <Link to="/auth">Login / Register</Link>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;