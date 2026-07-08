// src/components/Sidebar.jsx
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../context/AuthContext.jsx'

const menuItems = [
  { icon: '📊', label: 'Dashboard', path: '/dashboard' },
  { icon: '🌾', label: 'Farms', path: '/farms' },
  { icon: '🌱', label: 'Crops', path: '/crops' },
  { icon: '🧠', label: 'AI Advisor', path: '/advisor' },
  { icon: '🎛️', label: 'Vision AI', path: '/vision' },
  { icon: '💧', label: 'Water', path: '/water' },
  { icon: '🧪', label: 'Fertilizer', path: '/fertilizer-planner' },
  { icon: '📅', label: 'Timeline', path: '/crop-timeline' },
  { icon: '📈', label: 'Analytics', path: '/analytics' },
  { icon: '⚙️', label: 'Settings', path: '/settings' },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  // Check if path is active (supports nested routes)
  const isActive = (path) => {
    if (path === '/dashboard') {
      return location.pathname === path
    }
    return location.pathname === path || location.pathname.startsWith(`${path}/`)
  }

  const userEmail = user?.email || 'Guest'
  const userInitial = userEmail.charAt(0).toUpperCase()

  return (
    <aside 
      className={`h-screen bg-[#0d120d] border-r border-white/5 flex flex-col transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
      style={{
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgba(255,255,255,0.1) transparent',
      }}
    >
      {/* Logo */}
      <div className="h-16 flex items-center px-4 border-b border-white/5 shrink-0">
        <span className="text-[#a3e635] text-xl font-bold">◈</span>
        {!collapsed && (
          <span className="ml-2 font-bold text-sm tracking-tight">
            CROP<span className="text-[#a3e635]">PILOT</span>
          </span>
        )}
        <button 
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto text-white/30 hover:text-white transition-colors p-1"
        >
          {collapsed ? '→' : '←'}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto" style={{
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgba(255,255,255,0.1) transparent',
      }}>
        {menuItems.map((item) => {
          const active = isActive(item.path)
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                active 
                  ? 'bg-[#a3e635]/10 text-[#a3e635] border border-[#a3e635]/20' 
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              }`}
              title={collapsed ? item.label : undefined}
            >
              <span className="text-lg">{item.icon}</span>
              {!collapsed && (
                <span className="text-sm font-medium">{item.label}</span>
              )}
              {active && !collapsed && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#a3e635]" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-white/5 shrink-0">
        <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#a3e635] to-[#14532d] flex items-center justify-center text-xs font-bold text-[#0a0f0a]">
            {userInitial}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate text-white/90">{userEmail}</div>
              <div className="text-xs text-white/30">Farmer</div>
            </div>
          )}
        </div>
        {!collapsed && (
          <button 
            onClick={handleSignOut}
            className="mt-3 w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[#ef4444]/70 hover:text-[#ef4444] hover:bg-[#ef4444]/10 transition-all"
          >
            <span>🚪</span>
            Sign Out
          </button>
        )}
        {collapsed && (
          <button 
            onClick={handleSignOut}
            className="mt-2 w-8 h-8 mx-auto flex items-center justify-center rounded-lg text-[#ef4444]/70 hover:text-[#ef4444] hover:bg-[#ef4444]/10 transition-all"
            title="Sign Out"
          >
            🚪
          </button>
        )}
      </div>

      {/* Dark Scrollbar Styles */}
      <style>{`
        aside::-webkit-scrollbar {
          width: 4px;
        }
        aside::-webkit-scrollbar-track {
          background: transparent;
        }
        aside::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 4px;
        }
        aside::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
        aside nav::-webkit-scrollbar {
          width: 4px;
        }
        aside nav::-webkit-scrollbar-track {
          background: transparent;
        }
        aside nav::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 4px;
        }
        aside nav::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </aside>
  )
}
