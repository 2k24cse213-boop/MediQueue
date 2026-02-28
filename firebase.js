import { initializeApp } 
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import { getDatabase } 
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBvY4lVPEyxKLojAmYhC_q0brz44An5UcQ",
  authDomain: "mediqueue-expo.firebaseapp.com",
  databaseURL: "https://mediqueue-expo-default-rtdb.firebaseio.com",
  projectId: "mediqueue-expo",
  storageBucket: "mediqueue-expo.firebasestorage.app",
  messagingSenderId: "773235909271",
  appId: "1:773235909271:web:b5b66665666baaa829ffd2"
};



const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);