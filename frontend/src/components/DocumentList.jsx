import { useState, useEffect } from 'react'

export default function DocumentList() {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Placeholder: In production, fetch from /documents endpoint
  useEffect(() => {
    // TODO: Implement fetch from API
    setDocuments([])
  }, [])

  if (loading) {
    return <div className="text-center py-4">Loading documents...</div>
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
                <tr key={doc.id} className="border-t">
                  <td className="px-4 py-2">{doc.filename}</td>
                  <td className="px-4 py-2">{doc.chunk_count}</td>
                  <td className="px-4 py-2 text-xs text-gray-500">{doc.indexed_at}</td>
                  <td className="px-4 py-2">
                    <button className="text-red-500 hover:text-red-700 text-sm font-semibold">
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
