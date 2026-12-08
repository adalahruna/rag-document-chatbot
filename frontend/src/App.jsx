import { useState } from 'react'
import { SessionProvider } from './context/SessionContext'
import { ToastProvider } from './context/ToastContext'
import { ErrorBoundary } from './components/ErrorBoundary'
import ToastContainer from './components/ToastContainer'
import ChatPage from './pages/ChatPage'
import AdminPage from './pages/AdminPage'

function App() {
  const [currentPage, setCurrentPage] = useState('chat')

  return (
    <ErrorBoundary>
      <ToastProvider>
        <SessionProvider>
          <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex flex-col">
            {/* Header */}
            <header className="bg-black/50 backdrop-blur border-b border-gray-700">
              <div className="max-w-7xl mx-auto w-full px-4 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2 md:gap-3 min-w-0">
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 md:w-6 md:h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2 5a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V5z" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <h1 className="text-lg md:text-xl font-bold text-white truncate">RAG Document Chatbot</h1>
                    <p className="text-xs md:text-xs text-gray-400 hidden sm:block">AI-powered document Q&A</p>
                  </div>
                </div>
              </div>
            </header>

            {/* Navigation */}
            <nav className="bg-gray-800/50 backdrop-blur border-b border-gray-700">
              <div className="max-w-7xl mx-auto w-full px-4 py-2 md:py-3 flex gap-2">
                <button
                  onClick={() => setCurrentPage('chat')}
                  className={`flex-1 md:flex-none px-4 md:px-6 py-2 rounded-lg font-medium transition text-sm md:text-base ${
                    currentPage === 'chat'
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2 5a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2h-2.93a1 1 0 00-.946.662l-.556 1.667a1 1 0 01-.946.662H5.5a1 1 0 01-.946-.662l-.556-1.667A1 1 0 003.5 17H4a2 2 0 01-2-2V5z" />
                    </svg>
                    <span className="hidden sm:inline">Chat</span>
                  </span>
                </button>
                <button
                  onClick={() => setCurrentPage('admin')}
                  className={`flex-1 md:flex-none px-4 md:px-6 py-2 rounded-lg font-medium transition text-sm md:text-base ${
                    currentPage === 'admin'
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
                    </svg>
                    <span className="hidden sm:inline">Admin</span>
                  </span>
                </button>
              </div>
            </nav>

            {/* Main Content */}
            <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-4 md:py-8">
              {currentPage === 'chat' ? <ChatPage /> : <AdminPage />}
            </main>

            {/* Footer */}
            <footer className="bg-black/50 backdrop-blur border-t border-gray-700">
              <div className="max-w-7xl mx-auto w-full px-4 py-4 md:py-6 text-center text-gray-400 text-xs md:text-sm">
                <p>Built with RAG, React & FastAPI • <a href="https://github.com" className="text-blue-400 hover:text-blue-300">GitHub</a></p>
              </div>
            </footer>
          </div>
          
          <ToastContainer />
        </SessionProvider>
      </ToastProvider>
    </ErrorBoundary>
  )
}

export default App
