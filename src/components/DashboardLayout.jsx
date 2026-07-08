// src/components/DashboardLayout.jsx
import { useState, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: '📊' },
  { path: '/farms', label: 'Farms', icon: '🌾' },
  { path: '/crops', label: 'Crops', icon: '🌱' },
  { path: '/crop-timeline', label: 'Timeline', icon: '📅' },
  { path: '/ai-advisor', label: 'AI Advisor', icon: '🧠' },
  { path: '/vision-ai', label: 'Vision AI', icon: '📷' },
  { path: '/water', label: 'Water', icon: '💧' },
  { path: '/water-planner', label: 'Water Planner', icon: '📋' },
  { path: '/fertilizer-planner', label: 'Fertilizer', icon: '🧪' },
  { path: '/analytics', label: 'Analytics', icon: '📈' },
  { path: '/settings', label: 'Settings', icon: '⚙️' },
]

export default function DashboardLayout({ children }) {
  const { user, signOut } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const navRef = useRef(null)

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="flex h-screen bg-[#0a0f0a] text-white overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col border-r border-white/5 bg-[#0f1a0f] w-64 shrink-0 h-screen">
        
        {/* Logo */}
        <div className="shrink-0 h-16 flex items-center px-4 border-b border-white/5">
          <Link to="/dashboard" className="flex items-center gap-2 text-[#a3e635] font-bold text-xl">
            <span>◆</span> CROPPILOT
          </Link>
        </div>

        {/* Navigation */}
        <nav 
          ref={navRef}
          className="flex-1 overflow-y-auto py-4 px-3"
          style={{ minHeight: 0, overscrollBehavior: 'contain' }}
        >
          {navItems.map((item) => {
            const active = location.pathname === item.path
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-colors mb-1 ${
                  active
                    ? 'bg-[#a3e635]/10 text-[#a3e635] border border-[#a3e635]/20'
                    : 'text-white/60 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span className="font-medium text-sm">{item.label}</span>
                {active && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#a3e635]" />
                )}
              </Link>
            )
          })}
        </nav>

        {/* User Profile */}
        <div className="shrink-0 p-4 border-t border-white/5">
          {user ? (
            <>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-[#a3e635]/20 flex items-center justify-center text-[#a3e635] text-sm font-bold">
                  {user.email?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="overflow-hidden">
                  <p className="text-sm font-medium truncate">{user.email}</p>
                  <p className="text-xs text-white/40">Farmer</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-red-400 hover:text-red-300 text-sm px-4 py-2 w-full rounded-lg hover:bg-red-500/10 transition-colors"
              >
                🚪 Sign Out
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40">👤</div>
              <div>
                <p className="text-sm text-white/40">Guest</p>
                <Link to="/login" className="text-xs text-[#a3e635] hover:underline">Sign In</Link>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-[#0f1a0f] border-b border-white/5 px-4 py-3 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2 text-[#a3e635] font-bold">
          <span>◆</span> CROPPILOT
        </Link>
        <button onClick={() => setMobileOpen(!mobileOpen)} className="text-white p-2">
          {mobileOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/80" onClick={() => setMobileOpen(false)}>
          <div 
            className="absolute right-0 top-14 w-64 h-[calc(100vh-56px)] bg-[#0f1a0f] border-l border-white/5 p-4 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {navItems.map((item) => (
              <Link 
                key={item.path} 
                to={item.path} 
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl mb-1 ${
                  location.pathname === item.path 
                    ? 'bg-[#a3e635]/10 text-[#a3e635]' 
                    : 'text-white/60 hover:bg-white/5'
                }`}
              >
                <span>{item.icon}</span>
                <span className="text-sm">{item.label}</span>
              </Link>
            ))}
            <div className="border-t border-white/5 pt-4 mt-4">
              {user ? (
                <>
                  <p className="text-sm text-white/60 px-4 truncate">{user.email}</p>
                  <button 
                    onClick={() => { handleLogout(); setMobileOpen(false) }}
                    className="flex items-center gap-2 text-red-400 text-sm px-4 py-2 mt-2 w-full text-left hover:bg-red-500/10 rounded-lg"
                  >
                    🚪 Sign Out
                  </button>
                </>
              ) : (
                <Link to="/login" onClick={() => setMobileOpen(false)} className="block text-[#a3e635] text-sm px-4 py-2">
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 md:p-8 pt-20 md:pt-8">
        {children}
      </main>
    </div>
  )
}