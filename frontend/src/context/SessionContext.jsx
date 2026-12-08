import React, { createContext, useContext, useState, useEffect } from 'react'
import { createSession } from '../services/api'

const SessionContext = createContext()

export const SessionProvider = ({ children }) => {
  const [sessionId, setSessionId] = useState(null)
  const [messages, setMessages] = useState([])
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(false)

  // Initialize session on mount
  useEffect(() => {
    const storedSessionId = localStorage.getItem('sessionId')
    if (storedSessionId) {
      setSessionId(storedSessionId)
      // Optionally restore messages from localStorage
      const storedMessages = localStorage.getItem('messages')
      if (storedMessages) {
        try {
          setMessages(JSON.parse(storedMessages))
        } catch (e) {
          console.error('Failed to restore messages:', e)
        }
      }
    }
  }, [])

  // Save messages to localStorage whenever they change
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('messages', JSON.stringify(messages))
    }
  }, [messages])

  const createNewSession = async () => {
    setLoading(true)
    try {
      const session = await createSession(documents.map(d => d.filename))
      setSessionId(session.session_id)
      setMessages([])
      setDocuments([])
      localStorage.setItem('sessionId', session.session_id)
      localStorage.removeItem('messages')
    } catch (error) {
      console.error('Failed to create session:', error)
    } finally {
      setLoading(false)
    }
  }

  const addMessage = (role, content, sources = null, latency = null) => {
    setMessages(prev => [...prev, { role, content, sources, latency, timestamp: new Date().toISOString() }])
  }

  const clearChat = () => {
    setMessages([])
    localStorage.removeItem('messages')
  }

  return (
    <SessionContext.Provider
      value={{
        sessionId,
        messages,
        documents,
        setDocuments,
        addMessage,
        createNewSession,
        clearChat,
        loading,
      }}
    >
      {children}
    </SessionContext.Provider>
  )
}

export const useSession = () => {
  const context = useContext(SessionContext)
  if (!context) {
    throw new Error('useSession must be used within SessionProvider')
  }
  return context
}
