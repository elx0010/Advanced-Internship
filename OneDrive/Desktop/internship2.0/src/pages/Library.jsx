import { useState, useEffect, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'
import { BookDurationContext } from '../BookDurationContext'
import Skeleton from '../components/Skeleton'
import Sidebar from '../components/Sidebar'
import '../styles/library.css'
import Modal from '../components/modal'

export default function Library({ isAuthenticated, showModal, setShowModal, isSignUp, setIsSignUp, setFontSize }) {
  const navigate = useNavigate()
  const [libraryBooks, setLibraryBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const { durations } = useContext(BookDurationContext)

  useEffect(() => {
    if (isAuthenticated) {
      fetchLibrary()
    }
  }, [isAuthenticated])


  async function getLibrary() {
    try {
    const user = auth.currentUser
    const userDoc = await getDoc(doc(db, 'users', user.uid))
    const library = userDoc.data().library || []

    return library
    } catch (err) {
      console.error('Error fetching library:', err)
      return []
    }
  }

  async function fetchLibrary() {
    setLoading(true)
    const library = await getLibrary()
    const books = await Promise.all(
      library.map(async (item) => {
        const { data } = await axios.get(`https://us-central1-summaristt.cloudfunctions.net/getBook?id=${item.bookId}`)
        return data
      })
    )
    setLibraryBooks(books)
    setLoading(false)
  }

  return (
    <div className="library__page-wrapper">
      <Sidebar isAuthenticated={isAuthenticated} setFontSize={setFontSize} showModal={showModal} setShowModal={setShowModal} isSignUp={isSignUp} setIsSignUp={setIsSignUp} playerOpen={false} />
      
      {isAuthenticated ? (
        loading ? (
          <div className="library__row">
            <div className="library__container">
              <div className="library__wrapper">
                <div className="library__title">My Library</div>
                <div className="library__books--wrapper">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="library__book--card">
                      <Skeleton width='100%' height='250px'/>
                      <h4 className="library__book--title"><Skeleton width='100%' height='20px'/></h4>
                      <Skeleton width='100%' height='16px'/>
                      <Skeleton width='100%' height='16px'/>
                      <div className="library__book--meta">
                        <Skeleton width='100%' height='16px'/>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="library__row">
            <div className="library__container">
              <div className="library__wrapper">
                <div className="library__title">My Library</div>
                <div className="library__sub--title">{libraryBooks.length} Item{libraryBooks.length !== 1 ? 's' : ''}</div>
                <div className="library__books--wrapper">
                  {libraryBooks.map((book, i) => (
                    <div key={i} className="library__book--card" onClick={() => navigate(`/book/${book.id}`)}>
                      {book.subscriptionRequired ? <div className="library__book--badge">Premium</div> : <></>}
                      <img src={book.imageLink} alt={book.title} className="library__book--cover" />
                      <h4 className="library__book--title">{book.title}</h4>
                      <p className="library__book--author">{book.author}</p>
                      <p className="library__book--description">{book.subTitle}</p>
                      <div className="library__book--meta">
                        <span className="library__book--duration">
                          <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 14"></polyline>
                          </svg>
                          {durations[book.id] ? Math.floor(durations[book.id] / 60) + ':' + String(Math.floor(durations[book.id] % 60)).padStart(2, '0') : book.duration || '03:24'}
                        </span>
                        <span className="library__book--rating">
                          <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 1024 1024" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                            <path d="M908.1 353.1l-253.9-36.9L540.7 86.1c-3.1-6.3-8.9-10.1-15.7-10.1-6.8 0-12.6 3.9-15.7 10.1l-113.5 230.1-253.9 36.9c-7 1-13.1 5.3-16.6 11.3-3.5 6-3.8 13-1 19.5l184.4 179.5-43.5 253.1c-1.1 6.9-.1 14 3 20.4 3.1 6.4 8.5 11 14.9 13.6 6.3 2.6 13.4 2.6 19.8.1l227.9-119.7 227.9 119.7c3.3 1.7 6.9 2.6 10.5 2.6 3.6 0 7.2-.9 10.5-2.6 6.4-2.6 11.8-7.2 14.9-13.6 3.1-6.4 4-13.5 3-20.4l-43.5-253.1 184.4-179.5c2.8-6.5 2.5-13.5-1-19.5-3.5-6-9.6-10.3-16.6-11.3z"></path>
                          </svg>
                          {book.averageRating}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )
      ) : (
        <div className='loggedOut__content'>
          <div className='undraw__logo'>
            <img src={undraw} alt="" className="" />
          </div>
          <h2 className="library__login--title">Log in to your account to see your library</h2>
          <button className="library__login--button" onClick={() => setShowModal(true)}>Login</button>
        </div>
      )}
      {showModal && <Modal isSignUp={isSignUp} setIsSignUp={setIsSignUp} onClose={() => setShowModal(false)} />}
    </div>
  )
}
