import { useState, useEffect } from 'react'
import { useToast } from '../context/ToastContext'
import { getDocuments, deleteDocument } from '../services/api'
import LoadingSpinner from './LoadingSpinner'

export default function DocumentList() {
  const { error: showError, success: showSuccess } = useToast()
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    fetchDocuments()
  }, [])

  const fetchDocuments = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getDocuments()
      setDocuments(data.documents || [])
    } catch (err) {
      const errMsg = typeof err === 'object' ? err.detail || 'Gagal load dokumen' : err
      setError(errMsg)
      showError(errMsg)
      console.error('Error fetching documents:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (filename) => {
    if (!window.confirm(`Delete "${filename}"? Ini akan hapus semua indexed chunks dari search.`)) {
      return
    }

    setDeleting(filename)
    try {
      await deleteDocument(filename)
      setDocuments(docs => docs.filter(d => d.filename !== filename))
      showSuccess(`${filename} dihapus`, 2000)
    } catch (err) {
      const errMsg = typeof err === 'object' ? err.detail || 'Gagal hapus dokumen' : err
      setError(errMsg)
      showError(errMsg)
      console.error('Error deleting document:', err)
    } finally {
      setDeleting(null)
    }
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <LoadingSpinner size="lg" className="justify-center mx-auto mb-3" />
        <p className="text-gray-400">Loading documents...</p>
      </div>
    )
  }

  return (
    <div>
      {error && (
        <div className="bg-red-900/50 border border-red-700 text-red-100 px-4 py-3 rounded mb-4 text-sm">
          <p className="font-semibold">Error</p>
          <p>{error}</p>
        </div>
      )}

      {documents.length === 0 ? (
        <div className="text-center py-12 bg-gray-700/50 rounded-lg border border-gray-600">
          <svg className="w-12 h-12 text-gray-500 mx-auto mb-3" fill="currentColor" viewBox="0 0 20 20">
            <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm0 2h12v10H4V5z" />
          </svg>
          <p className="text-gray-300 font-medium">Belum ada dokumen</p>
          <p className="text-gray-400 text-sm">Upload PDF untuk mulai</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-700 border-b border-gray-600">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-200">Document Name</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-200">Chunks</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-200">Indexed Date</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-200">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {documents.map(doc => (
                <tr key={doc.id} className="hover:bg-gray-700/50 transition">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-red-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm0 2h12v10H4V5z" />
                      </svg>
                      <span className="font-medium text-gray-100 truncate">{doc.filename}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-block bg-blue-900/50 text-blue-300 px-2 py-1 rounded text-xs font-semibold border border-blue-700">
                      {doc.chunk_count} chunks
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">
                    {new Date(doc.indexed_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleDelete(doc.filename)}
                      disabled={deleting === doc.filename}
                      className="text-red-400 hover:text-red-300 hover:underline font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                      {deleting === doc.filename ? 'Deleting...' : 'Delete'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
