import { useState, useEffect } from 'react'
import { getDocuments, deleteDocument } from '../services/api'

export default function DocumentList() {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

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
      setError(typeof err === 'object' ? err.detail || 'Failed to load documents' : err)
      console.error('Error fetching documents:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (filename) => {
    if (!window.confirm(`Delete "${filename}"? This will remove it from search.`)) {
      return
    }

    try {
      await deleteDocument(filename)
      setDocuments(docs => docs.filter(d => d.filename !== filename))
    } catch (err) {
      setError(typeof err === 'object' ? err.detail || 'Failed to delete document' : err)
      console.error('Error deleting document:', err)
    }
  }

  if (loading) {
    return <div className="text-center py-4 text-gray-500">Loading documents...</div>
  }

  return (
    <div>
      <h3 className="font-semibold text-lg mb-3">Uploaded Documents</h3>
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded mb-4 text-sm">
          {error}
        </div>
      )}
      {documents.length === 0 ? (
        <p className="text-gray-400 text-sm">No documents uploaded yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left">Name</th>
                <th className="px-4 py-2 text-left">Chunks</th>
                <th className="px-4 py-2 text-left">Date</th>
                <th className="px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {documents.map(doc => (
                <tr key={doc.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-2 font-medium">{doc.filename}</td>
                  <td className="px-4 py-2">{doc.chunk_count}</td>
                  <td className="px-4 py-2 text-xs text-gray-500">
                    {new Date(doc.indexed_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-2">
                    <button
                      onClick={() => handleDelete(doc.filename)}
                      className="text-red-500 hover:text-red-700 text-sm font-semibold hover:underline"
                    >
                      Delete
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
