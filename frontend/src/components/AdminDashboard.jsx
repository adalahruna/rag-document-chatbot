import { useState, useEffect } from 'react'
import { useToast } from '../context/ToastContext'
import { getStatistics } from '../services/api'
import DocumentUpload from './DocumentUpload'
import DocumentList from './DocumentList'
import LoadingSpinner from './LoadingSpinner'

export default function AdminDashboard() {
  const { error: showError } = useToast()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('upload')
  const [autoRefresh, setAutoRefresh] = useState(true)

  useEffect(() => {
    fetchStats()
    if (!autoRefresh) return
    
    const interval = setInterval(fetchStats, 10000) // Refresh every 10s
    return () => clearInterval(interval)
  }, [autoRefresh])

  const fetchStats = async () => {
    try {
      const data = await getStatistics()
      setStats(data)
    } catch (err) {
      console.error('Failed to fetch stats:', err)
      showError('Gagal mengambil statistik')
    } finally {
      setLoading(false)
    }
  }

  const handleUploadComplete = () => {
    fetchStats()
    setActiveTab('list')
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Usage Statistics</h2>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded"
            />
            <span className="text-sm text-gray-300">Auto-refresh (10s)</span>
          </label>
        </div>
        
        {loading ? (
          <div className="text-center py-8 text-gray-400 flex items-center justify-center gap-2">
            <LoadingSpinner size="sm" />
            <span>Loading statistics...</span>
          </div>
        ) : stats ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Total Queries */}
            <div className="bg-gradient-to-br from-blue-900/40 to-blue-800/40 border border-blue-700 rounded-lg p-6 shadow-sm hover:shadow-md transition">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-gray-300 text-sm font-medium">Total Questions</p>
                  <p className="text-3xl font-bold text-blue-400 mt-1">{stats.total_pertanyaan}</p>
                </div>
                <svg className="w-8 h-8 text-blue-500 opacity-50" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 5a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V5z" />
                </svg>
              </div>
            </div>

            {/* Average Latency */}
            <div className="bg-gradient-to-br from-green-900/40 to-green-800/40 border border-green-700 rounded-lg p-6 shadow-sm hover:shadow-md transition">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-gray-300 text-sm font-medium">Avg Latency</p>
                  <p className="text-3xl font-bold text-green-400 mt-1">{stats.rata_rata_latensi_detik.toFixed(2)}s</p>
                </div>
                <svg className="w-8 h-8 text-green-500 opacity-50" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.293 7.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 5.414V15a1 1 0 11-2 0V5.414L6.707 7.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            </div>

            {/* Total Tokens */}
            <div className="bg-gradient-to-br from-purple-900/40 to-purple-800/40 border border-purple-700 rounded-lg p-6 shadow-sm hover:shadow-md transition">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-gray-300 text-sm font-medium">Tokens Used</p>
                  <p className="text-3xl font-bold text-purple-400 mt-1">{(stats.total_token_terpakai / 1000).toFixed(1)}k</p>
                </div>
                <svg className="w-8 h-8 text-purple-500 opacity-50" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z" />
                </svg>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Tabs */}
      <div className="bg-gray-800 rounded-lg shadow-sm border border-gray-700 overflow-hidden">
        <div className="flex border-b border-gray-700">
          <button
            onClick={() => setActiveTab('upload')}
            className={`flex-1 px-4 py-3 font-semibold text-sm transition ${
              activeTab === 'upload'
                ? 'border-b-2 border-blue-500 text-blue-400 bg-gray-700/50'
                : 'text-gray-400 hover:bg-gray-700/30'
            }`}
          >
            <span className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M5.5 13a3.5 3.5 0 01-.369-6.98 4 4 0 117.753-1.3A4.5 4.5 0 1113.5 13H11V9.413l1.293 1.293a1 1 0 001.414-1.414l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13H5.5z" />
              </svg>
              <span className="hidden sm:inline">Upload Documents</span>
              <span className="sm:hidden">Upload</span>
            </span>
          </button>
          <button
            onClick={() => setActiveTab('list')}
            className={`flex-1 px-4 py-3 font-semibold text-sm transition ${
              activeTab === 'list'
                ? 'border-b-2 border-blue-500 text-blue-400 bg-gray-700/50'
                : 'text-gray-400 hover:bg-gray-700/30'
            }`}
          >
            <span className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M5 3a2 2 0 00-2 2v2h2V5h10v2h2V5a2 2 0 00-2-2H5z" />
                <path fillRule="evenodd" d="M3 8h14v7a2 2 0 01-2 2H5a2 2 0 01-2-2V8zm5 10a1 1 0 100-2 1 1 0 000 2zm7 0a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
              </svg>
              <span className="hidden sm:inline">Document List</span>
              <span className="sm:hidden">List</span>
            </span>
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {activeTab === 'upload' && <DocumentUpload onUploadComplete={handleUploadComplete} />}
          {activeTab === 'list' && <DocumentList />}
        </div>
      </div>
    </div>
  )
}
