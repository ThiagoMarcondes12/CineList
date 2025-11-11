import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../components/Auth'; // Import useAuth hook

const Navbar = () => {
  const { user, logout } = useAuth(); // Get user and logout function from context

  return (
    <nav style={{
      backgroundColor: '#1a1a1a',
      padding: '15px 20px',
      marginBottom: '30px',
      boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <Link to="/" style={{ color: '#646cff', textDecoration: 'none', fontSize: '1.5em', fontWeight: 'bold' }}>
        CineList
      </Link>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', gap: '20px' }}>
        <li>
          <Link to="/" style={{ color: '#ffffff', textDecoration: 'none', fontWeight: '500' }}>Home</Link>
        </li>
        {user ? ( // Conditionally render Profile link if user is logged in
          <li>
            <Link to="/profile" style={{ color: '#ffffff', textDecoration: 'none', fontWeight: '500' }}>Perfil</Link>
          </li>
        ) : null}
        
        {user ? ( // Conditionally render Logout button if user is logged in
          <li>
            <button onClick={logout} style={{ 
              backgroundColor: 'transparent', 
              border: 'none', 
              color: '#ffffff', 
              textDecoration: 'none', 
              fontWeight: '500', 
              cursor: 'pointer',
              padding: '0' // Remove default button padding
            }}>
              Sair
            </button>
          </li>
        ) : ( // Conditionally render Login/Signup links if user is not logged in
          <>
            <li>
              <Link to="/login" style={{ color: '#ffffff', textDecoration: 'none', fontWeight: '500' }}>Login</Link>
            </li>
            <li>
              <Link to="/signup" style={{ color: '#ffffff', textDecoration: 'none', fontWeight: '500' }}>Cadastro</Link>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;
