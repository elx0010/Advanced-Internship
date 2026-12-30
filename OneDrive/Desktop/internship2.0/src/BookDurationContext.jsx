import { createContext, useState } from 'react'

export const BookDurationContext = createContext(null)

export function BookDurationProvider({ children }) {
  
  const [durations, setDurations] = useState(() => {
    const saved = localStorage.getItem('bookDurations')
    return saved ? JSON.parse(saved) : {}
  })

  return (
    <BookDurationContext.Provider value={{ durations, setDurations }}>
      {children}
    </BookDurationContext.Provider>
  )
}