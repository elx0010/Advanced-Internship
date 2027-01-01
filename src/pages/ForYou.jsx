import { useState, useEffect, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import Modal from '../components/modal'
import Skeleton from '../components/Skeleton'
import Sidebar from '../components/Sidebar'
import { BookDurationContext } from '../BookDurationContext'
import '../styles/for-you.css'
import '../styles/sidebar.css'

export default function ForYou({ searchQuery, showModal, setShowModal, isSignUp, setIsSignUp, isAuthenticated, setFontSize }) {
  const navigate = useNavigate()
  const { durations, setDurations } = useContext(BookDurationContext)
  const [selectedBook, setSelectedBook] = useState(null)
  const [recommendedBooks, setRecommendedBooks] = useState([])
  const [suggestedBooks, setSuggestedBooks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getBooks()
  }, [])

  useEffect(() => {
    if (!isAuthenticated) {
      setShowModal(true)
    }
  }, [isAuthenticated, setShowModal])

  async function getBooks() {
    setLoading(true)
    try {
      const { data } = await axios.get('https://us-central1-summaristt.cloudfunctions.net/getBooks?status=selected')
      setSelectedBook(data)
      
      const { data: recommendData } = await axios.get('https://us-central1-summaristt.cloudfunctions.net/getBooks?status=recommended')
      setRecommendedBooks(recommendData)

      const { data: suggestData } = await axios.get('https://us-central1-summaristt.cloudfunctions.net/getBooks?status=suggested')
      setSuggestedBooks(suggestData)

      preloadDurations([...data, ...recommendData, ...suggestData])

      setLoading(false)
    } catch (error) {
      console.error('Error fetching books:', error)
      setLoading(false)
    }
  }

  function preloadDurations(books) {
    const newDurations = { ...durations }
    let loadedCount = 0

    books.forEach(book => {
      if (book.audioLink) {
        const audio = new Audio(book.audioLink)
        audio.addEventListener('loadedmetadata', () => {
          newDurations[book.id] = audio.duration
          loadedCount++


          if (loadedCount === books.length) {
            setDurations(newDurations)
            localStorage.setItem('bookDurations', JSON.stringify(newDurations))
          }
        }, { once: true })
      }
    })
  }

  return (
    <div className="for-you__page-wrapper">
      <Sidebar isAuthenticated={isAuthenticated} setFontSize={setFontSize} showModal={showModal} setShowModal={setShowModal} isSignUp={isSignUp} setIsSignUp={setIsSignUp} playerOpen={false} />
      
      {loading ? (
      
      <>
        <div className="for-you__row">
          <div className="for-you__container">
              <div className="for-you__wrapper">
                <div className="for-you__title">Selected just for you</div>
                <div className="selected__book--skeleton">
                  <Skeleton width='100%' height='100%' />
                </div>
                <div className="for-you__title">Recommended For You</div>
                <div className="for-you__sub--title">We think you'll like these</div>
                <div className="recommended__books--wrapper">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="book__card" >
                        <Skeleton width='100%' height='250px'/>
                        <h4 className="book__title--loading"><Skeleton width='100%' height='20px'/></h4>
                        <Skeleton width='100%' height='16px'/>
                        <Skeleton width='100%' height='16px'/>
                        <div className="book__meta">
                          <Skeleton width='100%' height='16px'/>
                        </div>
                      </div>
                    ))}
                </div>

                <div className="for-you__title">Suggested Books</div>
                <div className="for-you__sub--title">Browse those books</div>
                <div className="recommended__books--wrapper">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="book__card" >
                        <Skeleton width='100%' height='250px'/>
                        <h4 className="book__title--loading"><Skeleton width='100%' height='20px'/></h4>
                        <Skeleton width='100%' height='16px'/>
                        <Skeleton width='100%' height='16px'/>
                        <div className="book__meta">
                          <Skeleton width='100%' height='16px'/>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </>

      ) : (
      <>
        <div className="for-you__row">
          <div className="for-you__container">
              <div className="for-you__wrapper">
                <div className="for-you__title">Selected just for you</div>
                <a className="selected__book" href={`/book/${selectedBook[0].id}`}>
                  <div className="selected__book--sub-title">How Constant Innovation Creates Radically Successful Businesses</div>
                  <div className="selected__book--line"></div>
                  <div className="selected__book--content">
                    <figure className="selected__book--image--wrapper">
                      <img src={selectedBook[0].imageLink} alt={selectedBook[0].title} />
                    </figure>
                    <div className="selected__book--text">
                      <div className="selected__book--title">{selectedBook[0].title}</div>
                      <div className="selected__book--author">{selectedBook[0].author}</div>
                      <div className="selected__book--duration-wrapper">
                        <div className="selected__book--icon">
                          <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                            <path d="M8 5v14l11-7z"></path>
                          </svg>
                        </div>
                        <div className="selected__book--duration">{selectedBook[0].duration}</div>
                      </div>
                    </div>
                  </div>
                </a>
          
                <div className="for-you__title">Recommended For You</div>
                <div className="for-you__sub--title">We think you'll like these</div>
                <div className="recommended__books--wrapper">
                  {recommendedBooks.slice(0,5).map((book, i) => (
                    <div key={i} className="book__card" onClick={() => navigate(`/book/${book.id}`)}>
                        {book.subscriptionRequired && <div className="book__badge">Premium</div>}
                        <img src={book.imageLink} alt={book.title} className="book__cover" />
                      <h4 className="book__title">{book.title}</h4>
                      <p className="book__author">{book.author}</p>
                      <p className="book__description">{book.subTitle}</p>
                      <div className="book__meta">
                        <span className="book__duration">
                          <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 14"></polyline>
                          </svg>
                          {durations[book.id] ? Math.floor(durations[book.id] / 60) + ':' + String(Math.floor(durations[book.id] % 60)).padStart(2, '0') : book.duration || '03:24'}
                        </span>
                        <span className="book__rating">
                          <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 1024 1024" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                            <path d="M908.1 353.1l-253.9-36.9L540.7 86.1c-3.1-6.3-8.9-10.1-15.7-10.1-6.8 0-12.6 3.9-15.7 10.1l-113.5 230.1-253.9 36.9c-7 1-13.1 5.3-16.6 11.3-3.5 6-3.8 13-1 19.5l184.4 179.5-43.5 253.1c-1.1 6.9-.1 14 3 20.4 3.1 6.4 8.5 11 14.9 13.6 6.3 2.6 13.4 2.6 19.8.1l227.9-119.7 227.9 119.7c3.3 1.7 6.9 2.6 10.5 2.6 3.6 0 7.2-.9 10.5-2.6 6.4-2.6 11.8-7.2 14.9-13.6 3.1-6.4 4-13.5 3-20.4l-43.5-253.1 184.4-179.5c2.8-6.5 2.5-13.5-1-19.5-3.5-6-9.6-10.3-16.6-11.3z"></path>
                          </svg>
                          {book.averageRating}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="for-you__title">Suggested Books</div>
                <div className="for-you__sub--title">Browse those books</div>
                <div className="recommended__books--wrapper">
                  {suggestedBooks.slice(0,5).map((book, i) => (
                    <div key={i} className="book__card" onClick={() => navigate(`/book/${book.id}`)}>
                        {book.subscriptionRequired && <div className="book__badge">Premium</div>}
                        <img src={book.imageLink} alt={book.title} className="book__cover" />
                      <h4 className="book__title">{book.title}</h4>
                      <p className="book__author">{book.author}</p>
                      <p className="book__description">{book.subTitle}</p>
                      <div className="book__meta">
                        <span className="book__duration">
                          <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 14"></polyline>
                          </svg>
                          {durations[book.id] ? Math.floor(durations[book.id] / 60) + ':' + String(Math.floor(durations[book.id] % 60)).padStart(2, '0') : book.duration || '03:24'}
                        </span>
                        <span className="book__rating">
                          <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 1024 1024" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                            <path d="M908.1 353.1l-253.9-36.9L540.7 86.1c-3.1-6.3-8.9-10.1-15.7-10.1-6.8 0-12.6 3.9-15.7 10.1l-113.5 230.1-253.9 36.9c-7 1-13.1 5.3-16.6 11.3-3.5 6-3.8 13-1 19.5l184.4 179.5-43.5 253.1c-1.1 6.9-.1 14 3 20.4 3.1 6.4 8.5 11 14.9 13.6 6.3 2.6 13.4 2.6 19.8.1l227.9-119.7 227.9 119.7c3.3 1.7 6.9 2.6 10.5 2.6 3.6 0 7.2-.9 10.5-2.6 6.4-2.6 11.8-7.2 14.9-13.6 3.1-6.4 4-13.5 3-20.4l-43.5-253.1 184.4-179.5c2.8-6.5 2.5-13.5-1-19.5-3.5-6-9.6-10.3-16.6-11.3z"></path>
                          </svg>
                          {book.rating}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        {showModal && <Modal isSignUp={isSignUp} setIsSignUp={setIsSignUp} onClose={() => setShowModal(false)} />}
      </>
      )}
    </div>
  )
}
