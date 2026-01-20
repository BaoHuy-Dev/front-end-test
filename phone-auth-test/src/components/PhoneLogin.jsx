import { useState, useRef, useEffect } from 'react'
import { auth, RecaptchaVerifier, signInWithPhoneNumber } from '../config/firebase'
import './PhoneLogin.css'

const BACKEND_URL = 'http://localhost:8080'

function PhoneLogin({ onLoginSuccess }) {
    const [phoneNumber, setPhoneNumber] = useState('+84')
    const [otp, setOtp] = useState('')
    const [step, setStep] = useState('phone') // 'phone' | 'otp' | 'register' | 'loading'
    const [error, setError] = useState('')
    const [confirmationResult, setConfirmationResult] = useState(null)
    const [idToken, setIdToken] = useState(null) // Store for registration
    const [recaptchaReady, setRecaptchaReady] = useState(false)

    // Registration form
    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [birthday, setBirthday] = useState('')

    const recaptchaRef = useRef(null)

    // Initialize reCAPTCHA on mount
    const initRecaptcha = () => {
        if (window.recaptchaVerifier) {
            return // Already initialized
        }

        try {
            window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
                size: 'normal', // Use visible checkbox for better localhost support
                callback: (response) => {
                    console.log('✅ reCAPTCHA verified successfully')
                    setRecaptchaReady(true)
                    setError('')
                },
                'expired-callback': () => {
                    console.log('⚠️ reCAPTCHA expired')
                    setRecaptchaReady(false)
                    setError('reCAPTCHA hết hạn. Vui lòng xác thực lại.')
                }
            })

            window.recaptchaVerifier.render().then((widgetId) => {
                console.log('reCAPTCHA widget rendered, ID:', widgetId)
            })
        } catch (err) {
            console.error('reCAPTCHA init error:', err)
            setError('Không thể khởi tạo reCAPTCHA')
        }
    }

    useEffect(() => {
        initRecaptcha()

        return () => {
            // Cleanup on unmount
            if (window.recaptchaVerifier) {
                try {
                    window.recaptchaVerifier.clear()
                } catch (e) { }
                window.recaptchaVerifier = null
            }
        }
    }, [])

    // Step 1: Send OTP to phone number
    const handleSendOTP = async (e) => {
        e.preventDefault()
        setError('')

        if (!recaptchaReady) {
            setError('Vui lòng xác thực reCAPTCHA trước')
            return
        }

        setStep('loading')

        try {
            const appVerifier = window.recaptchaVerifier
            const result = await signInWithPhoneNumber(auth, phoneNumber, appVerifier)
            setConfirmationResult(result)
            setStep('otp')
            console.log('✅ OTP sent successfully to', phoneNumber)
        } catch (err) {
            console.error('Send OTP error:', err)

            let errorMsg = 'Có lỗi xảy ra'
            if (err.code === 'auth/billing-not-enabled') {
                errorMsg = 'Firebase chưa bật billing. Vui lòng upgrade lên Blaze plan.'
            } else if (err.code === 'auth/captcha-check-failed') {
                errorMsg = 'reCAPTCHA không hợp lệ. Vui lòng refresh trang và thử lại.'
            } else if (err.code === 'auth/invalid-phone-number') {
                errorMsg = 'Số điện thoại không hợp lệ'
            } else if (err.code === 'auth/too-many-requests') {
                errorMsg = 'Quá nhiều yêu cầu. Vui lòng thử lại sau.'
            } else {
                errorMsg = `Lỗi: ${err.code || err.message}`
            }

            setError(errorMsg)
            setStep('phone')

            // Reset reCAPTCHA
            try {
                if (window.recaptchaVerifier) {
                    window.recaptchaVerifier.clear()
                }
            } catch (clearErr) { }
            window.recaptchaVerifier = null
            setRecaptchaReady(false)

            // Re-initialize after a short delay
            setTimeout(() => initRecaptcha(), 500)
        }
    }

    // Step 2: Verify OTP and check if new user
    const handleVerifyOTP = async (e) => {
        e.preventDefault()
        setError('')
        setStep('loading')

        try {
            // Confirm OTP with Firebase
            const userCredential = await confirmationResult.confirm(otp)
            const user = userCredential.user
            console.log('Firebase user:', user.uid)

            // Get Firebase ID token
            const token = await user.getIdToken()
            setIdToken(token)
            console.log('Firebase ID Token obtained')
            console.log('🔑 Copy token below for Postman/cURL testing:')
            console.log(token)

            // Call backend API
            await checkPhoneLogin(token)

        } catch (err) {
            console.error('Verify OTP error:', err)
            setError(getErrorMessage(err.code))
            setStep('otp')
        }
    }

    // Step 3: Check phone login - existing user or new user
    const checkPhoneLogin = async (token) => {
        try {
            const response = await fetch(`${BACKEND_URL}/api/auth/phone-login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ idToken: token })
            })

            const data = await response.json()
            console.log('Backend response:', data)

            if (data.success) {
                if (data.data.isNewUser) {
                    // New user - show registration form
                    setStep('register')
                } else {
                    // Existing user - login successful
                    onLoginSuccess(auth.currentUser, data.data)
                }
            } else {
                setError(data.message || 'Backend authentication failed')
                setStep('phone')
            }
        } catch (err) {
            console.error('Backend API error:', err)
            setError('Không thể kết nối đến server.')
            setStep('phone')
        }
    }

    // Step 4: Complete registration for new users
    const handleCompleteRegistration = async (e) => {
        e.preventDefault()
        setError('')
        setStep('loading')

        try {
            const response = await fetch(`${BACKEND_URL}/api/auth/complete-registration`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    idToken: idToken,
                    firstName: firstName,
                    lastName: lastName,
                    birthday: birthday
                })
            })

            const data = await response.json()
            console.log('Registration response:', data)

            if (data.success) {
                onLoginSuccess(auth.currentUser, data.data)
            } else {
                setError(data.message || 'Đăng ký thất bại')
                setStep('register')
            }
        } catch (err) {
            console.error('Registration error:', err)
            setError('Không thể kết nối đến server.')
            setStep('register')
        }
    }

    const getErrorMessage = (errorCode) => {
        const messages = {
            'auth/invalid-phone-number': 'Số điện thoại không hợp lệ',
            'auth/too-many-requests': 'Quá nhiều yêu cầu. Vui lòng thử lại sau.',
            'auth/invalid-verification-code': 'Mã OTP không đúng',
            'auth/code-expired': 'Mã OTP đã hết hạn',
            'auth/quota-exceeded': 'Đã vượt quá giới hạn SMS',
        }
        return messages[errorCode] || `Lỗi: ${errorCode}`
    }

    const handleReset = () => {
        setStep('phone')
        setOtp('')
        setError('')
        setConfirmationResult(null)
    }

    return (
        <div className="phone-login">
            <div id="recaptcha-container" ref={recaptchaRef}></div>

            {step === 'phone' && (
                <form onSubmit={handleSendOTP} className="login-form">
                    <h2>📱 Đăng nhập / Đăng ký</h2>

                    <div className="input-group">
                        <label>Số điện thoại:</label>
                        <input
                            type="tel"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            placeholder="+84912345678"
                            required
                        />
                        <small>Nhập số điện thoại với mã quốc gia (+84 cho Việt Nam)</small>
                    </div>

                    {error && <div className="error-message">❌ {error}</div>}

                    <button type="submit" className="submit-btn">
                        Gửi mã OTP
                    </button>

                    <div className="test-info">
                        <strong>💡 Test Phone:</strong>
                        <code>+84912345678 → 123456</code>
                    </div>
                </form>
            )}

            {step === 'otp' && (
                <form onSubmit={handleVerifyOTP} className="login-form">
                    <h2>🔢 Nhập mã OTP</h2>
                    <p>Mã xác thực đã được gửi đến {phoneNumber}</p>

                    <div className="input-group">
                        <label>Mã OTP:</label>
                        <input
                            type="text"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            placeholder="123456"
                            maxLength={6}
                            required
                            autoFocus
                        />
                    </div>

                    {error && <div className="error-message">❌ {error}</div>}

                    <button type="submit" className="submit-btn">Xác nhận</button>
                    <button type="button" onClick={handleReset} className="back-btn">← Quay lại</button>
                </form>
            )}

            {step === 'register' && (
                <form onSubmit={handleCompleteRegistration} className="login-form">
                    <h2>📝 Hoàn tất đăng ký</h2>
                    <p>Số điện thoại: <strong>{phoneNumber}</strong></p>

                    <div className="input-group">
                        <label>Họ:</label>
                        <input
                            type="text"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            placeholder="Nguyễn"
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label>Tên:</label>
                        <input
                            type="text"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            placeholder="Văn A"
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label>Ngày sinh:</label>
                        <input
                            type="date"
                            value={birthday}
                            onChange={(e) => setBirthday(e.target.value)}
                            required
                        />
                    </div>

                    {error && <div className="error-message">❌ {error}</div>}

                    <button type="submit" className="submit-btn">Hoàn tất đăng ký</button>
                </form>
            )}

            {step === 'loading' && (
                <div className="loading">
                    <div className="spinner"></div>
                    <p>Đang xử lý...</p>
                </div>
            )}
        </div>
    )
}

export default PhoneLogin
