// server/index.js
const express = require('express');
const admin = require('firebase-admin');
const cors = require('cors');
const app = express();

// Middleware
app.use(cors()); // เปิดให้ Frontend เรียกได้
app.use(express.json());

// Initialize Firebase Admin
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

// Route หลัก
app.get('/', (req, res) => {
  res.send('Hello Node.js 🚀');
});

// Login endpoint
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // ตรวจสอบว่ามีข้อมูลครบหรือไม่
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'กรุณากรอก email และ password'
      });
    }

    // ค้นหา user ใน Firestore
    const usersRef = db.collection('users');
    const snapshot = await usersRef.where('email', '==', email).get();

    if (snapshot.empty) {
      return res.status(401).json({
        success: false,
        message: 'Email หรือ Password ไม่ถูกต้อง'
      });
    }

    // ตรวจสอบ password
    let userData = null;
    let userId = null;

    snapshot.forEach(doc => {
      const data = doc.data();
      if (data.password === password) {
        userData = data;
        userId = doc.id;
      }
    });

    if (!userData) {
      return res.status(401).json({
        success: false,
        message: 'Email หรือ Password ไม่ถูกต้อง'
      });
    }

    // Login สำเร็จ
    res.status(200).json({
      success: true,
      message: 'Login สำเร็จ',
      data: {
        id: userId,
        email: userData.email
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในระบบ'
    });
  }
});


const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});