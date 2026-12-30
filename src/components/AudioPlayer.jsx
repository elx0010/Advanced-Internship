import { useState, useEffect, useRef, useContext } from 'react'
import { MdPlayArrow, MdPause, MdForward10, MdReplay10 } from 'react-icons/md'
import '../styles/player.css'
import { BookDurationContext } from '../BookDurationContext'
import Skeleton from '../components/Skeleton'

export default function AudioPlayer({ book }) {
  const audioRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const { durations, setDurations } = useContext(BookDurationContext)
  const duration = durations[book.id] ?? 0
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    
    if (!audio) return

    const updateTime = () => setCurrentTime(audio.currentTime)
    const updateDuration = () => {
        if (Number.isFinite(audio.duration)) {
            const newDurations = {
            ...durations,
            [book.id]: audio.duration,
            }
            setDurations(newDurations)
            setLoading(false)
            localStorage.setItem('bookDurations', JSON.stringify(newDurations))
        }
    }
    const handlePlay = () => setIsPlaying(true)
    const handlePause = () => setIsPlaying(false)

    audio.addEventListener('timeupdate', updateTime)
    audio.addEventListener('loadedmetadata', updateDuration)
    audio.addEventListener('play', handlePlay)
    audio.addEventListener('pause', handlePause)

    return () => {
      audio.removeEventListener('timeupdate', updateTime)
      audio.removeEventListener('loadedmetadata', updateDuration)
      audio.removeEventListener('play', handlePlay)
      audio.removeEventListener('pause', handlePause)
    }
  }, [book.id, setDurations])

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
      } else {
        audioRef.current.play()
      }
    }
  }

  const skipForward = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.min(audioRef.current.currentTime + 10, duration)
    }
  }

  const skipBackward = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.max(audioRef.current.currentTime - 10, 0)
    }
  }

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`
  }

  const handleProgressClick = (e) => {
    const bar = e.currentTarget
    const rect = bar.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const percentage = clickX / rect.width
    const newTime = percentage * duration
    audioRef.current.currentTime = newTime
  }

  const handleProgressMouseDown = (e) => {
    const bar = e.currentTarget
    const rect = bar.getBoundingClientRect()

    const handleMouseMove = (moveEvent) => {
      const clickX = moveEvent.clientX - rect.left
      const percentage = Math.max(0, Math.min(1, clickX / rect.width))
      audioRef.current.currentTime = percentage * duration
    }

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  return (

    loading ? (
      <>
        <div className="player__bottom-bar">
          <div className="player__bar-content">
            <div className="player__bar-left">
              <div className="player__bar-cover skeleton__white"></div>
              <div className="player__bar-info">
                <h3 className="player__bar-title skeleton__white"></h3>
                <p className="player__bar-author skeleton__white"></p>
              </div>
            </div>

            <div className="player__bar-center">
              <button className="player__bar-btn player__bar-btn-skip">
                <MdReplay10 />
              </button>
              <button className="player__bar-btn player__bar-btn-play">
                <MdPlayArrow />
              </button>
              <button className="player__bar-btn player__bar-btn-skip">
                <MdForward10 />
              </button>
            </div>

            <div className="player__bar-right">
              <span className="player__bar-time">00:00</span>
              <div className="player__bar-progress">
                <div className="player__bar-progress-fill"></div>
              </div>
              <span className="player__bar-time">00:00</span>
            </div>
          </div>
        </div>
    </>

    ) : (
    <>
      <audio ref={audioRef} src={book.audioLink} />
      
      <div className="player__bottom-bar">
        <div className="player__bar-content">
          <div className="player__bar-left">
            <div className="player__bar-cover">
              <img src={book.imageLink} alt={book.title} />
            </div>
            <div className="player__bar-info">
              <h3 className="player__bar-title">{book.title}</h3>
              <p className="player__bar-author">{book.author}</p>
            </div>
          </div>

          <div className="player__bar-center">
            <button className="player__bar-btn player__bar-btn-skip" onClick={skipBackward}>
              <MdReplay10 />
            </button>
            <button className="player__bar-btn player__bar-btn-play" onClick={togglePlayPause}>
              {isPlaying ? <MdPause /> : <MdPlayArrow />}
            </button>
            <button className="player__bar-btn player__bar-btn-skip" onClick={skipForward}>
              <MdForward10 />
            </button>
          </div>

          <div className="player__bar-right">
            <span className="player__bar-time">{formatTime(currentTime)}</span>
            <div className="player__bar-progress" onClick={handleProgressClick} onMouseDown={handleProgressMouseDown}>
              <div className="player__bar-progress-fill" style={{ width: `${(currentTime / duration) * 100 || 0}%` }}></div>
            </div>
            <span className="player__bar-time">{formatTime(duration)}</span>
          </div>
        </div>
      </div>
    </>
    )
  )
}