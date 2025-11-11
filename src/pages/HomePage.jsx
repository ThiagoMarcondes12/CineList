import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom'; // Import Link from react-router-dom
import './HomePage.css'; // Import the CSS file for HomePage styles

const HomePage = () => {
  const [movies, setMovies] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const apiKey = 'df48d600b5bc8d9fb7e92e7acdb6de75'; // User provided API key

  useEffect(() => {
    const fetchMovies = async () => {
      setIsLoading(true); // Set loading state to true
      setError(null); // Clear previous errors
      try {
        let url = '';
        if (searchQuery) {
          // Search for movies if there's a query
          url = `https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&language=en-US&query=${encodeURIComponent(searchQuery)}&page=1`;
        } else {
          // Fetch popular movies if the search query is empty
          url = `https://api.themoviedb.org/3/movie/popular?api_key=${apiKey}&language=en-US&page=1`;
        }

        const response = await fetch(url);
        if (!response.ok) {
          // Handle HTTP errors
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setMovies(data.results);
      } catch (error) {
        console.error("Could not fetch movies:", error);
        setError("Não foi possível carregar os filmes. Por favor, tente novamente mais tarde."); // Set error message
      } finally {
        setIsLoading(false); // Set loading state to false after fetch
      }
    };

    // Fetch movies only if apiKey is available
    if (apiKey) {
      fetchMovies();
    }
  }, [searchQuery, apiKey]); // Re-fetch when searchQuery or apiKey changes

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleSearch = (event) => {
    // This function is called when the search button is clicked,
    // but the useEffect already handles fetching based on searchQuery.
    // We can add logic here if we want to prevent default form submission
    // or trigger search on button click specifically.
    // For now, the useEffect handles the update automatically as searchQuery changes.
    event.preventDefault(); // Prevent default form submission if it were a form
  };

  return (
    <div>
      <h1>CineList</h1> {/* Changed from CineLista to CineList */}
      <div className="search-container">
        <input
          type="text"
          placeholder="Buscar filmes..."
          value={searchQuery}
          onChange={handleSearchChange}
        />
        <button onClick={handleSearch}>Buscar</button>
      </div>

      <h2>{searchQuery ? `Resultados para "${searchQuery}"` : 'Filmes Populares'}</h2>
      
      {isLoading && <p className="loading-message">Carregando filmes...</p>} {/* Display loading message */}
      {error && <p className="error-message">{error}</p>} {/* Display error message */}

      {!isLoading && !error && movies.length === 0 && searchQuery && (
        <p>Nenhum filme encontrado para "{searchQuery}".</p>
      )}

      {!isLoading && !error && movies.length > 0 && (
        <div className="movie-list">
          {movies.map(movie => (
            <div key={movie.id} className="movie-card">
              <Link to={`/movie/${movie.id}`}> {/* Link to movie details page */}
                <img
                  src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                  alt={movie.title}
                  style={{ width: '200px' }}
                />
                <h2>{movie.title}</h2>
                <p>{movie.overview.substring(0, 150)}...</p>
              </Link>
            </div>
          ))}
        </div>
      )}
      
      {!isLoading && !error && movies.length === 0 && !searchQuery && (
        <p>Nenhum filme popular para exibir no momento.</p>
      )}
    </div>
  );
};

export default HomePage;
