import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCDWc_pwlGvBcQ-Uz2PwWKFJ03d2Ke3Hxs",
  authDomain: "wandr-bd9a9.firebaseapp.com",
  projectId: "wandr-bd9a9",
  storageBucket: "wandr-bd9a9.firebasestorage.app",
  messagingSenderId: "455281887927",
  appId: "1:455281887927:web:8b0b026f1a76e81e5a9b32",
  measurementId: "G-XJ0QNJMEVR"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
