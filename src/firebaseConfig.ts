import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";


const firebaseConfig = {
  apiKey: "AIzaSyCRCwhd4fzn_xQl-UaBM3W-YnRKDhRt66U",

  authDomain: "the-first-book.firebaseapp.com",

  databaseURL: "https://the-first-book-default-rtdb.europe-west1.firebasedatabase.app",

  projectId: "the-first-book",

  storageBucket: "the-first-book.firebasestorage.app",

  messagingSenderId: "1034894732903",

  appId: "1:1034894732903:web:a5faf6a771787972902ec2",

  measurementId: "G-3XB1YT2EEC"

};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);




