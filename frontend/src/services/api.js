import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
})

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

export const sendMessage = async (pertanyaan, top_k = 4) => {
  try {
    const response = await apiClient.post('/tanya', {
      pertanyaan,
      top_k,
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

export default apiClient
