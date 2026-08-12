// firebase-config.js

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-analytics.js";

const firebaseConfig = {
  apiKey: "AIzaSyDWMK5AWsryqvZ4UoOf5x0ckAeI7Uq236s",
  authDomain: "wallshop-studio.firebaseapp.com",
  projectId: "wallshop-studio",
  storageBucket: "wallshop-studio.firebasestorage.app",
  messagingSenderId: "523332439736",
  appId: "1:523332439736:web:f831a6416b0f442e4eae4d",
  measurementId: "G-YNZ4TTWRWE"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar y exportar los servicios
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
export const analytics = getAnalytics(app);
