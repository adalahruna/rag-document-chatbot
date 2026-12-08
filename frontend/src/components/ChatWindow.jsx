import { useRef, useEffect, useState } from 'react'
import { useSession } from '../context/SessionContext'
import { sendMessage } from '../services/api'

export default function ChatWindow() {
  const { sessionId, messages, addMessage, clearChat } = useSession()
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!input.trim()) return
    if (!sessionId) {
      setError('No active session. Please wait for chat to initialize.')
      return
    }

    const userMessage = input.trim()
    setInput('')
    setError(null)
    
    // Add user message to chat
    addMessage('user', userMessage)

    setLoading(true)
    try {
      const response = await sendMessage(sessionId, userMessage, 4, [])
      addMessage('assistant', response.jawaban, response.sumber, response.latensi_detik)
    } catch (err) {
      const errorMsg = typeof err === 'object' ? err.detail || JSON.stringify(err) : err
      setError(errorMsg)
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto bg-gradient-to-b from-gray-50 to-white p-4 space-y-4">
        {messages.length === 0 && (
          <div className="h-full flex items-center justify-center">
            <div className="text-center text-gray-400">
              <svg className="w-16 h-16 mx-auto mb-4 opacity-20" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 5a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V5z"></path>
              </svg>
              <p className="text-sm">No messages yet.</p>
              <p className="text-xs text-gray-300">Upload documents to get started</p>
            </div>
          </div>
        )}
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-sm px-4 py-3 rounded-lg shadow-sm ${
                msg.role === 'user'
                  ? 'bg-blue-500 text-white rounded-br-none'
                  : 'bg-gray-200 text-gray-900 rounded-bl-none'
              }`}
            >
              <p className="text-sm break-words">{msg.content}</p>
              
              {/* Latency badge for assistant messages */}
              {msg.role === 'assistant' && msg.latency && (
                <p className="text-xs opacity-60 mt-1">⚡ {msg.latency.toFixed(2)}s</p>
              )}
              
              {/* Sources section */}
              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-2 pt-2 border-t border-current border-opacity-20">
                  <p className="font-semibold text-xs opacity-70 mb-1">Sources:</p>
                  <ul className="space-y-0.5">
                    {msg.sources.map((source, i) => (
                      <li key={i} className="text-xs opacity-70">
                        📄 {source.file} - p.{source.halaman}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-200 text-gray-900 px-4 py-3 rounded-lg rounded-bl-none">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 text-sm">
          <p className="font-semibold">Error</p>
          <p>{error}</p>
        </div>
      )}

      {/* Input Area */}
      <div className="border-t bg-white p-4">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={sessionId ? 'Ask a question...' : 'Loading...'}
            disabled={loading || !sessionId}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:bg-gray-100"
          />
          <button
            type="submit"
            disabled={loading || !input.trim() || !sessionId}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition font-medium"
          >
            {loading ? 'Sending...' : 'Send'}
          </button>
          <button
            type="button"
            onClick={clearChat}
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium"
          >
            Clear
          </button>
        </form>
      </div>
    </div>
  )
}
