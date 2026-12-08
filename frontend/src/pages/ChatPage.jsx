import { useEffect } from 'react'
import { useSession } from '../context/SessionContext'
import ChatWindow from '../components/ChatWindow'

export default function ChatPage() {
  const { sessionId, createNewSession, loading } = useSession()

  useEffect(() => {
    if (!sessionId) {
      createNewSession()
    }
  }, [])

  if (!sessionId && loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="inline-block animate-spin">
            <svg className="w-12 h-12 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <p className="text-gray-400 mt-2">Starting chat session...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-xl overflow-hidden min-h-96">
      <ChatWindow />
    </div>
  )
}
