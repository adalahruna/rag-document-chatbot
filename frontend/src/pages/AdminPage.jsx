import { useState } from 'react'
import AdminDashboard from '../components/AdminDashboard'

export default function AdminPage() {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h1 className="text-3xl font-bold mb-4">Admin Dashboard</h1>
      <AdminDashboard />
    </div>
  )
}
