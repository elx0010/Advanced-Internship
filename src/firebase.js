import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDiq9YpRa8iq0C3wEblDCpfvlSzB-Jkooo",
  authDomain: "internship2-95615.firebaseapp.com",
  projectId: "internship2-95615",
  storageBucket: "internship2-95615.firebasestorage.app",
  messagingSenderId: "113117047424",
  appId: "1:113117047424:web:288f69a39b056d52805465",
  measurementId: "G-1T2KJH6FQQ"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);



