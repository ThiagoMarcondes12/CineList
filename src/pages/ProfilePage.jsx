import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../components/Auth';
import { getFirestore, doc, getDoc } from 'firebase/firestore'; // Simplified imports
import { FirebaseAppProvider, useFirebaseApp } from 'reactfire';
import './ProfilePage.css'; // Correct CSS import

const ProfilePage = () => {
  const { user } = useAuth();
  const [userLists, setUserLists] = useState({ wishlist: [], watched: [] });
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const firebaseApp = useFirebaseApp();
  const db = getFirestore(firebaseApp);

  useEffect(() => {
    const fetchUserData = async () => {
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
            setReviews(userData.reviews || []);
          } else {
            setUserLists({ wishlist: [], watched: [] });
            setReviews([]);
          }
        } catch (err) {
          console.error("Error fetching user data:", err);
          setError("Não foi possível carregar seus dados. Tente novamente.");
        } finally {
          setIsLoading(false);
        }
      } else {
        setUserLists({ wishlist: [], watched: [] });
        setReviews([]);
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, [user, db]);

  const getMovieTitle = (movieId) => {
    const review = reviews.find(r => r.movieId === movieId);
    if (review && review.title) {
      return review.title;
    }
    return `Filme ID: ${movieId}`;
  };

  if (isLoading) {
    return <p>Carregando perfil...</p>;
  }


  return (
    <div>
      <h1>Perfil do Usuário</h1>
      <p>Bem-vindo ao seu perfil!</p>

      <section style={{ marginTop: '30px' }}>
        <h2>Minhas Listas</h2>
        {userLists.wishlist.length > 0 || userLists.watched.length > 0 ? (
          <div>
            {userLists.wishlist.length > 0 && (
              <div>
                <h3>Lista de Desejos</h3>
                <ul>
                  {userLists.wishlist.map(item => (
                    <li key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <Link to={`/movie/${item.id}`}>{item.title || getMovieTitle(item.id)}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {userLists.watched.length > 0 && (
              <div>
                <h3>Filmes Assistidos</h3>
                <ul>
                  {userLists.watched.map(item => (
                    <li key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <Link to={`/movie/${item.id}`}>{item.title || getMovieTitle(item.id)}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <p>Você ainda não adicionou filmes às suas listas. Comece a explorar e adicione seus favoritos!</p>
        )}
      </section>

      <section style={{ marginTop: '30px' }}>
        <h2>Minhas Avaliações</h2>
        {reviews.length > 0 ? (
          <ul>
            {reviews.map((review, index) => (
              <li key={index}>
                <Link to={`/movie/${review.movieId}`}>{review.title || getMovieTitle(review.movieId)}</Link> - Nota: {review.rating}/10 - "{review.comment}"
              </li>
            ))}
          </ul>
        ) : (
          <p>Você ainda não avaliou nenhum filme. Explore o catálogo e deixe sua opinião!</p>
        )}
      </section>
    </div>
  );
};

export default ProfilePage;
