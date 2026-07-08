// src/pages/FertilizerPlanner.jsx
import { useState, useEffect } from 'react'
import DashboardLayout from '../components/DashboardLayout.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../context/AuthContext.jsx'

// 🔥 Fertilizer recommendation engine by crop + week
const FERTILIZER_GUIDE = {
  tomato: {
    early: { weeks: [1, 2, 3], fertilizer: '10-10-10 NPK Starter', note: 'Balanced for seedling establishment' },
    veg: { weeks: [4, 5, 6, 7, 8], fertilizer: '5-10-10 High Phosphorus', note: 'Promotes flowering & fruit set' },
    late: { weeks: [9, 10, 11, 12], fertilizer: '3-4-6 Potassium Boost', note: 'Ripening & disease resistance' }
  },
  corn: {
    early: { weeks: [1, 2, 3], fertilizer: '20-10-10 Nitrogen Heavy', note: 'Rapid vegetative growth' },
    veg: { weeks: [4, 5, 6, 7, 8], fertilizer: '16-16-16 Balanced', note: 'Tasseling & silking stage' },
    late: { weeks: [9, 10, 11, 12], fertilizer: '10-20-20 Low Nitrogen', note: 'Grain filling phase' }
  },
  wheat: {
    early: { weeks: [1, 2, 3, 4], fertilizer: '20-10-10 Nitrogen Heavy', note: 'Tillering stage' },
    veg: { weeks: [5, 6, 7, 8], fertilizer: '15-15-15 Balanced', note: 'Stem elongation' },
    late: { weeks: [9, 10, 11], fertilizer: '10-20-20 Low Nitrogen', note: 'Grain development' }
  },
  rice: {
    early: { weeks: [1, 2, 3], fertilizer: '20-10-10 Nitrogen Heavy', note: 'Seedling & tillering' },
    veg: { weeks: [4, 5, 6, 7], fertilizer: '14-14-14 Balanced', note: 'Panicle initiation' },
    late: { weeks: [8, 9, 10], fertilizer: '12-24-24 Potassium Rich', note: 'Grain filling' }
  },
  soybean: {
    early: { weeks: [1, 2, 3, 4], fertilizer: '0-20-20 Low Nitrogen', note: 'Nitrogen fixation active' },
    veg: { weeks: [5, 6, 7, 8], fertilizer: '5-10-10 Phosphorus Focus', note: 'Pod development' },
    late: { weeks: [9, 10, 11], fertilizer: '0-0-25 Potassium Only', note: 'Seed maturation' }
  },
  potato: {
    early: { weeks: [1, 2, 3], fertilizer: '15-15-15 Balanced', note: 'Sprout emergence' },
    veg: { weeks: [4, 5, 6, 7], fertilizer: '10-20-20 High Phosphorus', note: 'Tuber initiation' },
    late: { weeks: [8, 9, 10], fertilizer: '5-10-20 Low Nitrogen', note: 'Tuber bulking' }
  }
}

function getSuggestedFertilizer(cropName, weekNum) {
  const key = Object.keys(FERTILIZER_GUIDE).find(k => cropName.toLowerCase().includes(k))
  if (!key) return null
  const guide = FERTILIZER_GUIDE[key]
  const phase = Object.values(guide).find(p => p.weeks.includes(weekNum))
  return phase || null
}

export default function FertilizerPlanner() {
  const { user, loading: authLoading } = useAuth()
  const [crops, setCrops] = useState([])
  const [selectedCrop, setSelectedCrop] = useState('')
  const [week, setWeek] = useState(1)
  const [fertilizer, setFertilizer] = useState('')
  const [notes, setNotes] = useState('')
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(false)
  const [suggestion, setSuggestion] = useState(null)

  useEffect(() => {
    if (authLoading) return
    if (!user) return
    fetchData()
  }, [user, authLoading])

  // 🔥 AUTO-SUGGEST: when crop or week changes, look up recommended fertilizer
  useEffect(() => {
    if (!selectedCrop || !week) {
      setSuggestion(null)
      return
    }
    const crop = crops.find(c => c.id === selectedCrop)
    if (!crop) {
      setSuggestion(null)
      return
    }
    const rec = getSuggestedFertilizer(crop.crop_name, week)
    setSuggestion(rec)
  }, [selectedCrop, week, crops])

  const fetchData = async () => {
    const [cropsRes, logsRes] = await Promise.all([
      supabase.from('crops').select('id, crop_name').eq('user_id', user.id),
      supabase.from('fertilizer_logs').select('*, crops(crop_name)').eq('user_id', user.id).order('created_at', { ascending: false })
    ])
    if (cropsRes.data) setCrops(cropsRes.data)
    if (logsRes.data) setLogs(logsRes.data)
  }

  const applySuggestion = () => {
    if (!suggestion) return
    setFertilizer(suggestion.fertilizer)
    setNotes(suggestion.note)
  }

  const saveLog = async () => {
    if (!selectedCrop || !fertilizer) return
    setLoading(true)
    const { error } = await supabase.from('fertilizer_logs').insert({
      user_id: user.id,
      crop_id: selectedCrop,
      week_number: week,
      fertilizer,
      notes
    })
    if (error) alert('Error: ' + error.message)
    else {
      setFertilizer(''); setNotes(''); setWeek(1); setSelectedCrop(''); setSuggestion(null)
      fetchData()
    }
    setLoading(false)
  }

  const deleteLog = async (id) => {
    if (!window.confirm('Delete?')) return
    await supabase.from('fertilizer_logs').delete().eq('id', id).eq('user_id', user.id)
    fetchData()
  }

  const selectedCropName = crops.find(c => c.id === selectedCrop)?.crop_name || ''

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold text-white mb-6">🧪 Fertilizer Planner</h1>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4">Add Schedule</h2>
          <div className="space-y-3">
            <select value={selectedCrop} onChange={e => setSelectedCrop(e.target.value)}
              className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#a3e635]/50">
              <option value="">Select Crop *</option>
              {crops.map(c => <option key={c.id} value={c.id}>{c.crop_name}</option>)}
            </select>

            <input type="number" min="1" max="52" value={week} onChange={e => setWeek(parseInt(e.target.value) || 1)}
              className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#a3e635]/50" placeholder="Week Number" />

            {/* 🔥 SUGGESTION BANNER */}
            {suggestion && (
              <div className="bg-[#a3e635]/10 border border-[#a3e635]/20 rounded-xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#a3e635] font-medium uppercase tracking-wide mb-1">Recommended</p>
                    <p className="text-sm text-white font-semibold">{suggestion.fertilizer}</p>
                    <p className="text-xs text-white/50 mt-1">{suggestion.note}</p>
                  </div>
                  <button onClick={applySuggestion}
                    className="shrink-0 bg-[#a3e635] hover:bg-[#84cc16] text-[#0a0f0a] text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors">
                    Apply
                  </button>
                </div>
              </div>
            )}

            {!suggestion && selectedCrop && (
              <p className="text-xs text-white/30 italic">No guide available for {selectedCropName} at week {week}. Enter manually.</p>
            )}

            <input value={fertilizer} onChange={e => setFertilizer(e.target.value)}
              className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#a3e635]/50" placeholder="Fertilizer Name *" />
            <textarea value={notes} onChange={e => setNotes(e.target.value)}
              className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#a3e635]/50 h-24 resize-none" placeholder="Notes (optional)" />
            <button onClick={saveLog} disabled={!selectedCrop || !fertilizer || loading}
              className="w-full bg-[#a3e635] hover:bg-[#84cc16] disabled:opacity-50 text-[#0a0f0a] font-semibold py-3 rounded-xl transition-colors">
              {loading ? 'Saving...' : 'Add Schedule'}
            </button>
          </div>
        </div>

        <div className="bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4">📋 Schedule History</h2>
          {logs.length === 0 ? (
            <p className="text-white/30 text-center py-12">No schedules yet</p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {logs.map((log) => (
                <div key={log.id} className="bg-[#0a0f0a] rounded-xl p-4 border border-white/5 flex justify-between group hover:border-white/10 transition-colors">
                  <div>
                    <p className="text-sm font-medium text-white">{log.crops?.crop_name || 'Unknown'}</p>
                    <p className="text-xs text-[#a3e635]">Week {log.week_number} • {log.fertilizer}</p>
                    {log.notes && <p className="text-xs text-white/40 mt-1">{log.notes}</p>}
                  </div>
                  <button onClick={() => deleteLog(log.id)} className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/20 rounded-lg text-white/40 hover:text-red-400 transition-all">🗑️</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}