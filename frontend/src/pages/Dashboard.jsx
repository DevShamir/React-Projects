import React, { useState, useEffect, useCallback } from 'react'
import { userAPI } from '../services/api.js'

const Dashboard = () => {
  const [users, setUsers] = useState([])
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' })
  const [editId, setEditId] = useState(null)
  const [search, setSearch] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalRecords, setTotalRecords] = useState(0)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const limit = 5

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const response = await userAPI.getAll({ search, page: currentPage, limit })
      setUsers(response.data.data)
      setTotalPages(response.data.pagination.totalPages)
      setTotalRecords(response.data.pagination.totalRecords)
    } catch (err) {
      showMessage('error', 'Failed to fetch users')
    } finally {
      setLoading(false)
    }
  }, [search, currentPage])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const showMessage = (type, text) => {
    setMessage({ type, text })
    setTimeout(() => setMessage({ type: '', text: '' }), 3000)
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.name || !formData.email) {
      showMessage('error', 'Name and Email required!')
      return
    }

    try {
      if (editId) {
        await userAPI.update(editId, formData)
        showMessage('success', 'User updated!')
      } else {
        await userAPI.create(formData)
        showMessage('success', 'User created!')
      }
      setFormData({ name: '', email: '', phone: '' })
      setEditId(null)
      fetchUsers()
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'Operation failed')
    }
  }

  const handleEdit = (user) => {
    setFormData({ name: user.name, email: user.email, phone: user.phone || '' })
    setEditId(user.id)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return
    try {
      await userAPI.delete(id)
      showMessage('success', 'User deleted!')
      fetchUsers()
    } catch (err) {
      showMessage('error', 'Delete failed')
    }
  }

  const handleCancel = () => {
    setFormData({ name: '', email: '', phone: '' })
    setEditId(null)
  }

  const handleSearch = (e) => {
    setSearch(e.target.value)
    setCurrentPage(1)
  }

  return (
    <div>
      {message.text && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      {/* Form */}
      <div className="card">
        <h3 className="card-title">{editId ? '✏️ Edit User' : '➕ Add New User'}</h3>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '15px', alignItems: 'end' }}>
            <div className="form-group">
              <label>Name *</label>
              <input type="text" name="name" className="form-control" value={formData.name} onChange={handleChange} placeholder="Enter name" required />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input type="email" name="email" className="form-control" value={formData.email} onChange={handleChange} placeholder="Enter email" required />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input type="tel" name="phone" className="form-control" value={formData.phone} onChange={handleChange} placeholder="Enter phone" />
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" className="btn btn-primary">{editId ? 'Update' : 'Add'}</button>
              {editId && <button type="button" className="btn btn-danger" onClick={handleCancel}>Cancel</button>}
            </div>
          </div>
        </form>
      </div>

      {/* Users List */}
      <div className="card">
        <h3 className="card-title">👥 Users List</h3>

        <div className="search-bar">
          <input type="text" className="search-input" placeholder="🔍 Search by name, email, or phone..." value={search} onChange={handleSearch} />
          <button className="btn btn-primary" onClick={() => { setSearch(''); setCurrentPage(1) }}>Clear</button>
        </div>

        {loading ? (
          <div className="empty-state">Loading...</div>
        ) : users.length === 0 ? (
          <div className="empty-state"><h3>No users found</h3></div>
        ) : (
          <>
            <div className="table-container">
              <table>
                <thead>
                  <tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id}>
                      <td>{user.id}</td>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>{user.phone || '-'}</td>
                      <td>
                        <div className="actions">
                          <button className="btn btn-warning btn-sm" onClick={() => handleEdit(user)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(user.id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pagination">
              <button className="page-btn" onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1}>← Previous</button>
              <span className="page-info">Page {currentPage} of {totalPages} ({totalRecords} total)</span>
              <button className="page-btn" onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages}>Next →</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default Dashboard