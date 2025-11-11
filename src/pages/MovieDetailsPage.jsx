import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom'; // Import Link and useNavigate
import { useAuth } from '../components/Auth'; // Import useAuth hook
import { getFirestore, doc, getDoc, updateDoc, arrayUnion, arrayRemove, deleteDoc, getDocs, collection, query, where, setDoc } from 'firebase/firestore';
import { getAuth as getFirebaseAuth } from 'firebase/auth'; // Alias getAuth to avoid conflict
import { firebaseConfig } from '../firebaseConfig'; // Import Firebase config
import { FirebaseAppProvider, useFirebaseApp } from 'reactfire'; // Assuming Firebase is initialized elsewhere
import './MovieDetailsPage.css'; // Import CSS for MovieDetailsPage

const MovieDetailsPage = () => {
  const { id } = useParams(); // Get movie ID from URL parameters
  const [movie, setMovie] = useState(null);
  const [cast, setCast] = useState([]);
  const [trailer, setTrailer] = useState(null);
  const [genres, setGenres] = useState([]); // State for genres
  const [similarMovies, setSimilarMovies] = useState([]); // State for similar movies
  const apiKey = 'df48d600b5bc8d9fb7e92e7acdb6de75'; // User provided API key

  // Authentication and Firestore states
  const { user } = useAuth(); // Get current user from AuthContext
  const [userLists, setUserLists] = useState({ wishlist: [], watched: [] });
  const [userReview, setUserReview] = useState({ rating: 0, comment: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [hasWatched, setHasWatched] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [userComment, setUserComment] = useState('');

  const firebaseApp = useFirebaseApp();
  const db = getFirestore(firebaseApp);
  const authInstance = getFirebaseAuth(); // Get auth instance

  // Fetch movie details from TMDB API
  useEffect(() => {
    const fetchMovieDetails = async () => {
      setIsLoading(true); // Set loading state to true
      setError(null); // Clear previous errors
      try {
        // Fetch movie details
        const movieResponse = await fetch(`https://api.themoviedb.org/3/movie/${id}?api_key=${apiKey}&language=en-US`);
        if (!movieResponse.ok) {
          throw new Error(`HTTP error! status: ${movieResponse.status}`);
        }
        const movieData = await movieResponse.json();
        setMovie(movieData);
        setGenres(movieData.genres || []); // Set genres

        // Fetch cast
        const castResponse = await fetch(`https://api.themoviedb.org/3/movie/${id}/credits?api_key=${apiKey}&language=en-US`);
        if (!castResponse.ok) {
          throw new Error(`HTTP error! status: ${castResponse.status}`);
        }
        const castData = await castResponse.json();
        setCast(castData.cast);

        // Fetch videos (trailers)
        const videosResponse = await fetch(`https://api.themoviedb.org/3/movie/${id}/videos?api_key=${apiKey}&language=en-US`);
        if (!videosResponse.ok) {
          throw new Error(`HTTP error! status: ${videosResponse.status}`);
        }
        const videosData = await videosResponse.json();
        // Find the first trailer
        const trailer = videosData.results.find(video => video.type === 'Trailer');
        setTrailer(trailer);

        // Fetch similar movies
        const similarMoviesResponse = await fetch(`https://api.themoviedb.org/3/movie/${id}/similar?api_key=${apiKey}&language=en-US&page=1`);
        if (!similarMoviesResponse.ok) {
          throw new Error(`HTTP error! status: ${similarMoviesResponse.status}`);
        }
        const similarMoviesData = await similarMoviesResponse.json();
        setSimilarMovies(similarMoviesData.results.slice(0, 5)); // Get first 5 similar movies

      } catch (error) {
        console.error("Could not fetch movie details:", error);
        setError("Não foi possível carregar os detalhes do filme. Por favor, tente novamente mais tarde."); // Set error message
      } finally {
        setIsLoading(false); // Set loading state to false after fetch
      }
    };

    fetchMovieDetails();
  }, [id, apiKey]);

  // Fetch user's lists and reviews from Firestore
  useEffect(() => {
    const fetchUserData = async () => {
      // Ensure user and user.uid are available before proceeding
      if (user && user.uid) {
        try {
          const userDocRef = doc(db, "users", user.uid);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            const userData = userDoc.data();
            setUserLists({
              wishlist: userData.wishlist || [],
              watched: userData.watched || [],
            });
            // Find the review for the current movie
            const movieReview = userData.reviews ? userData.reviews.find(r => r.movieId === movie?.id) : null;
            if (movieReview) {
              setUserRating(movieReview.rating);
              setUserComment(movieReview.comment);
            } else {
              setUserRating(0);
              setUserComment('');
            }
          } else {
            // If user document doesn't exist, initialize it or handle accordingly
            // For now, we'll just reset the lists and review states
            setUserLists({ wishlist: [], watched: [] });
            setUserRating(0);
            setUserComment('');
          }
        } catch (err) {
          console.error("Error fetching user data:", err);
          setError("Não foi possível carregar seus dados. Tente novamente.");
        }
      } else {
        // If no user or user.uid is not available, reset local states
        setUserLists({ wishlist: [], watched: [] });
        setUserRating(0);
        setUserComment('');
      }
    };

    // Only fetch user data if movie data is available and user is logged in with a UID
    if (movie && user && user.uid) {
      fetchUserData();
    }
  }, [user, db, movie]); // Depend on user and db, and movie for review loading

  // Update local state based on Firestore data for wishlist/watched status
  useEffect(() => {
    setIsInWishlist(userLists.wishlist.some(item => item.id === movie?.id));
    setHasWatched(userLists.watched.some(item => item.id === movie?.id));
  }, [userLists, movie]);

  const handleAddToWishlist = async () => {
    if (!user || !user.uid) {
      alert("Por favor, faça login para adicionar filmes à sua lista.");
      return;
    }
    if (movie) {
      const userDocRef = doc(db, "users", user.uid);
      try {
        // Use setDoc with merge: true to ensure the document and wishlist array exist
        await setDoc(userDocRef, {
          wishlist: arrayUnion({ id: movie.id, title: movie.title })
        }, { merge: true }); // Use merge: true to not overwrite other fields

        // Update local state
        setUserLists(prev => ({ ...prev, wishlist: [...prev.wishlist, { id: movie.id, title: movie.title }] }));
        setIsInWishlist(true);
        alert(`${movie.title} adicionado à sua lista de desejos!`);

      } catch (err) {
        console.error("Error adding to wishlist:", err);
        alert("Ocorreu um erro ao adicionar à lista de desejos.");
      }
    }
  };

  const handleMarkAsWatched = async () => {
    if (!user || !user.uid) {
      alert("Por favor, faça login para marcar filmes como assistidos.");
      return;
    }
    if (movie) {
      const userDocRef = doc(db, "users", user.uid);
      try {
        // Use setDoc with merge: true to ensure the document and watched array exist
        await setDoc(userDocRef, {
          watched: arrayUnion({ id: movie.id, title: movie.title })
        }, { merge: true }); // Use merge: true to not overwrite other fields

        // Update local state
        setHasWatched(true);
        alert(`${movie.title} marcado como assistido!`);
      } catch (err) {
        console.error("Error marking as watched:", err);
        alert("Ocorreu um erro ao marcar como assistido.");
      }
    }
  };

  const handleRatingChange = (event) => {
    setUserRating(Number(event.target.value));
  };

  const handleCommentChange = (event) => {
    setUserComment(event.target.value);
  };

  const handleSubmitReview = async () => {
    if (!user || !user.uid) {
      alert("Por favor, faça login para enviar sua avaliação.");
      return;
    }
    if (movie && userRating > 0 && userComment.trim() !== '') {
      const userDocRef = doc(db, "users", user.uid);
      const newReview = {
        movieId: movie.id,
        title: movie.title, // Store title for easier display in ProfilePage
        rating: userRating,
        comment: userComment.trim(),
      };

      try {
        // Check if a review for this movie already exists
        const userDoc = await getDoc(userDocRef);
        const existingReviews = userDoc.data()?.reviews || [];
        const existingReviewIndex = existingReviews.findIndex(r => r.movieId === movie.id);

        if (existingReviewIndex > -1) {
          // Update existing review
          existingReviews[existingReviewIndex] = newReview;
        } else {
          // Add new review
          existingReviews.push(newReview);
        }
        
        await setDoc(userDocRef, { reviews: existingReviews }, { merge: true });
        setUserReviews(existingReviews); // Update local state
        alert('Avaliação enviada com sucesso!');
        // Optionally clear form after submission
        setUserRating(0);
        setUserComment('');
      } catch (err) {
        console.error("Error submitting review:", err);
        alert("Ocorreu um erro ao enviar sua avaliação.");
      }
    } else {
      alert('Por favor, forneça uma nota e um comentário para enviar sua avaliação.');
    }
  };

  if (isLoading) {
    return <p>Carregando detalhes do filme...</p>;
  }

  if (error) {
    return <p style={{ color: 'red' }}>{error}</p>;
  }

  if (!movie) {
    return <p>Nenhum detalhe de filme encontrado.</p>;
  }

  return (
    <div>
      <Link to="/" style={{ display: 'block', marginBottom: '20px', color: '#646cff', textDecoration: 'none' }}>&larr; Voltar para a Home</Link>
      <h1>{movie.title}</h1>
      <div className="movie-details-container">
        <img
          src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
          alt={movie.title}
          className="movie-poster"
        />
        <div className="movie-info">
          <p><strong>Sinopse:</strong> {movie.overview}</p>
          <p><strong>Data de Lançamento:</strong> {movie.release_date}</p>
          <p><strong>Avaliação:</strong> {movie.vote_average}/10</p>
          <p>
            <strong>Gêneros:</strong> {genres.length > 0 ? genres.map(genre => genre.name).join(', ') : 'N/A'}
          </p>

          <div style={{ marginTop: '20px' }}>
            {!isInWishlist && <button onClick={handleAddToWishlist}>Adicionar à Lista de Desejos</button>}
            {!hasWatched && <button onClick={handleMarkAsWatched} style={{ marginLeft: '10px' }}>Marcar como Assistido</button>}
            {isInWishlist && <p>Já na lista de desejos!</p>}
            {hasWatched && <p>Marcado como assistido!</p>}
          </div>
        </div>
      </div>

      <section style={{ marginTop: '30px' }}>
        <h2>Deixe sua Avaliação</h2>
        <div>
          <label htmlFor="rating">Nota: </label>
          <select id="rating" value={userRating} onChange={handleRatingChange}>
            <option value="0">Selecione uma nota</option>
            {[...Array(10)].map((_, i) => (
              <option key={i + 1} value={i + 1}>{i + 1}</option>
            ))}
          </select>
        </div>
        <div style={{ marginTop: '10px' }}>
          <label htmlFor="comment">Comentário: </label>
          <textarea
            id="comment"
            value={userComment}
            onChange={handleCommentChange}
            rows="4"
            cols="50"
            placeholder="Escreva seu comentário aqui..."
          />
        </div>
        <button onClick={handleSubmitReview} style={{ marginTop: '10px' }}>Enviar Avaliação</button>
      </section>

      <h2>Elenco Principal</h2>
      {cast.length > 0 ? (
        <ul>
          {cast.slice(0, 5).map(actor => ( // Displaying first 5 actors
            <li key={actor.id}>{actor.name} como {actor.character}</li>
          ))}
        </ul>
      ) : (
        <p>Carregando elenco...</p>
      )}

      {trailer ? (
        <div>
          <h2>Trailer</h2>
          <iframe
            width="560"
            height="315"
            src={`https://www.youtube.com/embed/${trailer.key}`}
            title="YouTube video player"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          ></iframe>
        </div>
      ) : (
        <p>Trailer indisponível.</p>
      )}

      {similarMovies.length > 0 && (
        <section style={{ marginTop: '40px' }}>
          <h2>Filmes Similares</h2>
          <div className="movie-list">
            {similarMovies.map(movie => (
              <div key={id} className="movie-card">
                <Link to={`/movie/${movie.id}`}>
                  <img
                    src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                    alt={movie.title}
                    style={{ width: '200px' }}
                  />
                  <h2>{movie.title}</h2>
                  <p>{movie.overview.substring(0, 100)}...</p>
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default MovieDetailsPage;
