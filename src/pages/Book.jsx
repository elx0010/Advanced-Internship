import { useState, useEffect, useContext } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { MdMic, MdLightbulb, MdBook, MdBookmark, MdBookmarkBorder } from 'react-icons/md'
import Modal from '../components/modal'
import Skeleton from '../components/Skeleton'
import '../styles/book.css'
import { BookDurationContext } from '../BookDurationContext'
import { doc, getDoc, updateDoc, arrayUnion, setDoc, collection, getDocs } from 'firebase/firestore'
import { db } from '../firebase'
import { auth } from '../firebase'

export default function Book({ isAuthenticated, setShowModal, showModal, setIsSignUp, isSignUp }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { durations } = useContext(BookDurationContext)
  const [inLibrary, setInLibrary] = useState(false)
  const [hasPremium, setHasPremium] = useState(false)
  const duration = durations[id]

  useEffect(() => {
    getBook()
  }, [id])

  useEffect(() => {
    if (book && isAuthenticated) {
      checkLibrary()
      checkPremiumStatus()
    } else {
      setInLibrary(false)
      setHasPremium(false)
    }
  }, [book, isAuthenticated, id])

  async function checkPremiumStatus() {
    try {
      const user = auth.currentUser
      if (!user) return
      
      const subscriptionsRef = collection(db, 'customers', user.uid, 'subscriptions')
      const subscriptionsSnap = await getDocs(subscriptionsRef)
      
      let isPremium = false
      if (!subscriptionsSnap.empty) {
        subscriptionsSnap.forEach((doc) => {
          const subData = doc.data()
          if ((subData.status === 'active' || subData.status === 'trialing') && !isPremium) {
            isPremium = true
          }
        })
      }
      setHasPremium(isPremium)
    } catch (err) {
      console.error('Error checking premium status:', err)
      setHasPremium(false)
    }
  }

  async function checkLibrary() {
    try {
      const user = auth.currentUser
      if (!user) return
      const userDoc = await getDoc(doc(db, 'users', user.uid))
      if (userDoc.exists()) {
        const library = userDoc.data().library || []
        const bookInLibrary = library.some(item => item.bookId === id)
        setInLibrary(bookInLibrary)
      }
    } catch (err) {
      console.error(err)
    }
  }

  async function getBook() {
      setLoading(true)
      setError(null)
      try {
        const { data } = await axios.get(`https://us-central1-summaristt.cloudfunctions.net/getBook?id=${id}`)
        setBook(data)
        setLoading(false)
      } catch (err) {
        setError(err.message)
        setLoading(false)
      }
  }

  const handleRead = () => {
    if (!isAuthenticated) {
      setShowModal(true)
    } else if (book.subscriptionRequired && !hasPremium) {
      navigate('/choose-plan')
    } else {
      navigate(`/player/${id}`)
    }
  }

  const handleListen = () => {
    if (!isAuthenticated) {
      setShowModal(true)
    } else if (book.subscriptionRequired && !hasPremium) {
      navigate('/choose-plan')
    } else {
      navigate(`/player/${id}`)
    }
  }

  const addToLibrary = async () => {
    if (!isAuthenticated) {
      setShowModal(true)
      return
    }

    try {
      const user = auth.currentUser
      if (!user) {
        alert('Authentication issue. Please log out and log back in.')
        return
      }
      
      const userDoc = doc(db, 'users', user.uid)
      
      if (inLibrary) {
        const userDocSnap = await getDoc(userDoc)
        if (userDocSnap.exists()) {
          const library = userDocSnap.data().library || []
          const updatedLibrary = library.filter(item => item.bookId !== book.id)
          await updateDoc(userDoc, { library: updatedLibrary })
          setInLibrary(false)
        }
      } else {
        try {
          await updateDoc(userDoc, {
            library: arrayUnion({
              bookId: book.id,
              addedAt: new Date(),
            })
          })
        } catch (e) {
          if (e.code === 'failed-precondition') {

            alert('You appear to be offline. Please check your internet connection.')
            return
          }
          if (e.code === 'not-found') {
            await setDoc(userDoc, {
              library: [{
                bookId: book.id,
                addedAt: new Date(),
              }]
            }, { merge: true })
          } else {
            throw e
          }
        }
        setInLibrary(true)
      }
    } catch (err) {
      console.error('Error in addToLibrary:', err)
      alert('Error: ' + err.message)
    }
  }


  const formattedDuration = duration == null
  ? book.duration || 'N/A'
  : `${Math.floor(duration / 60)}:${String(Math.floor(duration % 60)).padStart(2, '0')}`

  return (

    loading ? (

      <div className="book__row">
      <div className="book__container">
        <div className="inner__book">
          <div className="inner__book--content">
            <Skeleton width='70%' height='32px' />
            <Skeleton width='40%' height='20px' />
            <Skeleton width='200px' height='20px' />
            
            <div className="inner__book--stats">
              <div className="inner__book--stat">
                <Skeleton width='150px' height='20px' />
              </div>
              <div className="inner__book--stat">
                <Skeleton width='150px' height='20px' />
              </div>
              <div className="inner__book--stat">
                <Skeleton width='150px' height='20px' />
              </div>
              <div className="inner__book--stat">
                <Skeleton width='150px' height='20px' />
              </div>
            </div>

            <div className="inner__book--buttons">
                <Skeleton width='100px' height='44px' />
                <Skeleton width='100px' height='44px' />
            </div>

            <div className="inner__book--add">
              <Skeleton width='250px' height='44px' />
            </div>

            <div className="inner__book--about">
              <Skeleton width='40%' height='24px' />
              <div className="inner__book--categories">
                <Skeleton width='80%' height='200px' />
              </div>
              <div className="inner__book--summary">
                <Skeleton width='80%' height='200px' />
              </div>
            </div>
          </div>

          <figure className="inner__book--img">
            <Skeleton width='300px' height='300px' borderRadius='8px' />
          </figure>
        </div>
      </div>
    </div>

    ) : (
      <div className="book__row">
      <div className="book__container">
        <div className="inner__book">
          <figure className="inner__book--img">
            <img src={book.imageLink} alt={book.title} />
          </figure>
          <div className="inner__book--content">
            <h1 className="inner__book--title">{book.title}</h1>
            <p className="inner__book--author">{book.author}</p>
            <h3 className="book__description">{book.subTitle}</h3>
            
            <div className="inner__book--stats">
              <div className="inner__book--stat">
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 1024 1024" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M908.1 353.1l-253.9-36.9L540.7 86.1c-3.1-6.3-8.9-10.1-15.7-10.1-6.8 0-12.6 3.9-15.7 10.1l-113.5 230.1-253.9 36.9c-7 1-13.1 5.3-16.6 11.3-3.5 6-3.8 13-1 19.5l184.4 179.5-43.5 253.1c-1.1 6.9-.1 14 3 20.4 3.1 6.4 8.5 11 14.9 13.6 6.3 2.6 13.4 2.6 19.8.1l227.9-119.7 227.9 119.7c3.3 1.7 6.9 2.6 10.5 2.6 3.6 0 7.2-.9 10.5-2.6 6.4-2.6 11.8-7.2 14.9-13.6 3.1-6.4 4-13.5 3-20.4l-43.5-253.1 184.4-179.5c2.8-6.5 2.5-13.5-1-19.5-3.5-6-9.6-10.3-16.6-11.3z"></path>
                </svg>
                <span>{"" + (book.averageRating || 'N/A')} ({book.totalRating || '0'} ratings)</span>
              </div>
              <div className="inner__book--stat">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <span>{formattedDuration}</span>
              </div>
              <div className="inner__book--stat">
                <MdMic />
                <span>{book.type}</span>
              </div>
              <div className="inner__book--stat">
                <MdLightbulb />
                <span>{book.keyIdeas} Key ideas</span>
              </div>
            </div>

            <div className="inner__book--buttons">
              <button className="inner__book--btn-read" onClick={handleRead}>
                <MdBook />
                <span>Read</span>
              </button>
              <button className="inner__book--btn-listen" onClick={handleListen}>
                <MdMic />
                <span>Listen</span>
              </button>
            </div>

            <div className="inner__book--add" onClick={addToLibrary}>
              <div className='inner__book--icon'>{inLibrary ?<MdBookmark /> : <MdBookmarkBorder />}</div>
              <span className='inner__book--library'>{inLibrary ? 'Remove From My Library' : 'Add Title To My Library'}</span>
            </div>

            <div className="inner__book--about">
              <h3 className="inner__book--about-title">What's it about?</h3>
              <div className="inner__book--categories">
                 {book.tags.map((tag, index) => (
                    <span key={index} className="inner__book--tag">
                      {tag}
                    </span>
                  ))}
              </div>

              <p className="inner__book--summary">{book.bookDescription}</p>
              {book.authorDescription && (
                <div className="inner__book--author-section">
                  <h2 className="inner__book--author-title">About the author</h2>
                  <p className="inner__book--author-bio">{book.authorDescription}</p>
                </div>
              )}
            </div>
          </div>

          
        </div>
      </div>
      {showModal && <Modal isSignUp={isSignUp} setIsSignUp={setIsSignUp} onClose={() => setShowModal(false)} />}
    </div>
  )
    
  )
}
