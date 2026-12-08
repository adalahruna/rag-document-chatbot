import { useEffect } from 'react'
import { useSession } from '../context/SessionContext'
import ChatWindow from '../components/ChatWindow'

export default function ChatPage() {
  const { sessionId, createNewSession } = useSession()

  useEffect(() => {
    if (!sessionId) {
      createNewSession()
    }
  }, [])

  if (!sessionId) {
    return <div className="text-center py-8">Initializing chat...</div>
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h1 className="text-3xl font-bold mb-4">RAG Document Q&A</h1>
      <ChatWindow />
    </div>
  )
}
