# Phone Auth Test - React Client

Ứng dụng React để test luồng phone authentication với Firebase và Spring Boot backend.

## 📋 Prerequisites

1. **Firebase Project** đã enable Phone Authentication
2. **Backend Spring Boot** đang chạy tại `http://localhost:8080`
3. **Node.js** v18+

## 🚀 Quick Start

### 1. Cấu hình Firebase

Mở `src/config/firebase.js` và thay thế config:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_ACTUAL_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  // ...
};
```

### 2. Thêm Test Phone Number (Firebase Console)

1. Firebase Console → Authentication → Sign-in method → Phone
2. Scroll xuống **Phone numbers for testing**
3. Add: `+84912345678` với verification code `123456`

### 3. Install & Run

```bash
cd phone-auth-test
npm install
npm run dev
```

Mở browser: http://localhost:5173

## 🧪 Test Flow

1. Nhập số điện thoại (vd: `+84912345678`)
2. Nhập mã OTP (vd: `123456` cho test phone)
3. Backend trả về JWT tokens
4. ✅ Đăng nhập thành công!

## 📁 Structure

```
phone-auth-test/
├── src/
│   ├── components/
│   │   ├── PhoneLogin.jsx   # Main login component
│   │   └── PhoneLogin.css
│   ├── config/
│   │   └── firebase.js      # Firebase config (EDIT THIS!)
│   ├── App.jsx
│   └── main.jsx
└── package.json
```
