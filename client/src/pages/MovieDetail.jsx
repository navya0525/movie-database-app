import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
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

function MovieDetail() {
  const { id } = useParams();
  const { token } = useAuth();
  const [movie, setMovie] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [error, setError] = useState('');
  const [inWatchlist, setInWatchlist] = useState(false);
  const [myRating, setMyRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [reviews, setReviews] = useState([]);
  const [message, setMessage] = useState('');
  const [needLogin, setNeedLogin] = useState(false);

  const authHeader = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    window.scrollTo(0, 0);
    setMovie(null);
    setRecommendations([]);
    setError('');
    setMessage('');
    setNeedLogin(false);

    const fetchMovie = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/movies/${id}`);
        if (res.data.Response === 'False') {
          setError(res.data.Error || 'Movie not found.');
          return;
        }
        setMovie(res.data);

        if (res.data.Genre && res.data.Genre !== 'N/A') {
          const firstGenre = res.data.Genre.split(',')[0].trim();
          const recRes = await axios.get(`${API_BASE}/api/movies/search`, {
            params: { query: firstGenre, page: 1 },
          });
          if (recRes.data.Search) {
            setRecommendations(recRes.data.Search.filter((m) => m.imdbID !== id).slice(0, 6));
          }
        }
      } catch (err) {
        setError('Failed to load movie details.');
      }
    };
    fetchMovie();
  }, [id]);

  useEffect(() => {
    setInWatchlist(false);
    setMyRating(0);
    setReviews([]);
    if (!token) return;
    const fetchUserData = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/user/me`, authHeader);
        setInWatchlist(res.data.watchlist.includes(id));
        const existing = res.data.ratings.find((r) => r.movieId === id);
        if (existing) setMyRating(existing.score);
        setReviews(res.data.reviews.filter((r) => r.movieId === id));
      } catch (err) {
        console.error('Failed to load user data');
      }
    };
    fetchUserData();
  }, [id, token]);

  const requireLogin = () => {
    setNeedLogin(true);
    setMessage('');
  };

  const toggleWatchlist = async () => {
    if (!token) return requireLogin();
    try {
      const res = await axios.post(`${API_BASE}/api/user/watchlist/${id}`, {}, authHeader);
      setInWatchlist(res.data.watchlist.includes(id));
      setNeedLogin(false);
    } catch (err) {
      setMessage('Failed to update watchlist.');
    }
  };

  const submitRating = async (score) => {
    if (!token) return requireLogin();
    try {
      await axios.post(`${API_BASE}/api/user/rating/${id}`, { score }, authHeader);
      setMyRating(score);
      setNeedLogin(false);
    } catch (err) {
      setMessage('Failed to save rating.');
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!token) return requireLogin();
    if (!reviewText.trim()) return;
    try {
      const res = await axios.post(
        `${API_BASE}/api/user/review/${id}`,
        { text: reviewText },
        authHeader
      );
      setReviews(res.data.reviews.filter((r) => r.movieId === id));
      setReviewText('');
      setNeedLogin(false);
    } catch (err) {
      setMessage('Failed to submit review.');
    }
  };

  if (error) {
    return (
      <div>
        <Navbar />
        <main className="container">
          <p className="status error">{error}</p>
          <Link to="/" className="back">← Back to search</Link>
        </main>
      </div>
    );
  }

  if (!movie) {
    return (
      <div>
        <Navbar />
        <main className="container">
          <p className="status">Loading...</p>
        </main>
      </div>
    );
  }

  const meta = [movie.Year, movie.Runtime, movie.Rated]
    .filter((v) => v && v !== 'N/A')
    .join(' · ');
  const genres =
    movie.Genre && movie.Genre !== 'N/A' ? movie.Genre.split(',').map((g) => g.trim()) : [];

  return (
    <div>
      <Navbar />
      <main className="container">
        <Link to="/" className="back">← Back to search</Link>

        <div className="detail">
          <img
            className="detail-poster"
            src={movie.Poster !== 'N/A' ? movie.Poster : NO_POSTER}
            alt={movie.Title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = NO_POSTER;
            }}
          />

          <div>
            <h1>{movie.Title}</h1>
            <p className="meta">{meta}</p>

            {genres.length > 0 && (
              <div className="chips">
                {genres.map((g) => (
                  <span key={g} className="chip">{g}</span>
                ))}
              </div>
            )}

            {movie.Plot && movie.Plot !== 'N/A' && <p className="plot">{movie.Plot}</p>}

            <div className="facts">
              <p><strong>Director:</strong> {movie.Director}</p>
              <p><strong>Actors:</strong> {movie.Actors}</p>
              <p><strong>IMDb rating:</strong> ⭐ {movie.imdbRating}</p>
            </div>

            <div className="actions">
              <button
                className={`btn ${inWatchlist ? 'outline' : ''}`}
                onClick={toggleWatchlist}
              >
                {inWatchlist ? '✓ In watchlist (remove)' : '+ Add to Watchlist'}
              </button>

              <div>
                <span className="rating-label">Your rating:</span>
                <span className="stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={star <= myRating ? 'on' : ''}
                      onClick={() => submitRating(star)}
                    >
                      ★
                    </span>
                  ))}
                </span>
              </div>
            </div>

            {needLogin && (
              <p className="notice">
                Please <Link to="/auth">log in</Link> to do that.
              </p>
            )}
            {message && <p className="notice">{message}</p>}
          </div>
        </div>

        <h2 className="section-title">Reviews</h2>
        <form onSubmit={submitReview}>
          <textarea
            className="review-box"
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="Write your review..."
          />
          <button className="btn" type="submit">Submit review</button>
        </form>

        {reviews.length === 0 ? (
          <p className="page-sub" style={{ marginTop: '14px' }}>No reviews yet.</p>
        ) : (
          reviews.map((rev, i) => (
            <div key={i} className="review">
              <p>{rev.text}</p>
              <small>{new Date(rev.createdAt).toLocaleDateString()}</small>
            </div>
          ))
        )}

        {recommendations.length > 0 && (
          <>
            <h2 className="section-title">You might also like</h2>
            <div className="rec-row">
              {recommendations.map((rec) => (
                <Link key={rec.imdbID} to={`/movie/${rec.imdbID}`} className="card">
                  <img
                    src={rec.Poster !== 'N/A' ? rec.Poster : NO_POSTER}
                    alt={rec.Title}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = NO_POSTER;
                    }}
                  />
                  <p className="card-title">{rec.Title}</p>
                  <p className="card-year">{rec.Year}</p>
                </Link>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default MovieDetail;