import { useEffect } from 'react'
import { useSession } from '../context/SessionContext'
import ChatWindow from '../components/ChatWindow'
import LoadingSpinner from '../components/LoadingSpinner'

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
          <LoadingSpinner size="lg" className="mx-auto mb-4" />
          <p className="text-gray-400">Starting chat session...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full h-96 md:h-screen lg:h-screen flex flex-col">
      <ChatWindow />
    </div>
  )
}
