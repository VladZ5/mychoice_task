import { useState } from 'react';
import { searchTMDB, fetchTMDBDetails, importFromTMDB } from '../api';

function MovieSearch() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [movieDetails, setMovieDetails] = useState(null);
  const [userRating, setUserRating] = useState(3.5);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    try {
      setLoading(true);
      setMessage('');
      const response = await searchTMDB(searchQuery);
      setSearchResults(response.data.results);
      setSelectedMovie(null);
      setMovieDetails(null);
    } catch (error) {
      console.error('Error searching TMDB:', error);
      setMessage('Error searching movies. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectMovie = async (movie) => {
    try {
      setLoading(true);
      setMessage('');
      setSelectedMovie(movie);
      
      const response = await fetchTMDBDetails(movie.tmdb_id);
      setMovieDetails(response.data);
    } catch (error) {
      console.error('Error fetching movie details:', error);
      setMessage('Error loading movie details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

const handleImport = async () => {
  if (!movieDetails || !userRating) return;

  const rating = parseFloat(userRating);
  if (isNaN(rating) || rating < 0 || rating > 5) {
    setMessage('❌ Rating must be between 0 and 5');
    return;
  }

  try {
    setLoading(true);
    setMessage('');
    
    const importData = {
      ...movieDetails,
      your_rating: rating
    };

    const response = await importFromTMDB(importData);
    setMessage(`✅ Successfully imported "${movieDetails.title}"! ${response.data.people_updated} people updated.`);
    
    // Reset form
    setTimeout(() => {
      setSearchQuery('');
      setSearchResults([]);
      setSelectedMovie(null);
      setMovieDetails(null);
      setUserRating(3.5);
      setMessage('');
    }, 3000);
  } catch (error) {
    console.error('Error importing movie:', error);
    setMessage('❌ Error importing movie. It may already exist in your collection.');
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="movie-search">
      <h2>Add Movie from TMDB</h2>

      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          placeholder="Search for a movie..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {message && <div className="message">{message}</div>}

      {searchResults.length > 0 && !selectedMovie && (
        <div className="search-results">
          <h3>Search Results</h3>
          <div className="results-grid">
            {searchResults.map((movie) => (
              <div 
                key={movie.tmdb_id} 
                className="result-card"
                onClick={() => handleSelectMovie(movie)}
              >
                <h4>{movie.title}</h4>
                <p>{movie.year}</p>
                <p className="overview">{movie.overview?.substring(0, 100)}...</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {movieDetails && (
        <div className="movie-details">
          <h3>Import: {movieDetails.title} ({movieDetails.year})</h3>
          <p className="overview">{movieDetails.overview}</p>
          
          <div className="details-section">
            <h4>Cast ({movieDetails.cast.length})</h4>
            <p>{movieDetails.cast.join(', ')}</p>
          </div>

          <div className="details-section">
            <h4>Director(s)</h4>
            <p>{movieDetails.crew.Director.join(', ') || 'N/A'}</p>
          </div>

          <div className="details-section">
            <h4>Writer(s)</h4>
            <p>{movieDetails.crew.Writer.join(', ') || 'N/A'}</p>
          </div>

          <div className="details-section">
            <h4>Cinematographer(s)</h4>
            <p>{movieDetails.crew.Cinematographer.join(', ') || 'N/A'}</p>
          </div>

          <div className="rating-input">
            <label>
              Your Rating: 
              <input
                type="number"
                min="0"
                max="5"
                step="0.1"
                value={userRating}
                onChange={(e) => setUserRating(e.target.value)}
              />
              / 5.00
            </label>
          </div>

          <div className="actions">
            <button onClick={handleImport} disabled={loading}>
              {loading ? 'Importing...' : 'Import Movie'}
            </button>
            <button onClick={() => {
              setSelectedMovie(null);
              setMovieDetails(null);
            }}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default MovieSearch;