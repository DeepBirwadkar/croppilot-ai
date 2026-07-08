// src/pages/Water.jsx
import { useState, useEffect } from 'react'
import DashboardLayout from '../components/DashboardLayout.jsx'

export default function Water() {
  const [sectors, setSectors] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({ name: '', moisture: 50, autoIrrigate: false })

  // Load from localStorage
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('croppilot_sectors') || '[]')
    setSectors(saved)
  }, [])

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('croppilot_sectors', JSON.stringify(sectors))
  }, [sectors])

  // 🔥 AUTO-IRRIGATION: runs every 3 seconds, checks autoIrrigate sectors with moisture < 40%
  useEffect(() => {
    const interval = setInterval(() => {
      setSectors(prev => prev.map(s => {
        if (s.autoIrrigate && s.moisture < 40) {
          return {
            ...s,
            moisture: Math.min(s.moisture + 25, 100),
            status: 'optimal',
            lastIrrigated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        }
        return s
      }))
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  const openAdd = () => {
    setEditingId(null)
    setFormData({ name: '', moisture: 50, autoIrrigate: false })
    setModalOpen(true)
  }

  const openEdit = (sector) => {
    setEditingId(sector.id)
    setFormData({ name: sector.name, moisture: sector.moisture, autoIrrigate: sector.autoIrrigate })
    setModalOpen(true)
  }

  const deleteSector = (id) => {
    if (window.confirm('Delete this sector?')) setSectors(prev => prev.filter(s => s.id !== id))
  }

  const saveSector = () => {
    if (!formData.name) return
    const status = formData.moisture >= 80 ? 'optimal' : formData.moisture >= 60 ? 'good' : formData.moisture >= 40 ? 'low' : 'critical'
    if (editingId) {
      setSectors(prev => prev.map(s => s.id === editingId ? { ...s, ...formData, status } : s))
    } else {
      setSectors(prev => [...prev, { id: `S-${Date.now()}`, ...formData, status, lastIrrigated: 'Never' }])
    }
    setModalOpen(false)
  }

  const toggleIrrigation = (id) => {
    setSectors(prev => prev.map(s => s.id === id ? { ...s, moisture: Math.min(s.moisture + 25, 100), status: 'optimal', lastIrrigated: 'Just now' } : s))
  }

  const toggleAuto = (id) => {
    setSectors(prev => prev.map(s => s.id === id ? { ...s, autoIrrigate: !s.autoIrrigate } : s))
  }

  const getStatusColor = (s) => ({
    optimal: 'text-green-400 bg-green-400/10 border-green-400/20',
    good: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
    low: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
    critical: 'text-red-400 bg-red-400/10 border-red-400/20'
  }[s] || 'text-blue-400 bg-blue-400/10 border-blue-400/20')

  const getMoistureBar = (m) => m >= 80 ? 'bg-green-500' : m >= 60 ? 'bg-blue-500' : m >= 40 ? 'bg-yellow-500' : 'bg-red-500'

  const avgMoisture = sectors.length > 0 ? Math.round(sectors.reduce((a, s) => a + s.moisture, 0) / sectors.length) : 0

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">💧 Water Management</h1>
          <p className="text-white/40 text-sm">{sectors.length} sectors</p>
        </div>
        <button onClick={openAdd} className="bg-[#a3e635] hover:bg-[#84cc16] text-[#0a0f0a] px-4 py-2 rounded-xl font-semibold text-sm">+ Add Sector</button>
      </div>

      {sectors.length === 0 ? (
        <div className="text-center py-20 bg-[#0f1a0f]/60 border border-white/5 rounded-2xl">
          <div className="text-6xl mb-4">💧</div>
          <h3 className="text-xl font-semibold text-white mb-2">No Sectors Yet</h3>
          <p className="text-white/40 mb-6">Add irrigation sectors to monitor moisture.</p>
          <button onClick={openAdd} className="bg-[#a3e635] hover:bg-[#84cc16] text-[#0a0f0a] px-6 py-3 rounded-xl font-semibold">+ Add First Sector</button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Total Sectors', value: sectors.length, icon: '📍' },
              { label: 'Auto Irrigate', value: sectors.filter(s => s.autoIrrigate).length, icon: '⚙️' },
              { label: 'Avg Moisture', value: `${avgMoisture}%`, icon: '💧' },
              { label: 'Critical', value: sectors.filter(s => s.status === 'critical').length, icon: '⚠️' },
            ].map(stat => (
              <div key={stat.label} className="bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-4">
                <div className="text-2xl mb-1">{stat.icon}</div>
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-xs text-white/40">{stat.label}</div>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {sectors.map(sector => (
              <div key={sector.id} className="bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-5 group">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-white">{sector.name}</h3>
                      <span className={`px-2 py-0.5 rounded-lg text-xs font-medium border ${getStatusColor(sector.status)}`}>{sector.status.toUpperCase()}</span>
                      {sector.autoIrrigate && <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#a3e635]/20 text-[#a3e635] border border-[#a3e635]/30">AUTO</span>}
                    </div>
                    <p className="text-xs text-white/40">Last: {sector.lastIrrigated}</p>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(sector)} className="p-1.5 rounded-lg hover:bg-[#a3e635]/20 text-white/60 hover:text-[#a3e635]">✏️</button>
                    <button onClick={() => deleteSector(sector.id)} className="p-1.5 rounded-lg hover:bg-red-500/20 text-white/60 hover:text-red-400">🗑️</button>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-white/60">Soil Moisture</span>
                    <span className="text-white font-medium">{sector.moisture}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-700 ${getMoistureBar(sector.moisture)}`} style={{ width: `${sector.moisture}%` }} />
                  </div>
                </div>

                <div className="flex gap-2">
                  <button onClick={() => toggleIrrigation(sector.id)} disabled={sector.status === 'optimal'}
                    className="flex-1 py-2 rounded-xl text-sm font-medium transition-colors disabled:opacity-50 bg-[#a3e635]/10 text-[#a3e635] hover:bg-[#a3e635]/20 border border-[#a3e635]/20">
                    {sector.status === 'optimal' ? '✅ Irrigated' : '💦 Irrigate Now'}
                  </button>
                  <button onClick={() => toggleAuto(sector.id)}
                    className={`px-3 py-2 rounded-xl text-sm border transition-colors ${sector.autoIrrigate ? 'bg-[#a3e635]/20 text-[#a3e635] border-[#a3e635]/30' : 'bg-white/5 text-white/40 border-white/10'}`}>
                    ⚙️
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0f1a0f] border border-white/10 rounded-2xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-white mb-4">{editingId ? '✏️ Edit' : '💧 Add'} Sector</h2>
            <div className="space-y-3">
              <input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#a3e635]/50" placeholder="Sector Name *" />
              <div>
                <label className="block text-sm text-white/60 mb-1">Moisture: {formData.moisture}%</label>
                <input type="range" min="0" max="100" value={formData.moisture} onChange={e => setFormData({...formData, moisture: parseInt(e.target.value)})}
                  className="w-full accent-[#a3e635]" />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={formData.autoIrrigate} onChange={e => setFormData({...formData, autoIrrigate: e.target.checked})}
                  className="w-4 h-4 accent-[#a3e635]" />
                <span className="text-sm text-white/60">Auto-Irrigation</span>
              </label>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setModalOpen(false)} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/60 hover:text-white">Cancel</button>
              <button onClick={saveSector} disabled={!formData.name} className="flex-1 bg-[#a3e635] hover:bg-[#84cc16] disabled:opacity-50 text-[#0a0f0a] py-2.5 rounded-xl font-semibold">
                {editingId ? '💾 Update' : '➕ Add'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}