import React, { useState } from 'react'
import { FaSearch } from 'react-icons/fa'
import '../styles/search.css'
import SearchResultsModal from './SearchResultsModal'

function Search() {
  const [searchQuery, setSearchQuery] = useState('')
  const [showResults, setShowResults] = useState(false)

  const handleChange = (e) => {
    setSearchQuery(e.target.value)
  }

  const handleSubmit = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      setShowResults(true)
    }
  }

  return (
    <>
      <div className="search__container">
        <input 
          type="text" 
          className="search__input" 
          placeholder="Search for books"
          value={searchQuery}
          onChange={handleChange}
          onKeyDown={handleSubmit}
        />
        <FaSearch className="search__icon" />
      </div>
      
      {showResults && (
        <SearchResultsModal 
          query={searchQuery} 
          onClose={() => setShowResults(false)} 
        />
      )}
    </>
  )
}

export default Search