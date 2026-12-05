import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
const app=initializeApp({apiKey:"AIzaSyDAo3DNr6gbJ2Grc1-rRPcE-eptXBhRGik",authDomain:"acilimkursbiga.firebaseapp.com",projectId:"acilimkursbiga",storageBucket:"acilimkursbiga.firebasestorage.app",messagingSenderId:"8418312072",appId:"1:8418312072:web:e2d5de2e4bd33a8442c43d"});
export const auth=getAuth(app),db=getFirestore(app);
export const isAdmin=user=>user?.uid==="dZXhemy7pVdtPMO8nE8UXfPzs5O2";
