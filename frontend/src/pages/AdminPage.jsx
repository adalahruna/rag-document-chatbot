import AdminDashboard from '../components/AdminDashboard'

export default function AdminPage() {
  return (
    <div className="bg-white rounded-lg shadow-xl p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Manage documents and monitor usage</p>
      </div>
      <AdminDashboard />
    </div>
  )
}
