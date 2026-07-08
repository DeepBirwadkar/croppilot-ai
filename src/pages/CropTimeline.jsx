// src/pages/CropTimeline.jsx
import { useEffect, useState } from 'react'
import DashboardLayout from '../components/DashboardLayout.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../context/AuthContext.jsx'

const stages = [
  { key: 'germination', label: 'Seed Germination', pct: 10, icon: '🌱', color: 'bg-green-400' },
  { key: 'vegetative', label: 'Vegetative Growth', pct: 30, icon: '🌿', color: 'bg-lime-400' },
  { key: 'flowering', label: 'Flowering', pct: 55, icon: '🌸', color: 'bg-yellow-400' },
  { key: 'fruiting', label: 'Fruit Development', pct: 80, icon: '🍅', color: 'bg-orange-400' },
  { key: 'harvest', label: 'Harvest Ready', pct: 100, icon: '🌾', color: 'bg-[#a3e635]' }
]

function getProgress(plantDate, harvestDate) {
  const start = new Date(plantDate).getTime()
  const end = new Date(harvestDate).getTime()
  const now = Date.now()
  if (!start || !end || end <= start) return 0
  const pct = ((now - start) / (end - start)) * 100
  return Math.min(100, Math.max(0, Math.round(pct)))
}

function getStage(progress) {
  return stages.find((s) => progress <= s.pct) || stages[stages.length - 1]
}

export default function CropTimeline() {
  const { user, loading: authLoading } = useAuth()
  const [crops, setCrops] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (authLoading) return
    if (!user) { setLoading(false); return }
    fetchCrops()
  }, [user, authLoading])

  const fetchCrops = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('crops')
      .select('*, farms(name)')
      .eq('user_id', user.id)
      .order('plant_date', { ascending: false })

    if (error) {
      console.error('Error fetching crops:', error)
    } else {
      setCrops(data || [])
    }
    setLoading(false)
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
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">📅 Crop Timeline</h1>
        <p className="text-white/40 text-sm">Track growth stages from planting to harvest</p>
      </div>

      {crops.length === 0 ? (
        <div className="text-center py-20 bg-[#0f1a0f]/60 border border-white/5 rounded-2xl">
          <div className="text-6xl mb-4">📅</div>
          <h3 className="text-xl font-semibold text-white mb-2">No Timelines Yet</h3>
          <p className="text-white/40 mb-6">Add crops with plant and harvest dates to see growth timelines.</p>
          <a href="/crops" className="bg-[#a3e635] hover:bg-[#84cc16] text-[#0a0f0a] px-6 py-3 rounded-xl font-semibold transition-colors inline-block">
            + Add Crops
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          {crops.map((c) => {
            const progress = getProgress(c.plant_date, c.harvest_date)
            const currentStage = getStage(progress)
            const daysLeft = c.harvest_date ? Math.ceil((new Date(c.harvest_date) - Date.now()) / (1000 * 60 * 60 * 24)) : null

            return (
              <div key={c.id} className="bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-[#a3e635]/10 flex items-center justify-center text-2xl">
                      {currentStage.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-white text-lg">{c.crop_name}</h3>
                      <p className="text-sm text-white/40">{c.farms?.name || 'No farm assigned'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-[#a3e635]">{progress}%</div>
                    <div className="text-xs text-white/40">{currentStage.label}</div>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ${currentStage.color}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between mt-2">
                    {stages.map((s) => (
                      <div key={s.key} className="flex flex-col items-center">
                        <div className={`w-2 h-2 rounded-full mb-1 ${progress >= s.pct ? 'bg-[#a3e635]' : 'bg-white/20'}`} />
                        <span className={`text-[10px] ${progress >= s.pct ? 'text-[#a3e635]' : 'text-white/30'}`}>
                          {s.pct}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                      <span className="text-white/30">🌱</span>
                      <span className="text-white/60">Planted</span>
                      <span className="text-white font-medium">{c.plant_date || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-white/30">🌾</span>
                      <span className="text-white/60">Harvest</span>
                      <span className="text-white font-medium">{c.harvest_date || 'N/A'}</span>
                    </div>
                  </div>
                  {daysLeft !== null && daysLeft > 0 && (
                    <span className="text-[#a3e635] text-xs bg-[#a3e635]/10 px-3 py-1 rounded-full border border-[#a3e635]/20">
                      ⏳ {daysLeft} days left
                    </span>
                  )}
                  {daysLeft !== null && daysLeft <= 0 && (
                    <span className="text-green-400 text-xs bg-green-400/10 px-3 py-1 rounded-full border border-green-400/20">
                      ✅ Ready to harvest!
                    </span>
                  )}
                </div>

                {c.expected_yield && (
                  <div className="mt-3 pt-3 border-t border-white/5 flex items-center gap-2 text-sm">
                    <span className="text-white/30">📦</span>
                    <span className="text-white/60">Expected Yield:</span>
                    <span className="text-[#a3e635] font-medium">{c.expected_yield} kg</span>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-6 bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-5">
        <h3 className="font-semibold text-white mb-3 text-sm">Growth Stages</h3>
        <div className="flex flex-wrap gap-3">
          {stages.map((s) => (
            <div key={s.key} className="flex items-center gap-2 bg-white/5 px-3 py-2 rounded-lg">
              <div className={`w-3 h-3 rounded-full ${s.color}`} />
              <span className="text-xs text-white/60">{s.icon} {s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}