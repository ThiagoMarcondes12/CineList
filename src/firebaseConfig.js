import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCKaGC35j47RjKWQiAdVnnxvlEgh7i_GP4",
  authDomain: "cinelist-e825e.firebaseapp.com",
  projectId: "cinelist-e825e",
  storageBucket: "cinelist-e825e.firebasestorage.app",
  messagingSenderId: "179877556131",
  appId: "1:179877556131:web:81ba88757073db74d03416",
  measurementId: "G-7T045STDN1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db, firebaseConfig };
