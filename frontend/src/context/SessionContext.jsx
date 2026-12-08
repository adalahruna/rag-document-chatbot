import React, { createContext, useContext, useState, useEffect } from 'react'

const SessionContext = createContext()

export const SessionProvider = ({ children }) => {
  const [sessionId, setSessionId] = useState(null)
  const [messages, setMessages] = useState([])
  const [documents, setDocuments] = useState([])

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

  const createNewSession = () => {
    const newSessionId = `session-${Date.now()}`
    setSessionId(newSessionId)
    setMessages([])
    setDocuments([])
    localStorage.setItem('sessionId', newSessionId)
    localStorage.removeItem('messages')
  }

  const addMessage = (role, content, sources = null) => {
    setMessages(prev => [...prev, { role, content, sources, timestamp: new Date().toISOString() }])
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
