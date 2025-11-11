import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar'; // Import the Navbar component
import HomePage from './pages/HomePage';
import MovieDetailsPage from './pages/MovieDetailsPage';
import ProfilePage from './pages/ProfilePage';
import Login from './pages/Login'; // Import Login component
import SignUp from './pages/SignUp'; // Import SignUp component
import { useAuth } from './components/Auth'; // Import useAuth hook

// Component to protect routes
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Carregando...</div>; // Or a spinner component
  }

  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <div>
      <Navbar /> {/* Render the Navbar component */}
      <div style={{ padding: '0 20px' }}> {/* Add some padding around the main content */}
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/movie/:id" element={<MovieDetailsPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </div>
  );
}

export default App;
