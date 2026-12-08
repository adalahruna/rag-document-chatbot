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
      addMessage('assistant', response.jawaban, response.sumber)
    } catch (err) {
      const errorMsg = typeof err === 'object' ? err.detail || JSON.stringify(err) : err
      setError(errorMsg)
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-96">
      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto mb-4 bg-gray-50 rounded-lg p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 py-8">
            No messages yet. Upload some documents and start chatting!
          </div>
        )}
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                msg.role === 'user'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-300 text-black'
              }`}
            >
              <p className="text-sm">{msg.content}</p>
              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-2 text-xs opacity-75">
                  <p className="font-semibold">Sources:</p>
                  {msg.sources.map((source, i) => (
                    <p key={i}>
                      {source.file} - Page {source.halaman}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-300 text-black px-4 py-2 rounded-lg">
              <p className="text-sm animate-pulse">Thinking...</p>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-2 text-sm">
          {error}
        </div>
      )}

      {/* Input Area */}
      <form onSubmit={handleSendMessage} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question..."
          disabled={loading || !sessionId}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={loading || !input.trim() || !sessionId}
          className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 transition"
        >
          Send
        </button>
        <button
          type="button"
          onClick={clearChat}
          className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
        >
          Clear
        </button>
      </form>
    </div>
  )
}
