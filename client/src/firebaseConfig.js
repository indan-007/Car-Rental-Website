// Firebase client configuration (modular SDK)
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAMuGfmm7NFKKRotlcwIr0hO304Lw6V80E",
  authDomain: "car-rental-f7b6c.firebaseapp.com",
  projectId: "car-rental-f7b6c",
  storageBucket: "car-rental-f7b6c.firebasestorage.app",
  messagingSenderId: "1062781799977",
  appId: "1:1062781799977:web:9be43b80a5d3fba99d5638",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export default app;
