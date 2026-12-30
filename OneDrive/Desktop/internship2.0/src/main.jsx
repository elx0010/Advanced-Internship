import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { BookDurationProvider } from './BookDurationContext'

ReactDOM.createRoot(document.getElementById('root')).render(
    <BookDurationProvider>
    <App />
    </BookDurationProvider>
)
