import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
})

export const createSession = async (activeDocuments = []) => {
  try {
    const response = await apiClient.post('/sessions', {
      active_documents: activeDocuments,
    })
    return response.data
  } catch (error) {
    throw error.response?.data || error.message
  }
}

export const getSession = async (sessionId) => {
  try {
    const response = await apiClient.get(`/sessions/${sessionId}`)
    return response.data
  } catch (error) {
    throw error.response?.data || error.message
  }
}

export const uploadDocument = async (file) => {
  const formData = new FormData()
  formData.append('file', file)
  try {
    const response = await apiClient.post('/dokumen', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  } catch (error) {
    throw error.response?.data || error.message
  }
}

export const sendMessage = async (sessionId, pertanyaan, topK = 4, documentNames = []) => {
  try {
    const response = await apiClient.post('/chat', {
      session_id: sessionId,
      pertanyaan,
      top_k: topK,
      document_names: documentNames,
    })
    return response.data
  } catch (error) {
    throw error.response?.data || error.message
  }
}

export const getStatistics = async () => {
  try {
    const response = await apiClient.get('/statistik')
    return response.data
  } catch (error) {
    throw error.response?.data || error.message
  }
}

export const getDocuments = async () => {
  try {
    const response = await apiClient.get('/documents')
    return response.data
  } catch (error) {
    throw error.response?.data || error.message
  }
}

export const deleteDocument = async (documentName) => {
  try {
    const response = await apiClient.delete(`/documents/${documentName}`)
    return response.data
  } catch (error) {
    throw error.response?.data || error.message
  }
}

export default apiClient
