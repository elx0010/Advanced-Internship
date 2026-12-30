import { useState, useEffect, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { debounce } from 'lodash-es'
import Skeleton from './Skeleton'
import { BookDurationContext } from '../BookDurationContext'
import '../styles/search-results-modal.css'

const API = 'https://us-central1-summaristt.cloudfunctions.net/getBooks?status='
let allBooksPromise = null

const fetchAllBooks = async () => {
  if (!allBooksPromise) {
    allBooksPromise = Promise.all(
      ['selected', 'recommended', 'suggested'].map((status) => axios.get(API + status))
    )
      .then((responses) => {
        const byId = new Map()
        responses.flatMap((res) => res.data || []).forEach((book) => byId.set(book.id, book))
        return [...byId.values()]
      })
      .catch((err) => {
        allBooksPromise = null
        throw err
      })
  }
  return allBooksPromise
}

const debouncedFetch = debounce(fetchAllBooks, 300)

export default function SearchResultsModal({ query, onClose }) {
  const navigate = useNavigate()
  const [allBooks, setAllBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const { durations } = useContext(BookDurationContext)

  useEffect(() => {
    let cancelled = false
    fetchAllBooks()
      .then((books) => !cancelled && setAllBooks(books))
      .catch((err) => console.error('Search error:', err))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [])

  const term = query.trim().toLowerCase()
  const results = allBooks.filter((book) => book.title.toLowerCase().includes(term))

  const handleBookClick = (bookId) => {
    navigate(`/book/${bookId}`)
    onClose()
  }

  return (
    <div className="search-modal__overlay" onClick={onClose}>
      <div className="search-modal__content" onClick={(e) => e.stopPropagation()}>
        {loading ? (
          <div className="search-modal__list">
            {[1, 2, 3].map((i) => (
              <div key={i} className="search-modal__item-skeleton">
                <Skeleton width='80px' height='84px' />
                <div className="search-modal__item-info">
                  <Skeleton width='100%' height='16px' />
                  <Skeleton width='60%' height='14px' />
                </div>
              </div>
            ))}
          </div>
        ) : results.length > 0 ? (
          <div className="search-modal__list">
            {results.map((book, i) => (
              <div
                key={i}
                className="search-modal__item"
                onClick={() => handleBookClick(book.id)}
              >
                <div className="search-modal__item-image-container">
                  <img
                    src={book.imageLink}
                    alt={book.title}
                    className="search-modal__item-image"
                  />
                </div>
                <div className="search-modal__item-info">
                  <h4 className="search-modal__item-title">{book.title}</h4>
                  <p className="search-modal__item-author">{book.author}</p>
                  <span className="search-modal__item-duration">
                    <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="12" cy="12" r="10"></circle>
                      <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    {durations[book.id]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="search-modal__empty">
            <p>No books found</p>
          </div>
        )}
      </div>
    </div>
  )
}
