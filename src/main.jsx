import React from 'react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { FirebaseAppProvider } from 'reactfire'; // Import FirebaseAppProvider
import { AuthProvider } from './components/Auth'; // Import AuthProvider
import './index.css';
import App from './App.jsx';
import { firebaseConfig } from './firebaseConfig'; // Import Firebase config

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <FirebaseAppProvider firebaseConfig={firebaseConfig}> {/* Wrap App with FirebaseAppProvider */}
        <AuthProvider> {/* Wrap App with AuthProvider */}
          <App />
        </AuthProvider>
      </FirebaseAppProvider>
    </BrowserRouter>
  </StrictMode>,
);
