import { useRef, useEffect, useState } from 'react'
import { useSession } from '../context/SessionContext'
import { useToast } from '../context/ToastContext'
import { sendMessage } from '../services/api'
import LoadingSpinner from './LoadingSpinner'

export default function ChatWindow() {
  const { sessionId, messages, addMessage, clearChat } = useSession()
  const { error: showError } = useToast()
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
      showError('Session belum siap')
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
      showError(`Jawaban diterima dalam ${response.latensi_detik.toFixed(2)}s`, 2000) // Quick success feedback
    } catch (err) {
      const errorMsg = typeof err === 'object' ? err.detail || JSON.stringify(err) : err
      setError(errorMsg)
      showError('Gagal mengirim pertanyaan')
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-gray-900 to-gray-800 rounded-lg shadow-2xl overflow-hidden">
      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="h-full flex items-center justify-center">
            <div className="text-center text-gray-400">
              <svg className="w-16 h-16 mx-auto mb-4 opacity-30" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 5a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V5z"></path>
              </svg>
              <p className="text-sm">Belum ada pesan</p>
              <p className="text-xs text-gray-500">Upload dokumen untuk memulai</p>
            </div>
          </div>
        )}
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
            style={{
              animation: 'fadeIn 0.3s ease-out'
            }}
          >
            <style>{`
              @keyframes fadeIn {
                from {
                  opacity: 0;
                  transform: translateY(10px);
                }
                to {
                  opacity: 1;
                  transform: translateY(0);
                }
              }
            `}</style>
            <div
              className={`max-w-sm px-4 py-3 rounded-lg shadow-md transition-all hover:shadow-lg ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : 'bg-gray-700 text-gray-100 rounded-bl-none'
              }`}
            >
              <p className="text-sm break-words leading-relaxed">{msg.content}</p>
              
              {/* Latency badge for assistant messages */}
              {msg.role === 'assistant' && msg.latency && (
                <p className="text-xs opacity-60 mt-2 pt-2 border-t border-current border-opacity-20">
                  ⚡ {msg.latency.toFixed(2)}s
                </p>
              )}
              
              {/* Sources section */}
              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-3 pt-3 border-t border-current border-opacity-20">
                  <p className="font-semibold text-xs opacity-70 mb-2">Sources:</p>
                  <ul className="space-y-1">
                    {msg.sources.map((source, i) => (
                      <li key={i} className="text-xs opacity-70 flex items-center gap-1">
                        <span className="text-lg">📄</span>
                        <span>{source.file} · p.{source.halaman}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start animate-fadeIn">
            <div className="bg-gray-700 text-gray-100 px-4 py-3 rounded-lg rounded-bl-none flex items-center gap-3">
              <LoadingSpinner size="sm" />
              <span className="text-sm">Sedang memproses...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-900/50 border-l-4 border-red-500 text-red-100 px-4 py-3 text-sm animate-slideDown">
          <p className="font-semibold">Error</p>
          <p>{error}</p>
        </div>
      )}

      {/* Input Area */}
      <div className="border-t border-gray-700 bg-gray-900 p-4">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={sessionId ? 'Tanya tentang dokumen...' : 'Loading...'}
            disabled={loading || !sessionId}
            className="flex-1 px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:bg-gray-900 transition"
          />
          <button
            type="submit"
            disabled={loading || !input.trim() || !sessionId}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition font-medium"
          >
            {loading ? <LoadingSpinner size="sm" /> : 'Kirim'}
          </button>
          <button
            type="button"
            onClick={clearChat}
            className="px-6 py-2 bg-gray-700 text-gray-100 rounded-lg hover:bg-gray-600 transition font-medium"
          >
            Clear
          </button>
        </form>
      </div>
    </div>
  )
}
