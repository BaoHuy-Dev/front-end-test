// Firebase configuration
import { initializeApp } from 'firebase/app';
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';

const firebaseConfig = {
    apiKey: "AIzaSyBSP18zNPDCdi1aS9cwtaaUbS8cR81OFrI",
    authDomain: "laundry-locker-19a9d.firebaseapp.com",
    projectId: "laundry-locker-19a9d",
    storageBucket: "laundry-locker-19a9d.firebasestorage.app",
    messagingSenderId: "1007589685877",
    appId: "1:1007589685877:web:f258a35d706034b740963c",
    measurementId: "G-JH37YDBZ5L"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// NOTE: Comment out for TESTING with test phone numbers
// Uncomment for REAL SMS verification (requires Blaze plan)
// auth.settings.appVerificationDisabledForTesting = true;

export { auth, RecaptchaVerifier, signInWithPhoneNumber };

