import { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const API_BASE = 'https://movie-database-app-ie0o.onrender.com';

const NO_POSTER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450"><rect width="100%" height="100%" fill="#f3f4f6"/><text x="50%" y="50%" fill="#9ca3af" font-family="sans-serif" font-size="20" text-anchor="middle">No poster</text></svg>'
  );

function Home() {
  const [query, setQuery] = useState('');
  const [searchedFor, setSearchedFor] = useState('');
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const runSearch = async (term, searchPage) => {
    if (!term) return;
    setError('');
    setLoading(true);
    setSearched(true);
    setSearchedFor(term);
    try {
      const res = await axios.get(`${API_BASE}/api/movies/search`, {
        params: { query: term, page: searchPage },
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
      setError('Something went wrong. Please try again in a moment.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => runSearch(query.trim(), 1);
  const totalPages = Math.ceil(totalResults / 10);

  return (
    <div>
      <Navbar query={query} setQuery={setQuery} onSearch={handleSearch} />

      <main className="container">
        {!searched && !loading && (
          <div>
            <h1 className="page-title">Find your next favourite movie</h1>
            <p className="page-sub">
              Search any title in the bar above, then add it to your watchlist, rate it and review it.
            </p>
          </div>
        )}

        {loading && (
          <p className="status">
            Searching... the first search can take up to a minute while the server wakes up.
          </p>
        )}

        {error && !loading && <p className="status error">{error}</p>}

        {searched && !loading && !error && (
          <div className="results-head">
            <h1 className="page-title">Results for &ldquo;{searchedFor}&rdquo;</h1>
            <span className="count">{totalResults} movies</span>
          </div>
        )}

        {!loading && movies.length > 0 && (
          <div className="grid">
            {movies.map((movie) => (
              <Link key={movie.imdbID} to={`/movie/${movie.imdbID}`} className="card">
                <img
                  loading="lazy"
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

        {!loading && totalPages > 1 && (
          <div className="pagination">
            <button
              className="page-btn"
              disabled={page <= 1}
              onClick={() => runSearch(searchedFor, page - 1)}
            >
              Previous
            </button>
            <span>Page {page} of {totalPages}</span>
            <button
              className="page-btn primary"
              disabled={page >= totalPages}
              onClick={() => runSearch(searchedFor, page + 1)}
            >
              Next
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default Home;