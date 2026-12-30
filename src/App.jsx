import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { auth } from './firebase'
import { onAuthStateChanged } from 'firebase/auth'
import ForYou from './pages/ForYou'
import Library from './pages/Library'
import Book from './pages/Book'
import Player from './pages/Player'
import Landing from './pages/Landing'
import Sidebar from './components/Sidebar'
import Sales from './pages/Sales'
import SearchResultsModal from './components/SearchResultsModal'
import { BookDurationProvider } from './BookDurationContext'
import Settings from './pages/Settings'
import './App.css'

function AppRoutes() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [isSignUp, setIsSignUp] = useState(false)
  const [playerOpen, setPlayerOpen] = useState(false)
  const [fontSize, setFontSize] = useState('medium')
  const [searchQuery, setSearchQuery] = useState('')
  const [showSearchResults, setShowSearchResults] = useState(false)
  const location = useLocation()

  useEffect(() => {
    if (!searchQuery.trim()) {
      setShowSearchResults(false)
      return
    }
    const timer = setTimeout(() => setShowSearchResults(true), 300)
    return () => clearTimeout(timer)
  }, [searchQuery])


useEffect(() => {
  if (location.pathname.startsWith('/player/')) {
    setPlayerOpen(true)
  } else {
    setPlayerOpen(false)
  }
}, [location.pathname])  


useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    setIsAuthenticated(!!user)
    setLoading(false)
  })

  return unsubscribe
}, [])  

  const showSidebar = location.pathname !== '/' && location.pathname !== '/choose-plan'

  if (loading) return null

  return (
    <>
      {showSidebar && (
        <div className="search__background">
          <div className="search__wrapper">
            <div className="search__content row">
              <div className="search">
                <div className="search__input--wrapper">
                  <input
                    className="search__input"
                    placeholder="Search for books"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button className="search__clear" onClick={() => setSearchQuery('')} aria-label="Clear search">
                      <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" height="1.4em" width="1.4em" xmlns="http://www.w3.org/2000/svg">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                      </svg>
                    </button>
                  )}
                  <div className="search__icon">
                    <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 1024 1024" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                      <path d="M909.6 854.5L649.9 594.8C690.2 542.7 712 479 712 412c0-80.2-31.3-155.4-87.9-212.1-56.6-56.7-132-87.9-212.1-87.9s-155.5 31.3-212.1 87.9C143.2 256.5 112 331.8 112 412c0 80.1 31.3 155.5 87.9 212.1C256.5 680.8 331.8 712 412 712c67 0 130.6-21.8 182.7-62l259.7 259.6a8.2 8.2 0 0 0 11.6 0l43.6-43.5a8.2 8.2 0 0 0 0-11.6zM570.4 570.4C528 612.7 471.8 636 412 636s-116-23.3-158.4-65.6C211.3 528 188 471.8 188 412s23.3-116.1 65.6-158.4C296 211.3 352.2 188 412 188s116.1 23.2 158.4 65.6S636 352.2 636 412s-23.3 116.1-65.6 158.4z"></path>
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {showSearchResults && (
        <SearchResultsModal query={searchQuery} onClose={() => setShowSearchResults(false)} />
      )}
      <div>
        {showSidebar && <Sidebar isAuthenticated={isAuthenticated} setFontSize={setFontSize} playerOpen={playerOpen} setShowModal={setShowModal} setIsSignUp={setIsSignUp} setIsAuthenticated={setIsAuthenticated}/>}
        <Routes>
          <Route path="/" element={isAuthenticated ? <Navigate to="/for-you" /> : <Landing showModal={showModal} setShowModal={setShowModal} isSignUp={isSignUp} setIsSignUp={setIsSignUp}/>} />
          <Route path="/for-you" element={<ForYou showModal={showModal} setShowModal={setShowModal} isSignUp={isSignUp} setIsSignUp={setIsSignUp} isAuthenticated={isAuthenticated} setIsAuthenticated={setIsAuthenticated}/>} />
          <Route path="/library" element={<Library showModal={showModal} setShowModal={setShowModal} isSignUp={isSignUp} setIsSignUp={setIsSignUp} isAuthenticated={isAuthenticated} setIsAuthenticated={setIsAuthenticated}/>} />
          <Route path="/book/:id" element={<Book isSignUp={isSignUp} setIsSignUp={setIsSignUp} showModal={showModal} setShowModal={setShowModal} isAuthenticated={isAuthenticated}/>} />
          <Route path="/player/:id" element={<Player fontSize={fontSize} />} />
          <Route path='/choose-plan' element={<Sales />} />
          <Route path='/settings' element={<Settings isSignUp={isSignUp} setIsSignUp={setIsSignUp} showModal={showModal} setShowModal={setShowModal} isAuthenticated={isAuthenticated} />} />
        </Routes>
      </div>
    </>
  )
}

export default function App() {
  return (
    <BookDurationProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </BookDurationProvider>
  )
}
