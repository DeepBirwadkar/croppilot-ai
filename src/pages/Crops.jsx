// src/pages/Crops.jsx
import { useState, useEffect } from 'react'
import DashboardLayout from '../components/DashboardLayout.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function Crops() {
  const { user, loading: authLoading } = useAuth()
  const [crops, setCrops] = useState([])
  const [farms, setFarms] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({ crop_name: '', farm_id: '', plant_date: '', harvest_date: '', expected_yield: '' })

  useEffect(() => {
    if (authLoading) return
    if (!user) { setLoading(false); return }
    fetchData()
  }, [user, authLoading])

  const fetchData = async () => {
    setLoading(true)
    const [cropsRes, farmsRes] = await Promise.all([
      supabase.from('crops').select('*, farms(name)').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('farms').select('id, name').eq('user_id', user.id)
    ])
    if (cropsRes.error) console.error(cropsRes.error)
    else setCrops(cropsRes.data || [])
    if (farmsRes.error) console.error(farmsRes.error)
    else setFarms(farmsRes.data || [])
    setLoading(false)
  }

  const openAdd = () => {
    setEditingId(null)
    setFormData({ crop_name: '', farm_id: '', plant_date: '', harvest_date: '', expected_yield: '' })
    setModalOpen(true)
  }

  const openEdit = (crop) => {
    setEditingId(crop.id)
    setFormData({
      crop_name: crop.crop_name,
      farm_id: crop.farm_id || '',
      plant_date: crop.plant_date || '',
      harvest_date: crop.harvest_date || '',
      expected_yield: crop.expected_yield || ''
    })
    setModalOpen(true)
  }

  const deleteCrop = async (id) => {
    if (!window.confirm('Delete this crop?')) return
    const { error } = await supabase.from('crops').delete().eq('id', id).eq('user_id', user.id)
    if (error) alert('Error: ' + error.message)
    else await fetchData()  // await added
  }

  const saveCrop = async () => {
    if (!formData.crop_name) return

    const payload = {
      crop_name: formData.crop_name,
      farm_id: formData.farm_id || null,
      plant_date: formData.plant_date || null,
      harvest_date: formData.harvest_date || null,
      expected_yield: formData.expected_yield ? parseFloat(formData.expected_yield) : null
    }

    try {
      if (editingId) {
        const { error } = await supabase.from('crops').update(payload).eq('id', editingId).eq('user_id', user.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('crops').insert({ ...payload, user_id: user.id }).select()
        if (error) throw error
      }

      setModalOpen(false)
      setFormData({ crop_name: '', farm_id: '', plant_date: '', harvest_date: '', expected_yield: '' })
      await fetchData()  // await added

    } catch (err) {
      alert('Error: ' + err.message)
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
          <h1 className="text-2xl font-bold text-white">My Crops</h1>
          <p className="text-white/40 text-sm">{crops.length} crops</p>
        </div>
        <button onClick={openAdd} className="bg-[#a3e635] hover:bg-[#84cc16] text-[#0a0f0a] px-4 py-2 rounded-xl font-semibold text-sm">+ Add Crop</button>
      </div>

      {crops.length === 0 ? (
        <div className="text-center py-20 bg-[#0f1a0f]/60 border border-white/5 rounded-2xl">
          <div className="text-6xl mb-4">🌱</div>
          <h3 className="text-xl font-semibold text-white mb-2">No Crops Yet</h3>
          <p className="text-white/40 mb-6">Add your first crop to track growth.</p>
          <button onClick={openAdd} className="bg-[#a3e635] hover:bg-[#84cc16] text-[#0a0f0a] px-6 py-3 rounded-xl font-semibold">+ Add First Crop</button>
        </div>
      ) : (
        <div className="bg-[#0f1a0f]/60 border border-white/5 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left text-xs text-white/40 uppercase px-6 py-4">Crop</th>
                  <th className="text-left text-xs text-white/40 uppercase px-6 py-4">Farm</th>
                  <th className="text-left text-xs text-white/40 uppercase px-6 py-4">Plant Date</th>
                  <th className="text-left text-xs text-white/40 uppercase px-6 py-4">Harvest</th>
                  <th className="text-left text-xs text-white/40 uppercase px-6 py-4">Yield</th>
                  <th className="text-right text-xs text-white/40 uppercase px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {crops.map((crop) => (
                  <tr key={crop.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#a3e635]/10 flex items-center justify-center">🌱</div>
                        <p className="text-sm font-medium text-white">{crop.crop_name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-white/60">{crop.farms?.name || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-white/60">{crop.plant_date || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-white/60">{crop.harvest_date || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-white/60">{crop.expected_yield ? crop.expected_yield + ' kg' : 'N/A'}</td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEdit(crop)} className="p-1.5 rounded-lg hover:bg-[#a3e635]/20 text-white/60 hover:text-[#a3e635]">✏️</button>
                        <button onClick={() => deleteCrop(crop.id)} className="p-1.5 rounded-lg hover:bg-red-500/20 text-white/60 hover:text-red-400">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0f1a0f] border border-white/10 rounded-2xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-white mb-4">{editingId ? 'Edit' : 'Add'} Crop</h2>
            <div className="space-y-3">
              <input value={formData.crop_name} onChange={e => setFormData({...formData, crop_name: e.target.value})}
                className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#a3e635]/50" placeholder="Crop Name *" />
              <select value={formData.farm_id} onChange={e => setFormData({...formData, farm_id: e.target.value})}
                className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#a3e635]/50">
                <option value="">Select Farm (optional)</option>
                {farms.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-white/40 mb-1">Plant Date</label>
                  <input type="date" value={formData.plant_date} onChange={e => setFormData({...formData, plant_date: e.target.value})}
                    className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#a3e635]/50" />
                </div>
                <div>
                  <label className="block text-xs text-white/40 mb-1">Harvest Date</label>
                  <input type="date" value={formData.harvest_date} onChange={e => setFormData({...formData, harvest_date: e.target.value})}
                    className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#a3e635]/50" />
                </div>
              </div>
              <input type="number" value={formData.expected_yield} onChange={e => setFormData({...formData, expected_yield: e.target.value})}
                className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#a3e635]/50" placeholder="Expected Yield (kg)" />
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setModalOpen(false)} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/60 hover:text-white">Cancel</button>
              <button onClick={saveCrop} disabled={!formData.crop_name} className="flex-1 bg-[#a3e635] hover:bg-[#84cc16] disabled:opacity-50 text-[#0a0f0a] py-2.5 rounded-xl font-semibold">
                {editingId ? 'Update' : 'Add'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}