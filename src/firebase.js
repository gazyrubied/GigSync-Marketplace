import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";


const firebaseConfig = {
  apiKey: "AIzaSyBKGmxrKa1ExEcgrtRw2znV7iAJ1cm1_dU",
  authDomain: "gigsync-ea85d.firebaseapp.com",
  projectId: "gigsync-ea85d",
  storageBucket: "gigsync-ea85d.firebasestorage.app",
  messagingSenderId: "709579180206",
  appId: "1:709579180206:web:60da4de024a04acea2c53f"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };