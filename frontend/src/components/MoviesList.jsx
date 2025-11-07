import { useState, useEffect } from 'react';
import { getMovies } from '../api';

function MoviesList() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [orderBy, setOrderBy] = useState('-created_at');

  useEffect(() => {
    fetchMovies();
  }, [searchTerm, orderBy]);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (orderBy) params.ordering = orderBy;

      const response = await getMovies(params);
      setMovies(response.data);
    } catch (error) {
      console.error('Error fetching movies:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="movies-list">
      <h2>Your Rated Movies</h2>
      
      <div className="filters">
        <input
          type="text"
          placeholder="Search movies..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        
        <select value={orderBy} onChange={(e) => setOrderBy(e.target.value)}>
          <option value="-created_at">Recently Added</option>
          <option value="-your_rating">Highest Rated</option>
          <option value="your_rating">Lowest Rated</option>
          <option value="title">Title A-Z</option>
          <option value="-year">Newest First</option>
          <option value="year">Oldest First</option>
        </select>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : movies.length === 0 ? (
        <p>No movies yet. Go to "Add Movie" to import from TMDB!</p>
      ) : (
        <div className="movies-grid">
          {movies.map((movie) => (
            <div key={movie.id} className="movie-card">
              <h3>{movie.title}</h3>
              <p className="year">{movie.year}</p>
              <p className="rating">⭐ {movie.your_rating}/5.00</p>
              <p className="date">
                Added: {new Date(movie.created_at).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MoviesList;