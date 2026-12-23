import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_BASE = 'https://movie-database-app-ie0o.onrender.com';

function Watchlist() {
  const { token } = useAuth();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    const load = async () => {
      try {
        const me = await axios.get(`${API_BASE}/api/user/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const details = await Promise.all(
          me.data.watchlist.map((id) =>
            axios.get(`${API_BASE}/api/movies/${id}`).then((r) => r.data)
          )
        );
        setMovies(details.filter((m) => m.Response !== 'False'));
      } catch (err) {
        setError('Could not load your watchlist.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <Link to="/">← Back to search</Link>
      <h1>My Watchlist</h1>

      {!token && (
        <p>Please <Link to="/auth">log in</Link> to see your watchlist.</p>
      )}
      {token && loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {token && !loading && !error && movies.length === 0 && (
        <p style={{ color: '#666' }}>Your watchlist is empty. Search for a movie and click "Add to Watchlist".</p>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '15px' }}>
        {movies.map((movie) => (
          <Link
            key={movie.imdbID}
            to={`/movie/${movie.imdbID}`}
            style={{ textAlign: 'center', textDecoration: 'none', color: 'inherit' }}
          >
            <img
              src={movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/150x220?text=No+Image'}
              alt={movie.Title}
              style={{ width: '100%', borderRadius: '8px' }}
            />
            <p style={{ fontSize: '14px', fontWeight: 'bold' }}>{movie.Title}</p>
            <p style={{ fontSize: '12px', color: '#666' }}>{movie.Year}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default Watchlist;