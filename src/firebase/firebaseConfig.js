import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAtholvM4P-Feq3xf5aSUfAly7Z6tEWiDg",
  authDomain: "transportmagement-111d3.firebaseapp.com",
  databaseURL: "https://transportmagement-111d3-default-rtdb.firebaseio.com",
  projectId: "transportmagement-111d3",
  storageBucket: "transportmagement-111d3.firebasestorage.app",
  messagingSenderId: "223211862612",
  appId: "1:223211862612:web:1d194249f12d2162e5cbc1",
  measurementId: "G-GVDSY3TQJL"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
