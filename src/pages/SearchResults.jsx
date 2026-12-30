import { useState, useEffect, useContext } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { MdClose } from 'react-icons/md'
import Search from '../components/Search'
import Skeleton from '../components/Skeleton'
import { BookDurationContext } from '../BookDurationContext'
import '../styles/search-results.css'

export default function SearchResults() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const query = searchParams.get('q') || ''
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const { durations } = useContext(BookDurationContext)

  useEffect(() => {
    if (query) {
      searchBooks()
    }
  }, [query])

  async function searchBooks() {
    setLoading(true)
    try {
      const { data } = await axios.get(`https://us-central1-summaristt.cloudfunctions.net/searchBooks?query=${encodeURIComponent(query)}`)
      setResults(data || [])
    } catch (err) {
      console.error('Search error:', err)
      setResults([])
    }
    setLoading(false)
  }

  return (
    <div className="search-results__wrapper">
      <div className="search-results__header">
        <Search />
        <button className="search-results__close" onClick={() => navigate(-1)}>
          <MdClose />
        </button>
      </div>

      <div className="search-results__container">
        {loading ? (
          <div className="search-results__loading">
            {[1, 2, 3].map((i) => (
              <div key={i} className="search-results__item-skeleton">
                <Skeleton width='120px' height='160px' borderRadius='8px' />
                <div className="search-results__item-info">
                  <Skeleton width='100%' height='20px' />
                  <Skeleton width='70%' height='16px' />
                  <Skeleton width='100%' height='40px' />
                </div>
              </div>
            ))}
          </div>
        ) : results.length > 0 ? (
          <>
            <div className="search-results__detailed">
              {results.map((book, i) => (
                <div key={i} className="search-results__detailed-item" onClick={() => navigate(`/book/${book.id}`)}>
                  <img src={book.imageLink} alt={book.title} className="search-results__detailed-image" />
                  <div className="search-results__detailed-content">
                    <h3 className="search-results__detailed-title">{book.title}</h3>
                    <p className="search-results__detailed-author">{book.author}</p>
                    <p className="search-results__detailed-description">{book.subTitle}</p>
                    <div className="search-results__detailed-meta">
                      <span>
                        <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                          <circle cx="12" cy="12" r="10"></circle>
                          <polyline points="12 6 12 12 16 14"></polyline>
                        </svg>
                        {durations[book.id] ? Math.floor(durations[book.id] / 60) + ':' + String(Math.floor(durations[book.id] % 60)).padStart(2, '0') : book.duration || '03:24'}
                      </span>
                      <span>
                        <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 1024 1024" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                          <path d="M908.1 353.1l-253.9-36.9L540.7 86.1c-3.1-6.3-8.9-10.1-15.7-10.1-6.8 0-12.6 3.9-15.7 10.1l-113.5 230.1-253.9 36.9c-7 1-13.1 5.3-16.6 11.3-3.5 6-3.8 13-1 19.5l184.4 179.5-43.5 253.1c-1.1 6.9-.1 14 3 20.4 3.1 6.4 8.5 11 14.9 13.6 6.3 2.6 13.4 2.6 19.8.1l227.9-119.7 227.9 119.7c3.3 1.7 6.9 2.6 10.5 2.6 3.6 0 7.2-.9 10.5-2.6 6.4-2.6 11.8-7.2 14.9-13.6 3.1-6.4 4-13.5 3-20.4l-43.5-253.1 184.4-179.5c2.8-6.5 2.5-13.5-1-19.5-3.5-6-9.6-10.3-16.6-11.3z"></path>
                        </svg>
                        {book.averageRating}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="search-results__grid">
              {results.map((book, i) => (
                <div key={i} className="search-results__grid-item" onClick={() => navigate(`/book/${book.id}`)}>
                  <img src={book.imageLink} alt={book.title} className="search-results__grid-cover" />
                  <h4 className="search-results__grid-title">{book.title}</h4>
                  <p className="search-results__grid-author">{book.author}</p>
                  <p className="search-results__grid-description">{book.subTitle}</p>
                  <div className="search-results__grid-meta">
                    <span>
                      <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                      </svg>
                      {durations[book.id] ? Math.floor(durations[book.id] / 60) + ':' + String(Math.floor(durations[book.id] % 60)).padStart(2, '0') : book.duration || '03:24'}
                    </span>
                    <span>
                      <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 1024 1024" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                        <path d="M908.1 353.1l-253.9-36.9L540.7 86.1c-3.1-6.3-8.9-10.1-15.7-10.1-6.8 0-12.6 3.9-15.7 10.1l-113.5 230.1-253.9 36.9c-7 1-13.1 5.3-16.6 11.3-3.5 6-3.8 13-1 19.5l184.4 179.5-43.5 253.1c-1.1 6.9-.1 14 3 20.4 3.1 6.4 8.5 11 14.9 13.6 6.3 2.6 13.4 2.6 19.8.1l227.9-119.7 227.9 119.7c3.3 1.7 6.9 2.6 10.5 2.6 3.6 0 7.2-.9 10.5-2.6 6.4-2.6 11.8-7.2 14.9-13.6 3.1-6.4 4-13.5 3-20.4l-43.5-253.1 184.4-179.5c2.8-6.5 2.5-13.5-1-19.5-3.5-6-9.6-10.3-16.6-11.3z"></path>
                      </svg>
                      {book.averageRating}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="search-results__empty">
            <p>No books found</p>
          </div>
        )}
      </div>
    </div>
  )
}
