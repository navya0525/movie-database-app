import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import '../pages.css';

const API_BASE = 'https://movie-database-app-ie0o.onrender.com';

const NO_POSTER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450"><rect width="100%" height="100%" fill="#f3f4f6"/><text x="50%" y="50%" fill="#9ca3af" font-family="sans-serif" font-size="20" text-anchor="middle">No poster</text></svg>'
  );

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
          me.data.watchlist.map((movieId) =>
            axios.get(`${API_BASE}/api/movies/${movieId}`).then((r) => r.data)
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
    <div>
      <Navbar />
      <main className="container">
        <Link to="/" className="back">← Back to search</Link>
        <div className="results-head">
          <h1 className="page-title">My Watchlist</h1>
          {token && !loading && !error && <span className="count">{movies.length} movies</span>}
        </div>

        {!token && (
          <p className="status">
            Please <Link to="/auth">log in</Link> to see your watchlist.
          </p>
        )}
        {token && loading && <p className="status">Loading your watchlist...</p>}
        {error && <p className="status error">{error}</p>}
        {token && !loading && !error && movies.length === 0 && (
          <p className="status">
            Your watchlist is empty. Search for a movie and click "Add to Watchlist".
          </p>
        )}

        {movies.length > 0 && (
          <div className="grid">
            {movies.map((movie) => (
              <Link key={movie.imdbID} to={`/movie/${movie.imdbID}`} className="card">
                <img
                  src={movie.Poster !== 'N/A' ? movie.Poster : NO_POSTER}
                  alt={movie.Title}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = NO_POSTER;
                  }}
                />
                <p className="card-title">{movie.Title}</p>
                <p className="card-year">{movie.Year}</p>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Watchlist;