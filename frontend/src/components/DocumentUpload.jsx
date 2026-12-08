import { useState, useRef } from 'react'
import { uploadDocument } from '../services/api'

export default function DocumentUpload({ onUploadComplete }) {
  const [files, setFiles] = useState([])
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState({})
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files || [])
    setFiles(selectedFiles)
    setError(null)
  }

  const handleUpload = async () => {
    if (files.length === 0) {
      setError('Please select at least one file')
      return
    }

    setUploading(true)
    setError(null)
    const uploadedFiles = []

    for (const file of files) {
      try {
        setUploadProgress(prev => ({ ...prev, [file.name]: 0 }))
        const response = await uploadDocument(file)
        uploadedFiles.push(response)
        setUploadProgress(prev => ({ ...prev, [file.name]: 100 }))
      } catch (err) {
        setError(`Failed to upload ${file.name}: ${err.detail || err}`)
        console.error('Upload error:', err)
      }
    }

    setUploading(false)
    setFiles([])
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    if (onUploadComplete) {
      onUploadComplete(uploadedFiles)
    }
  }

  return (
    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 bg-gray-50">
      <div className="text-center">
        <p className="text-gray-600 mb-4">Upload PDF documents (Max 5MB each)</p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf"
          onChange={handleFileChange}
          className="hidden"
          id="file-input"
        />
        <label
          htmlFor="file-input"
          className="inline-block px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 cursor-pointer transition"
        >
          Choose Files
        </label>
      </div>

      {files.length > 0 && (
        <div className="mt-4">
          <p className="font-semibold text-sm mb-2">Selected Files ({files.length}):</p>
          <ul className="space-y-2">
            {files.map(file => (
              <li key={file.name} className="text-sm text-gray-700">
                {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
              </li>
            ))}
          </ul>
        </div>
      )}

      {Object.entries(uploadProgress).length > 0 && (
        <div className="mt-4 space-y-2">
          {Object.entries(uploadProgress).map(([fileName, progress]) => (
            <div key={fileName} className="text-sm">
              <p className="text-gray-600 mb-1">{fileName}</p>
              <div className="w-full bg-gray-300 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="mt-4 bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded text-sm">
          {error}
        </div>
      )}

      <button
        onClick={handleUpload}
        disabled={files.length === 0 || uploading}
        className="mt-4 w-full px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-400 transition font-semibold"
      >
        {uploading ? 'Uploading...' : 'Upload Files'}
      </button>
    </div>
  )
}
