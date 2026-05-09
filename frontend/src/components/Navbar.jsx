import React from 'react'
import { Link, useNavigate } from 'react-router-dom'

const Navbar = () => {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
    window.location.reload()
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">📚 Lab Manager</div>
      <div className="user-info">
        {token ? (
          <>
            <span className="user-name">👤 {user.name || 'User'}</span>
            <button className="btn-logout" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <div style={{ display: 'flex', gap: '15px' }}>
            <Link to="/login" style={{ textDecoration: 'none', color: '#555' }}>Login</Link>
            <Link to="/register" style={{ textDecoration: 'none', color: '#555' }}>Register</Link>
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar