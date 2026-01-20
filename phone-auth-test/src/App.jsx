import { useState } from 'react'
import PhoneLogin from './components/PhoneLogin'
import './App.css'

function App() {
    const [user, setUser] = useState(null)
    const [tokens, setTokens] = useState(null)

    const handleLoginSuccess = (userData, tokenData) => {
        setUser(userData)
        setTokens(tokenData)
    }

    const handleLogout = () => {
        setUser(null)
        setTokens(null)
    }

    return (
        <div className="app">
            <h1>🔐 Phone Authentication Test</h1>

            {!tokens ? (
                <PhoneLogin onLoginSuccess={handleLoginSuccess} />
            ) : (
                <div className="success-container">
                    <h2>✅ Đăng nhập thành công!</h2>

                    <div className="token-display">
                        <h3>JWT Tokens từ Backend:</h3>
                        <div className="token-box">
                            <label>Access Token:</label>
                            <textarea readOnly value={tokens.accessToken} rows={3} />
                        </div>
                        <div className="token-box">
                            <label>Refresh Token:</label>
                            <input readOnly value={tokens.refreshToken} />
                        </div>
                        <div className="token-info">
                            <span>Token Type: {tokens.tokenType}</span>
                            <span>Expires In: {tokens.expiresIn}s</span>
                        </div>
                    </div>

                    <button onClick={handleLogout} className="logout-btn">
                        Đăng xuất
                    </button>
                </div>
            )}
        </div>
    )
}

export default App
