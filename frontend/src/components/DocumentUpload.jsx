import { useState, useRef } from 'react'
import { useToast } from '../context/ToastContext'
import { uploadDocument } from '../services/api'
import LoadingSpinner from './LoadingSpinner'

export default function DocumentUpload({ onUploadComplete }) {
  const { success, error: showError } = useToast()
  const [files, setFiles] = useState([])
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState({})
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files || [])
    validateAndSetFiles(selectedFiles)
  }

  const validateAndSetFiles = (selectedFiles) => {
    const validFiles = selectedFiles.filter(file => {
      if (!file.name.toLowerCase().endsWith('.pdf')) {
        setError(`${file.name} bukan PDF`)
        showError(`${file.name} bukan file PDF`)
        return false
      }
      if (file.size > 5 * 1024 * 1024) {
        setError(`${file.name} lebih dari 5MB`)
        showError(`${file.name} terlalu besar`)
        return false
      }
      return true
    })
    
    setFiles(validFiles)
    setError(null)
  }

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    const droppedFiles = Array.from(e.dataTransfer.files || [])
    validateAndSetFiles(droppedFiles)
  }

  const handleUpload = async () => {
    if (files.length === 0) {
      setError('Pilih minimal satu file')
      showError('Tidak ada file yang dipilih')
      return
    }

    setUploading(true)
    setError(null)
    const uploadedFiles = []

    for (const file of files) {
      try {
        setUploadProgress(prev => ({ ...prev, [file.name]: 'uploading' }))
        const response = await uploadDocument(file)
        uploadedFiles.push(response)
        setUploadProgress(prev => ({ ...prev, [file.name]: 'complete' }))
        success(`${file.name} berhasil diupload`, 2000)
      } catch (err) {
        const errorMsg = typeof err === 'object' ? err.detail || JSON.stringify(err) : err
        setError(`Gagal upload ${file.name}: ${errorMsg}`)
        setUploadProgress(prev => ({ ...prev, [file.name]: 'error' }))
        showError(`Gagal: ${file.name}`)
        console.error('Upload error:', err)
      }
    }

    setUploading(false)
    if (uploadedFiles.length > 0) {
      success(`${uploadedFiles.length} file berhasil diupload`, 3000)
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
    <div className="space-y-4">
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
          dragActive
            ? 'border-blue-400 bg-blue-50 shadow-lg'
            : 'border-blue-300 bg-blue-50 hover:bg-blue-100'
        }`}
      >
        <svg className="w-12 h-12 mx-auto mb-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
        <p className="text-gray-700 font-semibold mb-2">Upload PDF Documents</p>
        <p className="text-gray-500 text-sm mb-4">Max 5MB setiap file. Bisa multiple files.</p>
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
          className="inline-block px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 cursor-pointer transition font-medium"
        >
          Pilih File
        </label>
      </div>

      {files.length > 0 && (
        <div>
          <p className="font-semibold text-sm text-gray-700 mb-3">File Terpilih ({files.length}):</p>
          <ul className="space-y-2">
            {files.map(file => (
              <li key={file.name} className="flex items-center justify-between bg-white px-4 py-3 rounded border border-gray-200 hover:border-gray-300 transition">
                <div className="flex items-center gap-3 flex-1">
                  <svg className="w-5 h-5 text-red-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm0 2h12v10H4V5z" />
                  </svg>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                    <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                  {uploadProgress[file.name] === 'complete' && (
                    <span className="text-green-500 text-lg font-semibold">✓</span>
                  )}
                  {uploadProgress[file.name] === 'error' && (
                    <span className="text-red-500 text-lg font-semibold">✕</span>
                  )}
                  {uploadProgress[file.name] === 'uploading' && (
                    <LoadingSpinner size="sm" />
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
          {error}
        </div>
      )}

      {files.length > 0 && (
        <button
          onClick={handleUpload}
          disabled={uploading}
          className="w-full px-4 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition font-semibold flex items-center justify-center gap-2"
        >
          {uploading ? (
            <>
              <LoadingSpinner size="sm" />
              <span>Uploading...</span>
            </>
          ) : (
            `Upload ${files.length} File`
          )}
        </button>
      )}
    </div>
  )
}
