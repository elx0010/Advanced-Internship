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
import Search from './components/Search'
import SearchResultsModal from './components/SearchResultsModal'
import { BookDurationProvider } from './BookDurationContext'
import Settings from './pages/Settings'
import './styles/sidebar.css'
import './App.css'

function AppRoutes() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [isSignUp, setIsSignUp] = useState(false)
  const [playerOpen, setPlayerOpen] = useState(false)
  const [fontSize, setFontSize] = useState('medium')
  const [searchQuery, setSearchQuery] = useState('')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [showSearchResults, setShowSearchResults] = useState(false)
  const location = useLocation()


useEffect(() => {
  if (location.pathname.startsWith('/player/')) {
    setPlayerOpen(true)
  } else {
    setPlayerOpen(false)
  }
}, [location.pathname])  

useEffect(() => {
  if (!searchQuery.trim()) {
    setShowSearchResults(false)
    return
  }
  const timer = setTimeout(() => setShowSearchResults(true), 300)
  return () => clearTimeout(timer)
}, [searchQuery])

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
              <Search 
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onMenuClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                onClear={() => setSearchQuery('')}
              />
            </div>
            {showSearchResults && (
              <SearchResultsModal query={searchQuery} onClose={() => setShowSearchResults(false)} />
            )}
          </div>
        </div>
      )}
      
      <div className={`sidebar__overlay ${isMobileMenuOpen && showSidebar ? 'sidebar__overlay--visible' : ''}`} onClick={() => setIsMobileMenuOpen(false)}></div>
      <div>
        <Sidebar isAuthenticated={isAuthenticated} setFontSize={setFontSize} playerOpen={playerOpen} setShowModal={setShowModal} setIsSignUp={setIsSignUp} setIsAuthenticated={setIsAuthenticated} isMobileOpen={isMobileMenuOpen && showSidebar} setIsMobileOpen={setIsMobileMenuOpen}/>
        <Routes>
          <Route path="/" element={isAuthenticated ? <Navigate to="/for-you" /> : <Landing showModal={showModal} setShowModal={setShowModal} isSignUp={isSignUp} setIsSignUp={setIsSignUp}/>} />
          <Route path="/for-you" element={<ForYou searchQuery={searchQuery} showModal={showModal} setShowModal={setShowModal} isSignUp={isSignUp} setIsSignUp={setIsSignUp} isAuthenticated={isAuthenticated} setIsAuthenticated={setIsAuthenticated}/>} />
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
