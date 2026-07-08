// src/pages/FertilizerPlanner.jsx
import { useState, useEffect } from 'react'
import DashboardLayout from '../components/DashboardLayout.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function FertilizerPlanner() {
  const { user, loading: authLoading } = useAuth()
  const [crops, setCrops] = useState([])
  const [selectedCrop, setSelectedCrop] = useState('')
  const [week, setWeek] = useState(1)
  const [fertilizer, setFertilizer] = useState('')
  const [notes, setNotes] = useState('')
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(false)
  const [pageLoading, setPageLoading] = useState(true)  // 🔥 NEW

  useEffect(() => {
    if (authLoading) return
    if (!user) { setPageLoading(false); return }
    fetchData()
  }, [user, authLoading])

  const fetchData = async () => {
    setPageLoading(true)  // 🔥 Show loading
    const [cropsRes, logsRes] = await Promise.all([
      supabase.from('crops').select('id, crop_name').eq('user_id', user.id),
      supabase.from('fertilizer_logs').select('*, crops(crop_name)').eq('user_id', user.id).order('created_at', { ascending: false })
    ])
    if (cropsRes.error) console.error(cropsRes.error)
    else setCrops(cropsRes.data || [])
    if (logsRes.error) console.error(logsRes.error)
    else setLogs(logsRes.data || [])
    setPageLoading(false)
  }

  const saveLog = async () => {
    if (!selectedCrop || !fertilizer) return
    setLoading(true)

    try {
      const { error } = await supabase.from('fertilizer_logs').insert({
        user_id: user.id,
        crop_id: selectedCrop,
        week_number: week,
        fertilizer,
        notes
      }).select()

      if (error) throw error

      setFertilizer(''); setNotes(''); setWeek(1)
      await fetchData()  // 🔥 await added

    } catch (err) {
      alert('Error: ' + err.message)
    }
    setLoading(false)
  }

  const deleteLog = async (id) => {
    if (!window.confirm('Delete?')) return
    const { error } = await supabase.from('fertilizer_logs').delete().eq('id', id).eq('user_id', user.id)
    if (!error) await fetchData()  // 🔥 await added
  }

  if (authLoading || pageLoading) {  // 🔥 Check pageLoading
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
      <h1 className="text-2xl font-bold text-white mb-6">Fertilizer Planner</h1>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4">Add Schedule</h2>
          <div className="space-y-3">
            <select value={selectedCrop} onChange={e => setSelectedCrop(e.target.value)}
              className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#a3e635]/50">
              <option value="">Select Crop *</option>
              {crops.map(c => <option key={c.id} value={c.id}>{c.crop_name}</option>)}
            </select>
            <input type="number" value={week} onChange={e => setWeek(parseInt(e.target.value) || 1)}
              className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white" placeholder="Week Number" />
            <input value={fertilizer} onChange={e => setFertilizer(e.target.value)}
              className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#a3e635]/50" placeholder="Fertilizer Name *" />
            <textarea value={notes} onChange={e => setNotes(e.target.value)}
              className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#a3e635]/50 h-24 resize-none" placeholder="Notes (optional)" />
            <button onClick={saveLog} disabled={!selectedCrop || !fertilizer || loading}
              className="w-full bg-[#a3e635] hover:bg-[#84cc16] disabled:opacity-50 text-[#0a0f0a] font-semibold py-3 rounded-xl">
              {loading ? 'Saving...' : 'Add Schedule'}
            </button>
          </div>
        </div>

        <div className="bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4">Schedule History ({logs.length})</h2>
          {logs.length === 0 ? (
            <p className="text-white/30 text-center py-12">No schedules yet</p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {logs.map((log) => (
                <div key={log.id} className="bg-[#0a0f0a] rounded-xl p-4 border border-white/5 flex justify-between group">
                  <div>
                    <p className="text-sm font-medium text-white">{log.crops?.crop_name || 'Unknown'}</p>
                    <p className="text-xs text-[#a3e635]">Week {log.week_number} • {log.fertilizer}</p>
                    {log.notes && <p className="text-xs text-white/40 mt-1">{log.notes}</p>}
                  </div>
                  <button onClick={() => deleteLog(log.id)} className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/20 rounded-lg text-white/40 hover:text-red-400">🗑️</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}