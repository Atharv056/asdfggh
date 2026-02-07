import { useState, useEffect, createContext, useContext } from 'react'
import './index.css'

// API Base URL
const API_URL = 'http://localhost:5001/api'

// Auth Context
const AuthContext = createContext(null)

export function useAuth() {
  return useContext(AuthContext)
}

// API Helper
async function api(endpoint, options = {}) {
  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Something went wrong')
  return data
}

// Navbar Component
function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <div className="container">
        <a href="/" className="navbar-brand">
          <span className="icon">📋</span>
          DCMS
        </a>
        <div className="navbar-auth">
          {user ? (
            <>
              <span style={{ color: 'var(--text-secondary)', marginRight: '12px' }}>
                Welcome, {user.name}
              </span>
              <button className="btn btn-secondary btn-sm" onClick={onLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <a href="/login" className="btn btn-secondary btn-sm">Sign In</a>
              <a href="/register" className="btn btn-primary btn-sm">Get Started</a>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

// Landing Page
function LandingPage() {
  const features = [
    { icon: '📝', title: 'Easy Submission', desc: 'Submit complaints in seconds with our intuitive form. Add attachments and set priority levels.' },
    { icon: '🔄', title: 'Real-time Tracking', desc: 'Track your complaint status from submission to resolution with live updates.' },
    { icon: '💬', title: 'Comment Thread', desc: 'Communicate directly with admins through built-in comment threads on each complaint.' },
    { icon: '📎', title: 'File Attachments', desc: 'Upload screenshots, documents, and evidence to support your complaints.' },
    { icon: '👥', title: 'User Management', desc: 'Admins can manage users, assign roles, and maintain the organization.' },
    { icon: '📊', title: 'Export Reports', desc: 'Generate CSV and PDF reports for analysis and record-keeping.' },
  ]

  const steps = [
    { num: '01', title: 'Register', desc: 'Create your free account in under a minute' },
    { num: '02', title: 'Submit', desc: 'File your complaint with all relevant details' },
    { num: '03', title: 'Track', desc: 'Monitor progress as admin reviews your case' },
    { num: '04', title: 'Resolve', desc: 'Get notified when your complaint is resolved' },
  ]

  return (
    <>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content fade-in">
          <h1>Streamline Your<br />Complaint Process</h1>
          <p>
            A modern, transparent platform for registering, tracking, and resolving
            complaints. Get real-time updates and faster resolutions.
          </p>
          <div className="hero-buttons">
            <a href="/register" className="btn btn-primary">Get Started Free</a>
            <a href="/login" className="btn btn-secondary">Sign In</a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="section-header fade-in">
            <h2>Powerful Features</h2>
            <p>Everything you need to manage complaints efficiently</p>
          </div>
          <div className="features-grid">
            {features.map((feature, i) => (
              <div key={i} className="feature-card fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="how-it-works-section">
        <div className="container">
          <div className="section-header fade-in">
            <h2>How It Works</h2>
            <p>Get started in 4 simple steps</p>
          </div>
          <div className="steps-grid">
            {steps.map((step, i) => (
              <div key={i} className="step-card fade-in" style={{ animationDelay: `${i * 0.15}s` }}>
                <div className="step-number">{step.num}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content fade-in">
            <h2>Ready to Get Started?</h2>
            <p>Join thousands of users who trust DCMS for their complaint management</p>
            <a href="/register" className="btn btn-primary btn-lg">Create Free Account</a>
          </div>
        </div>
      </section>
    </>
  )
}

// Login Page
function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const data = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      onLogin(data.user)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card fade-in">
        <div className="auth-header">
          <h1>Welcome Back</h1>
          <p>Sign in to your account</p>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <div className="auth-footer">
          Don't have an account? <a href="/register">Sign up</a>
        </div>
      </div>
    </div>
  )
}

// Register Page
function RegisterPage({ onRegister }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    setLoading(true)
    setError('')
    try {
      await api('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      })
      onRegister()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card fade-in">
        <div className="auth-header">
          <h1>Create Account</h1>
          <p>Start managing your complaints today</p>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <input
              type="password"
              className="form-input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
        <div className="auth-footer">
          Already have an account? <a href="/login">Sign in</a>
        </div>
      </div>
    </div>
  )
}

// User Dashboard
function UserDashboard({ user }) {
  const [complaints, setComplaints] = useState([])
  const [categories, setCategories] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [complaintsData, categoriesData] = await Promise.all([
        api('/complaints'),
        api('/categories'),
      ])
      setComplaints(complaintsData)
      setCategories(categoriesData)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleNewComplaint = async (data) => {
    try {
      await api('/complaints', {
        method: 'POST',
        body: JSON.stringify(data),
      })
      setShowModal(false)
      loadData()
    } catch (err) {
      alert(err.message)
    }
  }

  if (loading) {
    return (
      <div className="loading-page">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header fade-in">
          <h1 className="dashboard-title">My Complaints</h1>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            + New Complaint
          </button>
        </div>

        <div className="complaints-grid fade-in">
          {complaints.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📭</div>
              <h3>No complaints yet</h3>
              <p>Submit your first complaint to get started</p>
            </div>
          ) : (
            complaints.map((complaint) => (
              <div key={complaint.id} className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">{complaint.title}</h3>
                    <div className="complaint-meta">
                      <span className={`badge badge-${complaint.status.replace('-', '-')}`}>
                        {complaint.status}
                      </span>
                      <span className={`badge badge-${complaint.priority}`}>
                        {complaint.priority}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="card-body">
                  <p>{complaint.description.substring(0, 150)}...</p>
                  <p className="complaint-date" style={{ marginTop: '12px' }}>
                    {complaint.category_name} • {new Date(complaint.created_at).toLocaleDateString()}
                  </p>
                  {complaint.admin_notes && (
                    <div style={{ marginTop: '16px', padding: '12px', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
                      <strong>Admin Response:</strong>
                      <p>{complaint.admin_notes}</p>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showModal && (
        <NewComplaintModal
          categories={categories}
          onSubmit={handleNewComplaint}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  )
}

// New Complaint Modal
function NewComplaintModal({ categories, onSubmit, onClose }) {
  const [title, setTitle] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [priority, setPriority] = useState('medium')
  const [description, setDescription] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      title,
      category_id: parseInt(categoryId),
      priority,
      description,
    })
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal fade-in" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">New Complaint</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Title</label>
            <input
              type="text"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Brief description of issue"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="form-select"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Priority</label>
            <select
              className="form-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide detailed information about the issue..."
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Submit Complaint
          </button>
        </form>
      </div>
    </div>
  )
}

// Admin Dashboard
function AdminDashboard() {
  const [complaints, setComplaints] = useState([])
  const [stats, setStats] = useState({})
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [selectedComplaint, setSelectedComplaint] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [statusFilter, priorityFilter])

  const loadData = async () => {
    try {
      const params = new URLSearchParams()
      if (statusFilter) params.append('status', statusFilter)
      if (priorityFilter) params.append('priority', priorityFilter)

      const [complaintsData, statsData] = await Promise.all([
        api(`/complaints?${params.toString()}`),
        api('/admin/stats'),
      ])
      setComplaints(complaintsData)
      setStats(statsData)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateComplaint = async (id, data) => {
    try {
      await api(`/complaints/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      })
      setSelectedComplaint(null)
      loadData()
    } catch (err) {
      alert(err.message)
    }
  }

  if (loading) {
    return (
      <div className="loading-page">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header fade-in">
          <h1 className="dashboard-title">Admin Dashboard</h1>
        </div>

        <div className="stats-grid fade-in">
          <div className="stat-card">
            <div className="stat-value">{stats.total || 0}</div>
            <div className="stat-label">Total Complaints</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {stats.pending || 0}
            </div>
            <div className="stat-label">Pending</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {stats.in_progress || 0}
            </div>
            <div className="stat-label">In Progress</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ background: 'linear-gradient(135deg, #10b981, #059669)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {stats.resolved || 0}
            </div>
            <div className="stat-label">Resolved</div>
          </div>
        </div>

        <div className="filters fade-in">
          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
          <select
            className="filter-select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>

        <div className="table-container fade-in">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>User</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((complaint) => (
                <tr key={complaint.id}>
                  <td>#{complaint.id}</td>
                  <td>{complaint.title}</td>
                  <td>{complaint.user_name}</td>
                  <td>{complaint.category_name}</td>
                  <td>
                    <span className={`badge badge-${complaint.priority}`}>
                      {complaint.priority}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${complaint.status.replace('-', '-')}`}>
                      {complaint.status}
                    </span>
                  </td>
                  <td>{new Date(complaint.created_at).toLocaleDateString()}</td>
                  <td>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => setSelectedComplaint(complaint)}
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedComplaint && (
        <ManageComplaintModal
          complaint={selectedComplaint}
          onSubmit={(data) => handleUpdateComplaint(selectedComplaint.id, data)}
          onClose={() => setSelectedComplaint(null)}
        />
      )}
    </div>
  )
}

// Manage Complaint Modal
function ManageComplaintModal({ complaint, onSubmit, onClose }) {
  const [status, setStatus] = useState(complaint.status)
  const [adminNotes, setAdminNotes] = useState(complaint.admin_notes || '')

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({ status, admin_notes: adminNotes })
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal fade-in" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Manage Complaint #{complaint.id}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div style={{ marginBottom: '24px', padding: '16px', background: 'var(--bg-secondary)', borderRadius: '12px' }}>
          <h4 style={{ marginBottom: '8px' }}>{complaint.title}</h4>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '12px' }}>{complaint.description}</p>
          <div style={{ display: 'flex', gap: '8px' }}>
            <span className={`badge badge-${complaint.priority}`}>{complaint.priority}</span>
            <span style={{ color: 'var(--text-secondary)' }}>by {complaint.user_name}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Update Status</label>
            <select
              className="form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Admin Notes</label>
            <textarea
              className="form-textarea"
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Add notes or response for the user..."
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Update Complaint
          </button>
        </form>
      </div>
    </div>
  )
}

// Main App Component
function App() {
  const [user, setUser] = useState(null)
  const [page, setPage] = useState('home')
  const [loading, setLoading] = useState(true)

  const handleRoute = () => {
    const path = window.location.pathname
    if (path === '/login') setPage('login')
    else if (path === '/register') setPage('register')
    else if (path === '/dashboard') setPage('dashboard')
    else if (path === '/admin') setPage('admin')
    else setPage('home')
  }

  const navigate = (path) => {
    window.history.pushState({}, '', path)
    handleRoute()
  }

  // Check if user is logged in on mount
  useEffect(() => {
    api('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => { })
      .finally(() => setLoading(false))

    // Set initial route
    handleRoute()

    // Handle browser navigation
    window.addEventListener('popstate', handleRoute)
    return () => window.removeEventListener('popstate', handleRoute)
  }, [])

  // Intercept link clicks for SPA navigation - MUST be before any conditional returns
  useEffect(() => {
    const handleClick = (e) => {
      const link = e.target.closest('a')
      if (link && link.href && link.href.startsWith(window.location.origin)) {
        e.preventDefault()
        navigate(link.pathname)
      }
    }
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  })

  const handleLogin = (userData) => {
    setUser(userData)
    if (userData.role === 'admin') {
      navigate('/admin')
    } else {
      navigate('/dashboard')
    }
  }

  const handleLogout = async () => {
    try {
      await api('/auth/logout', { method: 'POST' })
    } catch (e) {
      // Ignore logout errors
    }
    setUser(null)
    navigate('/')
  }

  const handleRegister = () => {
    navigate('/login')
  }

  // Loading state - AFTER all hooks
  if (loading) {
    return (
      <div className="loading-page">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <AuthContext.Provider value={{ user, setUser }}>
      <div className="app">
        {page !== 'login' && page !== 'register' && (
          <Navbar user={user} onLogout={handleLogout} />
        )}

        {page === 'home' && <LandingPage />}
        {page === 'login' && <LoginPage onLogin={handleLogin} />}
        {page === 'register' && <RegisterPage onRegister={handleRegister} />}
        {page === 'dashboard' && user && <UserDashboard user={user} />}
        {page === 'admin' && user?.role === 'admin' && <AdminDashboard />}
      </div>
    </AuthContext.Provider>
  )
}

export default App

