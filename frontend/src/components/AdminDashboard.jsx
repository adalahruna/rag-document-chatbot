import { useState, useEffect } from 'react'
import { getStatistics } from '../services/api'
import DocumentUpload from './DocumentUpload'
import DocumentList from './DocumentList'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('upload')

  useEffect(() => {
    fetchStats()
    const interval = setInterval(fetchStats, 10000) // Refresh every 10s
    return () => clearInterval(interval)
  }, [])

  const fetchStats = async () => {
    try {
      const data = await getStatistics()
      setStats(data)
    } catch (err) {
      console.error('Failed to fetch stats:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleUploadComplete = () => {
    fetchStats()
  }

  return (
    <div className="space-y-6">
      {/* Stats Card */}
      {stats && (
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-gray-600 text-sm">Total Questions</p>
            <p className="text-2xl font-bold text-blue-600">{stats.total_pertanyaan}</p>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-gray-600 text-sm">Avg Latency</p>
            <p className="text-2xl font-bold text-green-600">{stats.rata_rata_latensi_detik}s</p>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <p className="text-gray-600 text-sm">Total Tokens</p>
            <p className="text-2xl font-bold text-purple-600">{stats.total_token_terpakai}</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b">
        <button
          onClick={() => setActiveTab('upload')}
          className={`px-4 py-2 font-semibold transition ${
            activeTab === 'upload'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Upload Documents
        </button>
        <button
          onClick={() => setActiveTab('list')}
          className={`px-4 py-2 font-semibold transition ${
            activeTab === 'list'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Document List
        </button>
      </div>

      {/* Content */}
      <div>
        {activeTab === 'upload' && <DocumentUpload onUploadComplete={handleUploadComplete} />}
        {activeTab === 'list' && <DocumentList />}
      </div>
    </div>
  )
}
