// แก้ไขไฟล์ js/firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.10.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.10.0/firebase-firestore.js";

// Config ของคุณ (ก๊อปปี้จากอันเดิมของคุณมาวางตรงนี้)
const firebaseConfig = {
    apiKey: "AIzaSyBQRN5fgJYjjutcOz8cFP751W4EEqoY3KQ",
    authDomain: "cafa-1-mor.firebaseapp.com",
    projectId: "cafa-1-mor",
    storageBucket: "cafa-1-mor.firebasestorage.app",
    messagingSenderId: "681315750028",
    appId: "1:681315750028:web:3790702bc2ef738abe2ba9",
    measurementId: "G-W0G9SEZQ4W"
};

// เริ่มต้น Firebase
const app = initializeApp(firebaseConfig);

// สร้างตัวแปร db เพื่อเอาไปใช้จัดการฐานข้อมูล
export const db = getFirestore(app);