// src/pages/Farms.jsx
import { useState, useEffect } from 'react'
import DashboardLayout from '../components/DashboardLayout.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function Farms() {
  const { user, loading: authLoading } = useAuth()
  const [farms, setFarms] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({ name: '', location: '', area_acres: '', soil_type: '' })

  // Fetch farms on load
  useEffect(() => {
    if (authLoading) return
    if (!user) { setLoading(false); return }
    fetchFarms()
  }, [user, authLoading])

  const fetchFarms = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('farms')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Fetch farms error:', error)
      alert('Error loading farms: ' + error.message)
    } else {
      console.log('Fetched farms:', data) // Debug log
      setFarms(data || [])
    }
    setLoading(false)
  }

  const openAdd = () => {
    setEditingId(null)
    setFormData({ name: '', location: '', area_acres: '', soil_type: '' })
    setModalOpen(true)
  }

  const openEdit = (farm) => {
    setEditingId(farm.id)
    setFormData({ 
      name: farm.name, 
      location: farm.location || '', 
      area_acres: farm.area_acres || '', 
      soil_type: farm.soil_type || '' 
    })
    setModalOpen(true)
  }

  const deleteFarm = async (id) => {
    if (!window.confirm('Delete this farm?')) return
    const { error } = await supabase
      .from('farms')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)
    
    if (error) {
      alert('Error: ' + error.message)
    } else {
      await fetchFarms() // Wait for refresh
    }
  }

  // 🔥 FIXED: Proper async/await and error handling
  const saveFarm = async () => {
    if (!formData.name) return

    try {
      if (editingId) {
        // UPDATE existing farm
        const { error } = await supabase
          .from('farms')
          .update({ 
            name: formData.name, 
            location: formData.location, 
            area_acres: formData.area_acres ? parseFloat(formData.area_acres) : null, 
            soil_type: formData.soil_type 
          })
          .eq('id', editingId)
          .eq('user_id', user.id)
        
        if (error) throw error
        
      } else {
        // INSERT new farm - 🔥 FIXED: Added .select() to get returned data
        const { data, error } = await supabase
          .from('farms')
          .insert({ 
            user_id: user.id, 
            name: formData.name, 
            location: formData.location, 
            area_acres: formData.area_acres ? parseFloat(formData.area_acres) : null, 
            soil_type: formData.soil_type 
          })
          .select() // This returns the inserted data
        
        if (error) throw error
        console.log('Inserted farm:', data) // Debug log
      }

      setModalOpen(false)
      
      // 🔥 FIXED: Clear form BEFORE fetching
      setFormData({ name: '', location: '', area_acres: '', soil_type: '' })
      
      // 🔥 FIXED: Wait for fetch to complete
      await fetchFarms()
      
    } catch (err) {
      console.error('Save error:', err)
      alert('Error saving farm: ' + err.message)
    }
  }

  if (authLoading || loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#a3e635]"></div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">My Farms</h1>
          <p className="text-white/40 text-sm">{farms.length} farms</p>
        </div>
        <button onClick={openAdd} className="bg-[#a3e635] hover:bg-[#84cc16] text-[#0a0f0a] px-4 py-2 rounded-xl font-semibold text-sm">
          + Add Farm
        </button>
      </div>

      {farms.length === 0 ? (
        <div className="text-center py-20 bg-[#0f1a0f]/60 border border-white/5 rounded-2xl">
          <div className="text-6xl mb-4">🌾</div>
          <h3 className="text-xl font-semibold text-white mb-2">No Farms Yet</h3>
          <p className="text-white/40 mb-6">Add your first farm to start tracking.</p>
          <button onClick={openAdd} className="bg-[#a3e635] hover:bg-[#84cc16] text-[#0a0f0a] px-6 py-3 rounded-xl font-semibold">
            + Add First Farm
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {farms.map((farm) => (
            <div key={farm.id} className="bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-colors group">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-[#a3e635]/10 flex items-center justify-center text-xl">🌾</div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(farm)} className="p-1.5 rounded-lg hover:bg-[#a3e635]/20 text-white/60 hover:text-[#a3e635]">✏️</button>
                  <button onClick={() => deleteFarm(farm.id)} className="p-1.5 rounded-lg hover:bg-red-500/20 text-white/60 hover:text-red-400">🗑️</button>
                </div>
              </div>
              <h3 className="font-semibold text-white mb-1">{farm.name}</h3>
              <p className="text-sm text-white/40 mb-3">
                {farm.location || 'No location'} • {farm.area_acres ? farm.area_acres + ' acres' : 'N/A'}
              </p>
              {farm.soil_type && <p className="text-xs text-[#a3e635]/60 mb-2">🪨 {farm.soil_type}</p>}
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0f1a0f] border border-white/10 rounded-2xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-white mb-4">
              {editingId ? 'Edit Farm' : 'Add Farm'}
            </h2>
            <div className="space-y-3">
              <input 
                value={formData.name} 
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#a3e635]/50" 
                placeholder="Farm Name *" 
              />
              <input 
                value={formData.location} 
                onChange={e => setFormData({...formData, location: e.target.value})}
                className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#a3e635]/50" 
                placeholder="Location" 
              />
              <input 
                type="number" 
                value={formData.area_acres} 
                onChange={e => setFormData({...formData, area_acres: e.target.value})}
                className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#a3e635]/50" 
                placeholder="Area (acres)" 
              />
              <input 
                value={formData.soil_type} 
                onChange={e => setFormData({...formData, soil_type: e.target.value})}
                className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#a3e635]/50" 
                placeholder="Soil Type (e.g. Loamy, Clay)" 
              />
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setModalOpen(false)} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/60 hover:text-white">
                Cancel
              </button>
              <button 
                onClick={saveFarm} 
                disabled={!formData.name}
                className="flex-1 bg-[#a3e635] hover:bg-[#84cc16] disabled:opacity-50 text-[#0a0f0a] py-2.5 rounded-xl font-semibold"
              >
                {editingId ? 'Update' : 'Add'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}