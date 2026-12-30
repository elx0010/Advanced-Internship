import { MdClose } from 'react-icons/md'
import { FaUser } from 'react-icons/fa'
import { FcGoogle } from 'react-icons/fc'
import { useState, useEffect } from 'react'
import '../styles/modal.css'
import { auth, db } from "../firebase.js"
import { doc, setDoc} from 'firebase/firestore'
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  GoogleAuthProvider, 
  signInWithPopup,
  signInAnonymously
} from "firebase/auth"

function Modal({ isSignUp, setIsSignUp, onClose }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [])

  const createSubscriptionStatus = async (user) => {
    try {
      await setDoc(doc(db, 'users', user.uid), {
        email: user.email,
        subscriptionStatus: 'Basic',
        createdAt: new Date(),
        lastLogin: new Date()
      })
    } catch (error) {
      console.error(error)
    }
  }


  const handleGuestLogin = async () => {
    setLoading(true)
    try {
      const result = await signInAnonymously(auth)
      await setDoc(doc(db, 'users', result.user.uid), {
        email: result.user.email || 'Guest',
        subscriptionStatus: 'Premium',
        createdAt: new Date(),
        lastLogin: new Date()
      })
      onClose()
    } catch (error) {
      alert(error.message)
    }
    setLoading(false)
  }


  const handleGoogleLogin = async () => {
    setLoading(true)
    try {
      const provider = new GoogleAuthProvider()
      const result = await signInWithPopup(auth, provider)
      await createSubscriptionStatus(result.user)
      onClose()
    } catch (error) {
      alert(error.message)
    }
    setLoading(false)
  }


  const handleEmailAuth = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (isSignUp) {
        const result = await createUserWithEmailAndPassword(auth, email, password)
        await createSubscriptionStatus(result.user)
      } else {
        await signInWithEmailAndPassword(auth, email, password)
      }
      setEmail("")
      setPassword("")
      setError('')
      onClose()
    } catch (error) {
      setError(error.message)
    }
    setLoading(false)
  }

  return (
    <div className="auth">
        <div className="auth_content">
            <button className="modal__close" onClick={onClose}>
              <MdClose />
            </button>
            
            <div className="auth__title">{isSignUp ? 'Sign up to Summarist' : 'Log in to Summarist'}</div>
            {error && <div className="error__text">{error}</div>}
            <button className="guest__btn" onClick={handleGuestLogin} disabled={loading}>
              <FaUser /> Login as a Guest
            </button>
            
            <div className="auth__separator">
              <span>or</span>
            </div>
            
            <button className="google__btn" onClick={handleGoogleLogin} disabled={loading}>
              <span className="google__icon"><FcGoogle /></span>
              Login with Google
            </button>
            
            <div className="auth__separator">
              <span>or</span>
            </div>
            
            <form className="auth__main--form" onSubmit={handleEmailAuth}>
                <input 
                  type="email" 
                  placeholder="Email Address" 
                  className="auth__input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <input 
                  type="password" 
                  placeholder="Password" 
                  className="auth__input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button type="submit" className="btn auth__submit--btn" disabled={loading}>
                  {isSignUp ? 'Sign Up' : 'Login'}
                </button>
            </form>
            
            <a className="auth__forgot--link">Forgot your password?</a>
            
            <a className="auth__signup--link" onClick={() => setIsSignUp(!isSignUp)}>
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}
            </a>
        </div>
    </div>
  )
}

export default Modal