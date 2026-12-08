import { useState } from 'react'
import { SessionProvider } from './context/SessionContext'
import ChatPage from './pages/ChatPage'
import AdminPage from './pages/AdminPage'

function App() {
  const [currentPage, setCurrentPage] = useState('chat')

  return (
    <SessionProvider>
      <div className="min-h-screen bg-gray-100">
        {/* Navigation */}
        <nav className="bg-white shadow-md">
          <div className="max-w-6xl mx-auto px-4 py-4 flex gap-4">
            <button
              onClick={() => setCurrentPage('chat')}
              className={`px-4 py-2 rounded font-medium transition ${
                currentPage === 'chat'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Chat
            </button>
            <button
              onClick={() => setCurrentPage('admin')}
              className={`px-4 py-2 rounded font-medium transition ${
                currentPage === 'admin'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Admin Dashboard
            </button>
          </div>
        </nav>

        {/* Page Content */}
        <main className="max-w-6xl mx-auto py-8">
          {currentPage === 'chat' ? <ChatPage /> : <AdminPage />}
        </main>
      </div>
    </SessionProvider>
  )
}

export default App
