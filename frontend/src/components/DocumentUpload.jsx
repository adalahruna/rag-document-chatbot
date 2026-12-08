import { useState, useRef } from 'react'
import { uploadDocument } from '../services/api'

export default function DocumentUpload({ onUploadComplete }) {
  const [files, setFiles] = useState([])
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState({})
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const fileInputRef = useRef(null)

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files || [])
    
    // Validate files
    const validFiles = selectedFiles.filter(file => {
      if (!file.name.toLowerCase().endsWith('.pdf')) {
        setError(`${file.name} is not a PDF`)
        return false
      }
      if (file.size > 5 * 1024 * 1024) {
        setError(`${file.name} exceeds 5MB limit`)
        return false
      }
      return true
    })
    
    setFiles(validFiles)
    setError(null)
  }

  const handleUpload = async () => {
    if (files.length === 0) {
      setError('Please select at least one file')
      return
    }

    setUploading(true)
    setError(null)
    setSuccess(null)
    const uploadedFiles = []

    for (const file of files) {
      try {
        setUploadProgress(prev => ({ ...prev, [file.name]: 'uploading' }))
        const response = await uploadDocument(file)
        uploadedFiles.push(response)
        setUploadProgress(prev => ({ ...prev, [file.name]: 'complete' }))
      } catch (err) {
        const errorMsg = typeof err === 'object' ? err.detail || JSON.stringify(err) : err
        setError(`Failed to upload ${file.name}: ${errorMsg}`)
        setUploadProgress(prev => ({ ...prev, [file.name]: 'error' }))
        console.error('Upload error:', err)
      }
    }

    setUploading(false)
    if (uploadedFiles.length > 0) {
      setSuccess(`Successfully uploaded ${uploadedFiles.length} file(s)`)
      setFiles([])
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      if (onUploadComplete) {
        onUploadComplete(uploadedFiles)
      }
    }
  }

  return (
    <div className="border-2 border-dashed border-blue-300 rounded-lg p-8 bg-blue-50 hover:bg-blue-100 transition">
      <div className="text-center">
        <svg className="w-12 h-12 mx-auto mb-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
        <p className="text-gray-700 font-semibold mb-2">Upload PDF Documents</p>
        <p className="text-gray-500 text-sm mb-4">Max 5MB each. Multiple files supported.</p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf"
          onChange={handleFileChange}
          className="hidden"
          id="file-input"
          disabled={uploading}
        />
        <label
          htmlFor="file-input"
          className="inline-block px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 cursor-pointer transition font-medium disabled:opacity-50"
        >
          Choose Files
        </label>
      </div>

      {files.length > 0 && (
        <div className="mt-6">
          <p className="font-semibold text-sm text-gray-700 mb-3">Selected Files ({files.length}):</p>
          <ul className="space-y-2">
            {files.map(file => (
              <li key={file.name} className="flex items-center justify-between bg-white px-3 py-2 rounded border border-gray-200">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm0 2h12v10H4V5z" />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{file.name}</p>
                    <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {uploadProgress[file.name] === 'complete' && (
                    <span className="text-green-500 text-sm font-semibold">✓</span>
                  )}
                  {uploadProgress[file.name] === 'error' && (
                    <span className="text-red-500 text-sm font-semibold">✗</span>
                  )}
                  {uploadProgress[file.name] === 'uploading' && (
                    <span className="animate-spin text-blue-500">⟳</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {error && (
        <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded text-sm">
          {success}
        </div>
      )}

      <button
        onClick={handleUpload}
        disabled={files.length === 0 || uploading}
        className="mt-6 w-full px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition font-semibold"
      >
        {uploading ? 'Uploading...' : 'Upload Files'}
      </button>
    </div>
  )
}
