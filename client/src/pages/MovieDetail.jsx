import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_BASE = 'https://movie-database-app-ie0o.onrender.com';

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

  const authHeader = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/movies/${id}`);
        if (res.data.Response === 'False') {
          setError(res.data.Error);
          return;
        }
        setMovie(res.data);

        if (res.data.Genre) {
          const firstGenre = res.data.Genre.split(',')[0].trim();
          const recRes = await axios.get(`${API_BASE}/api/movies/search`, {
            params: { query: firstGenre, page: 1 }
          });
          if (recRes.data.Search) {
            setRecommendations(recRes.data.Search.filter((m) => m.imdbID !== id).slice(0, 5));
          }
        }
      } catch (err) {
        setError('Failed to load movie details.');
      }
    };
    fetchMovie();
  }, [id]);

  useEffect(() => {
    if (!token) return;
    const fetchUserData = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/user/me`, authHeader);
        setInWatchlist(res.data.watchlist.includes(id));
        const existingRating = res.data.ratings.find((r) => r.movieId === id);
        if (existingRating) setMyRating(existingRating.score);
        setReviews(res.data.reviews.filter((r) => r.movieId === id));
      } catch (err) {
        console.error('Failed to load user data');
      }
    };
    fetchUserData();
  }, [id, token]);

  const toggleWatchlist = async () => {
    if (!token) return setMessage('Please login to use the watchlist.');
    try {
      const res = await axios.post(`${API_BASE}/api/user/watchlist/${id}`, {}, authHeader);
      setInWatchlist(res.data.watchlist.includes(id));
    } catch (err) {
      setMessage('Failed to update watchlist.');
    }
  };

  const submitRating = async (score) => {
    if (!token) return setMessage('Please login to rate movies.');
    try {
      await axios.post(`${API_BASE}/api/user/rating/${id}`, { score }, authHeader);
      setMyRating(score);
    } catch (err) {
      setMessage('Failed to save rating.');
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!token) return setMessage('Please login to write a review.');
    if (!reviewText.trim()) return;
    try {
      const res = await axios.post(`${API_BASE}/api/user/review/${id}`, { text: reviewText }, authHeader);
      setReviews(res.data.reviews.filter((r) => r.movieId === id));
      setReviewText('');
    } catch (err) {
      setMessage('Failed to submit review.');
    }
  };

  if (error) return <div style={{ padding: '20px' }}><p style={{ color: 'red' }}>{error}</p><Link to="/">Back to search</Link></div>;
  if (!movie) return <div style={{ padding: '20px' }}>Loading...</div>;

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <Link to="/">← Back to search</Link>
      <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
        <img
          src={movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/200x300?text=No+Image'}
          alt={movie.Title}
          style={{ width: '200px', borderRadius: '8px' }}
        />
        <div>
          <h1>{movie.Title} ({movie.Year})</h1>
          <p><strong>Genre:</strong> {movie.Genre}</p>
          <p><strong>Director:</strong> {movie.Director}</p>
          <p><strong>Actors:</strong> {movie.Actors}</p>
          <p><strong>IMDb Rating:</strong> ⭐ {movie.imdbRating}</p>
          <p>{movie.Plot}</p>

          <button
            onClick={toggleWatchlist}
            style={{ padding: '8px 16px', marginTop: '10px', backgroundColor: inWatchlist ? '#e74c3c' : '#2ecc71', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            {inWatchlist ? '✓ In Watchlist (remove)' : '+ Add to Watchlist'}
          </button>

          <div style={{ marginTop: '15px' }}>
            <strong>Your Rating: </strong>
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                onClick={() => submitRating(star)}
                style={{ cursor: 'pointer', fontSize: '20px', color: star <= myRating ? '#f39c12' : '#ccc' }}
              >
                ★
              </span>
            ))}
          </div>

          {message && <p style={{ color: 'red', fontSize: '14px' }}>{message}</p>}
        </div>
      </div>

      <div style={{ marginTop: '30px' }}>
        <h2>Reviews</h2>
        <form onSubmit={submitReview} style={{ marginBottom: '15px' }}>
          <textarea
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="Write your review..."
            style={{ width: '100%', minHeight: '80px', padding: '8px' }}
          />
          <button type="submit" style={{ padding: '8px 16px', marginTop: '5px' }}>Submit Review</button>
        </form>
        {reviews.length === 0 ? (
          <p style={{ color: '#666' }}>No reviews yet.</p>
        ) : (
          reviews.map((rev, i) => (
            <div key={i} style={{ borderBottom: '1px solid #eee', padding: '10px 0' }}>
              <p>{rev.text}</p>
              <p style={{ fontSize: '12px', color: '#999' }}>{new Date(rev.createdAt).toLocaleDateString()}</p>
            </div>
          ))
        )}
      </div>

      {recommendations.length > 0 && (
        <div style={{ marginTop: '30px' }}>
          <h2>You might also like</h2>
          <div style={{ display: 'flex', gap: '15px', overflowX: 'auto' }}>
            {recommendations.map((rec) => (
              <Link key={rec.imdbID} to={`/movie/${rec.imdbID}`} style={{ textDecoration: 'none', color: 'inherit', flex: '0 0 120px' }}>
                <img
                  src={rec.Poster !== 'N/A' ? rec.Poster : 'https://via.placeholder.com/120x180?text=No+Image'}
                  alt={rec.Title}
                  style={{ width: '100%', borderRadius: '6px' }}
                />
                <p style={{ fontSize: '12px' }}>{rec.Title}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default MovieDetail;