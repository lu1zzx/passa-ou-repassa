import { initializeApp } from "https://www.gstatic.com/firebasejs/11.9.1/firebase-app.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/11.9.1/firebase-firestore.js";

const firebaseConfig = {

apiKey: "AIzaSyCOEtStXRlvNA80wfPTpHUFwZ2vHTxQA5Y",

authDomain: "passaourepassa-d03b5.firebaseapp.com",

projectId: "passaourepassa-d03b5",

storageBucket: "passaourepassa-d03b5.firebasestorage.app",

messagingSenderId: "1082288144420",

appId: "1:1082288144420:web:c968dc0d521d51b6fa58b1"

};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);

export { db };