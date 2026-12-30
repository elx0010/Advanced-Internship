import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import AudioPlayer from '../components/AudioPlayer'
import Skeleton from '../components/Skeleton'
import '../styles/player.css'

export default function Player({ fontSize }) {
  const { id } = useParams()
  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getBook()
  }, [id])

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
  
  return (
    <div className="player__wrapper">
      {loading ? (
        <div className="player__main">
          <div class="loading__circle"></div>
        </div>
      ) : (
        <div className="player__main">
          <div className="player__header">
            <h1 className="player__title">{book.title}</h1>
          </div>

          <div className={`player__content font-size-${fontSize}`}>
            {book.summary.split('\n\n').filter(para => para.trim()).map((para, idx) => (
              <p key={idx}>{para.trim()}</p>
            ))}
          </div>
        </div>
      )}

      {book && <AudioPlayer book={book} />}
    </div>
  )
}
