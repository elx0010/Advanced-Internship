import { Link } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { auth } from '../firebase'
import { MdSearch } from 'react-icons/md'
import { MdHelpOutline } from 'react-icons/md'
import logo from '../../assets/logo.png'
import '../styles/sidebar.css'

export default function Sidebar({ isAuthenticated, setFontSize, showModal, setShowModal, isSignUp, setIsSignUp, playerOpen, isMobileOpen, setIsMobileOpen }) {

  const handleLogout = async () => {
    try {
      await signOut(auth)
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const handleLinkClick = () => {
    setIsMobileOpen(false)
  }

  return (
    <>
      <div className={`sidebar__overlay ${isMobileOpen ? 'sidebar__overlay--visible' : ''}`} onClick={() => setIsMobileOpen(false)}></div>
      <div className={`sidebar ${isMobileOpen ? 'sidebar--mobile-open' : ''}`}>
      <div className="sidebar__logo">
        <img src={logo} alt="logo" />
      </div>
      <div className="sidebar__wrapper">
        <div className="sidebar__top">
          <Link to="/for-you" className="sidebar__link--wrapper" onClick={handleLinkClick}>
            <div className="sidebar__link--line"></div>
            <div className="sidebar__icon--wrapper">
              <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 1024 1024" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                <path d="M946.5 505L560.1 118.8l-25.9-25.9a31.5 31.5 0 0 0-44.4 0L77.5 505a63.9 63.9 0 0 0-18.8 46c.4 35.2 29.7 63.3 64.9 63.3h42.5V940h691.8V614.3h43.4c17.1 0 33.2-6.7 45.3-18.8a63.6 63.6 0 0 0 18.7-45.3c0-17-6.7-33.1-18.8-45.2zM568 868H456V664h112v204zm217.9-325.7V868H632V640c0-22.1-17.9-40-40-40H432c-22.1 0-40 17.9-40 40v228H238.1V542.3h-96l370-369.7 23.1 23.1L882 542.3h-96.1z"></path>
              </svg>
            </div>
            <div className="sidebar__link--text">For you</div>
          </Link>
          <Link to="/library" className="sidebar__link--wrapper" onClick={handleLinkClick}>
            <div className="sidebar__link--line"></div>
            <div className="sidebar__icon--wrapper">
              <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 16 16" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                <path d="M2 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v13.5a.5.5 0 0 1-.777.416L8 13.101l-5.223 2.815A.5.5 0 0 1 2 15.5V2zm2-1a1 1 0 0 0-1 1v12.566l4.723-2.482a.5.5 0 0 1 .554 0L13 14.566V2a1 1 0 0 0-1-1H4z"></path>
              </svg>
            </div>
            <div className="sidebar__link--text">My Library</div>
          </Link>
          <div className="sidebar__link--wrapper sidebar__link--not-allowed">
            <div className="sidebar__link--line"></div>
            <div className="sidebar__icon--wrapper">
              <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                <path d="M17.75 7L14 3.25l-10 10V17h3.75L17.75 7zm2.96-2.96c.39-.39.39-1.02 0-1.41L18.37.29c-.39-.39-1.02-.39-1.41 0L15.96 2.3l3.75 3.75 2.96-2.96z"></path>
              </svg>
            </div>
            <div className="sidebar__link--text">Highlights</div>
          </div>
          <div className="sidebar__link--wrapper sidebar__link--not-allowed">
            <div className="sidebar__link--line"></div>
            <div className="sidebar__icon--wrapper">
              <MdSearch />
            </div>
            <div className="sidebar__link--text">Search</div>
          </div>
          {playerOpen &&
            <div className="sidebar__font-sizes">
              <button onClick={() => setFontSize('small')} className="sidebar__font-btn" style={{ fontSize: '12px' }}>Aa</button>
              <button onClick={() => setFontSize('medium')} className="sidebar__font-btn" style={{ fontSize: '14px' }}>Aa</button>
              <button onClick={() => setFontSize('large')} className="sidebar__font-btn" style={{ fontSize: '16px' }}>Aa</button>
              <button onClick={() => setFontSize('xlarge')} className="sidebar__font-btn" style={{ fontSize: '18px' }}>Aa</button>
            </div>
          }

        </div>
        <div className={playerOpen ? "sidebar__bottom sidebar--with-player" : 'sidebar__bottom'}>
          <Link to='/settings' className="sidebar__link--wrapper" style={{ cursor: 'pointer' }} onClick={handleLinkClick}>
            <div className="sidebar__link--line"></div>
            <div className="sidebar__icon--wrapper">
              <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.62l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.49.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.48.1.62l2.03 1.58c-.05.3-.07.62-.07.94 0 .32.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.62l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.49-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.48-.1-.62l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"></path>
              </svg>
            </div>
            <div className="sidebar__link--text">Settings</div>
          </Link>
          <div className="sidebar__link--wrapper sidebar__link--not-allowed">
            <div className="sidebar__link--line"></div>
            <div className="sidebar__icon--wrapper">
              <MdHelpOutline />
            </div>
            <div className="sidebar__link--text">Help & Support</div>
          </div>
          <div className="sidebar__link--wrapper" onClick={() => { 
            if (isAuthenticated) {
              handleLogout()
            } else {
              setShowModal(true)
              setIsSignUp(false)
            }
          }} style={{ cursor: 'pointer' }}>
            <div className="sidebar__link--line"></div>
            <div className="sidebar__icon--wrapper">
              <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"></path>
              </svg>
            </div>
            <div className="sidebar__link--text">{isAuthenticated ? 'Logout' : 'Login'}</div>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}
