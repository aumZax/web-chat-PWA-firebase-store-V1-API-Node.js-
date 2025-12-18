// server/index.js
const express = require('express');
const admin = require('firebase-admin');
const cors = require('cors');
const app = express();

// Middleware
app.use(cors()); // เปิดให้ Frontend เรียกได้
app.use(express.json());

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert({
    projectId: "test-web-chat-pwa",
    clientEmail: "firebase-adminsdk-fbsvc@test-web-chat-pwa.iam.gserviceaccount.com",
    privateKey: "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC4WqtgsejlEwTd\nI6M5cSm7o1nV/maayblhbJXaWkC9+NQxD/BXQNh+7rO5sOgAEBNGLQmoG9jN8F/Z\nl+sJwqdwaF9Fv7yEPQzPea7khJ5ZSMVW+usNPmcEaoA4+NJkMMI2ATS+dLfBgaNR\niYqxsAgYROFHt9BvBBOTVACGhO3aySOBlxIF1BImAuC5mmxRZ3cuyPRr+2NUdrLL\n2vFipKtj66b0bzG6/bfSq2+QMBueHxYiroMJ4ZqDCzZFqecUE5ucpDp32BDWh2rr\nMthfW25L0/NR1IQd581bWweC5J32v0dPnveZUEgWIji2iPs8lIOi/yNYB4FSu9gc\nrqS2G0PhAgMBAAECggEAAyVhzEeoSzGjNSHOtHbDz54otNS85A5g2RAAYWqF1UbF\nRRJR9O+QIOqSc3mjRujUpwodbTfkRUpBUieOw7LllrmYP8q8f8eh2SVOZKYmTzef\n7aq15yBPTklskgmof6b/nHUc2l/IE5USgCbmyz7EhO4BfRmOtM31m8+MsVRRxw3S\ndp+nUrCiofNUcl6vpwmp+fmMhaXMQqxhtWj4ASrc3XBGxR/X8ky48vsE7QvZqZ+/\nBKF6NeB6Blm+BeKn6M5cEw+rjnda//VlzRrDkg8HFT5koT6Qp437DwvIU9gluWVf\ndtqs7jWhz0CL2f++V5zDFhuW9OdDHo/7DifCf5UGEQKBgQD70pQVUAkTHO3meV0B\ndZAbDCNJBEe+DjNWXds8Bu3dWheMymSX9b91/GFTmLMMYetBA14n4c0pZ3TVxlr6\neQKj3bEN0apRMkh67JgExWuup162X0r4e9ZMziXnreX4pB4W+Lb0hxzSLYmbzybs\nHhbRiasWUfe6Yxu8BnOYbuzw8QKBgQC7aZI5OlDsgOyP625Q0Cll4SXEnYUdP4Qm\n+heg/kIXmArxTfeHUOoFwwMP65RqqZgjkUwXTV3elcNk5fKf6gIhhhkot5N838mz\nXn5w7dk6ELRFg5OgN1ZD5FXS6qox4/B7YXmml+92rdNryjDgldyoYG2SnKHM0pld\nFkI5HdOB8QKBgQDstszWn+531fjXbnv71CwLEMTWbTyXLjgZ1o4wBf9w1LBQeyxG\nIA7C9OP0NhUQ7ba73VOTv9EgO4z7KsL4senGaa12ZQFp5A935ZEc4wtPGSuR2U/a\n9mXCuwGsn64OpQ9X3qH0iFGSTJYPLZHT4JDolTWK/LAWt/UpMRNWVedKsQKBgApP\nG1kEiTEJQnoENFRDrxNImEBBffIG7WkLdsNHWTFdDrUJWeVaoRTiDkgQ6GAZpiHG\nu03I1rIIwO/K6la7k5RugPHJb1Z+JOU1/HSP0NQt2Qy92SAGCzu+0q3AdM47wJ24\n1e1BDE4V77xNKfUgqTul2kEnVosixoblU406w8ixAoGAbB+6KH3WDc5urlwzLrRZ\nAzZ2+nAV6vKkfjeFV0oyUHGVRwjNIfqsSNROUdIVG7NqcVrauqMeStIX88GEkD2b\nBNhLIM77VV3AjDRy7kTZ3c1zyjtlt18d3yQ8kei9RneWgr+CheZKxXvl6n0BlUTv\nQnqYPohbuIimMzbqPiZSqrI=\n-----END PRIVATE KEY-----\n",
  }),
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