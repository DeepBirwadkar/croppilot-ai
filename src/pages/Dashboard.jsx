// src/pages/Dashboard.jsx
import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import DashboardLayout from '../components/DashboardLayout.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../context/AuthContext.jsx'
import WeatherWidget from '../components/WeatherWidget.jsx'

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth()
  const [stats, setStats] = useState({ farms: 0, crops: 0, scans: 0, waterPlans: 0 })
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchDashboardData = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const [farmsRes, cropsRes, scansRes, waterRes, visionRes, fertilizerRes] = await Promise.all([
        supabase.from('farms').select('id', { count: 'exact' }).eq('user_id', user.id),
        supabase.from('crops').select('id', { count: 'exact' }).eq('user_id', user.id),
        supabase.from('ai_reports').select('id', { count: 'exact' }).eq('user_id', user.id),
        supabase.from('water_logs').select('id', { count: 'exact' }).eq('user_id', user.id),
        supabase.from('vision_reports').select('crop_name, created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(5),
        supabase.from('fertilizer_logs').select('fertilizer, created_at, crops(crop_name)').eq('user_id', user.id).order('created_at', { ascending: false }).limit(5)
      ])

      setStats({
        farms: farmsRes.count || 0,
        crops: cropsRes.count || 0,
        scans: (scansRes.count || 0) + (visionRes.data?.length || 0),
        waterPlans: waterRes.count || 0
      })

      // 🔥 Build activities from ALL sources, not just vision reports
      const activities = []

      if (visionRes.data?.length) {
        visionRes.data.forEach(v => activities.push({
          action: 'AI Vision Scan',
          detail: `${v.crop_name} analyzed`,
          time: formatTimeAgo(v.created_at),
          icon: '📷',
          sortTime: new Date(v.created_at).getTime()
        }))
      }

      if (fertilizerRes.data?.length) {
        fertilizerRes.data.forEach(f => activities.push({
          action: 'Fertilizer Added',
          detail: `${f.fertilizer} for ${f.crops?.crop_name || 'crop'}`,
          time: formatTimeAgo(f.created_at),
          icon: '🧪',
          sortTime: new Date(f.created_at).getTime()
        }))
      }

      // Sort by most recent and take top 5
      activities.sort((a, b) => b.sortTime - a.sortTime)

      if (activities.length === 0) {
        activities.push({ action: 'Welcome!', detail: 'Start by adding your farm data', time: 'Now', icon: '👋', sortTime: Date.now() })
      }

      setRecent(activities.slice(0, 5).map(({ sortTime, ...rest }) => rest))
    } catch (err) {
      console.error('Dashboard error:', err)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (authLoading) return
    if (!user) { setLoading(false); return }
    fetchDashboardData()
  }, [user, authLoading, fetchDashboardData])

  // 🔥 Auto-refresh when window regains focus
  useEffect(() => {
    const handleFocus = () => {
      if (!loading && user) fetchDashboardData()
    }
    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [fetchDashboardData, loading, user])

  // 🔥 Poll every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (!loading && user) fetchDashboardData()
    }, 10000)
    return () => clearInterval(interval)
  }, [fetchDashboardData, loading, user])

  const statCards = [
    { label: 'Farms', value: stats.farms, icon: '🌾', path: '/farms' },
    { label: 'Crops', value: stats.crops, icon: '🌱', path: '/crops' },
    { label: 'AI Scans', value: stats.scans, icon: '📷', path: '/vision-ai' },
    { label: 'Water Plans', value: stats.waterPlans, icon: '💧', path: '/water-planner' },
  ]

  const quickActions = [
    { label: 'Scan Crop', icon: '📷', path: '/vision-ai' },
    { label: 'Ask AI', icon: '🧠', path: '/ai-advisor' },
    { label: 'Add Farm', icon: '🌾', path: '/farms' },
    { label: 'Water Plan', icon: '💧', path: '/water-planner' },
  ]

  if (authLoading || loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-white/10 border-t-[var(--kimi-color-accent)]"></div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            {user?.email ? 'Welcome back! 👋' : 'Welcome!'}
          </h1>
          <p className="text-white/40 text-sm">{user?.email || 'Your farming dashboard'}</p>
        </div>
        <button
          onClick={fetchDashboardData}
          className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 hover:text-white text-sm transition-colors"
          title="Refresh"
        >
          🔄
        </button>
      </div>

      {/* Weather + Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="md:col-span-1">
          <WeatherWidget />
        </div>
        <div className="bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-5 flex flex-col justify-center">
          <div className="text-xs text-white/40 uppercase tracking-wide mb-1">Soil Moisture</div>
          <div className="text-3xl font-bold text-white font-[tabular-nums]">--%</div>
          <div className="text-xs text-white/30 mt-1">Connect sensors to see data</div>
        </div>
        <div className="bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-5 flex flex-col justify-center">
          <div className="text-xs text-white/40 uppercase tracking-wide mb-1">Next Rain</div>
          <div className="text-3xl font-bold text-white font-[tabular-nums]">--</div>
          <div className="text-xs text-white/30 mt-1">Weather API integration</div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {statCards.map((s) => (
          <Link
            key={s.label}
            to={s.path}
            className="bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-5 hover:border-[var(--kimi-color-accent)]/40 hover:bg-white/[0.03] transition-all duration-200 group"
          >
            <div className="text-2xl mb-3 group-hover:scale-110 transition-transform duration-200">{s.icon}</div>
            <div className="text-3xl font-bold text-white font-[tabular-nums]">{s.value}</div>
            <div className="text-xs text-white/40 uppercase tracking-wide mt-1">{s.label}</div>
          </Link>
        ))}
      </div>

      {/* Empty State */}
      {stats.farms === 0 && stats.crops === 0 && (
        <div className="bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-8 text-center mb-6">
          <div className="text-5xl mb-4">🌾</div>
          <h3 className="text-lg font-semibold text-white mb-2">Get Started</h3>
          <p className="text-white/40 mb-6 max-w-sm mx-auto">Your dashboard is empty. Add your first farm to begin tracking crops, scans, and irrigation plans.</p>
          <Link
            to="/farms"
            className="inline-flex items-center gap-2 bg-white text-black px-6 py-3 rounded-xl font-semibold hover:bg-white/90 transition-colors"
          >
            + Add Farm
          </Link>
        </div>
      )}

      {/* Bottom Grid: Activity + Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <span>📋</span> Recent Activity
          </h2>
          <div className="space-y-1">
            {recent.map((item, i) => (
              <div
                key={i}
                className="flex items-start gap-3 py-3 border-b border-white/5 last:border-0 hover:bg-white/[0.02] rounded-lg px-2 -mx-2 transition-colors"
              >
                <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center text-base flex-shrink-0">
                  {item.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white font-medium truncate">{item.action}</p>
                  <p className="text-xs text-white/40 truncate">{item.detail}</p>
                </div>
                <span className="text-xs text-white/30 whitespace-nowrap flex-shrink-0">{item.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <span>⚡</span> Quick Actions
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((a) => (
              <Link
                key={a.label}
                to={a.path}
                className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-[var(--kimi-color-accent)]/30 transition-all duration-200 group"
              >
                <span className="text-2xl group-hover:scale-110 transition-transform duration-200">{a.icon}</span>
                <span className="text-sm text-white/80 font-medium">{a.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

// 🔥 Smart time formatter — shows "Just now", "2m ago", "1h ago", "Jul 8"
function formatTimeAgo(dateString) {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now - date
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)

  if (diffSec < 60) return 'Just now'
  if (diffMin < 60) return `${diffMin}m ago`
  if (diffHour < 24) return `${diffHour}h ago`
  if (diffDay < 7) return `${diffDay}d ago`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}