import { useState } from 'react';
import axios from 'axios';
import { Link, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavAuth() {
  const { email, logout } = useAuth();
  if (email) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <RouterLink to="/watchlist">My Watchlist</RouterLink>
        <span>👤 {email}</span>
        <button onClick={logout}>Logout</button>
      </div>
    );
  }
  return <RouterLink to="/auth">Login / Register</RouterLink>;
}

function Home() {
  const [query, setQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [error, setError] = useState('');

  const searchMovies = async (searchPage = 1) => {
    if (!query.trim()) return;
    setError('');
    try {
      const res = await axios.get('https://movie-database-app-ie0o.onrender.com/api/movies/search', {
        params: { query, page: searchPage }
      });
      if (res.data.Response === 'False') {
        setMovies([]);
        setTotalResults(0);
        setError(res.data.Error || 'No results found');
      } else {
        setMovies(res.data.Search || []);
        setTotalResults(parseInt(res.data.totalResults) || 0);
        setPage(searchPage);
      }
    } catch (err) {
      setError('Something went wrong. Is the backend running?');
    }
  };

  const totalPages = Math.ceil(totalResults / 10);

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', gap: '20px', flexWrap: 'wrap' }}>
        <h1 style={{ margin: 0 }}>🎬 Movie Database</h1>
        <NavAuth />
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && searchMovies(1)}
          placeholder="Search for a movie..."
          style={{ flex: 1, padding: '10px', fontSize: '16px' }}
        />
        <button onClick={() => searchMovies(1)} style={{ padding: '10px 20px' }}>
          Search
        </button>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}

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

      {totalPages > 1 && (
        <div style={{ marginTop: '20px', display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <button disabled={page <= 1} onClick={() => searchMovies(page - 1)}>
            Previous
          </button>
          <span>Page {page} of {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => searchMovies(page + 1)}>
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default Home;