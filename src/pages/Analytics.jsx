// src/pages/Analytics.jsx
import { useEffect, useState, useCallback } from "react"
import DashboardLayout from "../components/DashboardLayout.jsx"
import { supabase } from "../lib/supabaseClient.js"
import { useAuth } from "../context/AuthContext.jsx"
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from "recharts"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"

const COLORS = ['#a3e635', '#84cc16', '#65a30d', '#4d7c0f', '#3f6212']

// 🔥 DEMO DATA — shows when database is empty
const DEMO_WATER = [
  { name: 'Tomato', liters: 2450 },
  { name: 'Corn', liters: 3800 },
  { name: 'Wheat', liters: 1200 },
  { name: 'Rice', liters: 5600 },
  { name: 'Potato', liters: 1800 },
]

const DEMO_REPORTS = [
  { day: 'Jul 1', count: 3 },
  { day: 'Jul 2', count: 5 },
  { day: 'Jul 3', count: 2 },
  { day: 'Jul 4', count: 8 },
  { day: 'Jul 5', count: 4 },
  { day: 'Jul 6', count: 6 },
  { day: 'Jul 7', count: 3 },
]

const DEMO_CROPS = [
  { name: 'Tomato', value: 450 },
  { name: 'Corn', value: 1200 },
  { name: 'Wheat', value: 800 },
  { name: 'Rice', value: 2000 },
  { name: 'Potato', value: 600 },
]

export default function Analytics() {
  const { user, loading: authLoading } = useAuth()
  const [waterData, setWaterData] = useState([])
  const [reportData, setReportData] = useState([])
  const [cropStats, setCropStats] = useState([])
  const [loading, setLoading] = useState(true)
  const [hasRealData, setHasRealData] = useState(false)

  // 🔥 FETCH FUNCTION — extracted so we can call it multiple ways
  const fetchData = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const [{ data: waterLogs }, { data: aiReports }, { data: crops }] = await Promise.all([
        supabase.from("water_logs").select("crop, created_at, plan").eq('user_id', user.id).order("created_at", { ascending: true }),
        supabase.from("ai_reports").select("created_at").eq('user_id', user.id),
        supabase.from("crops").select("crop_name, expected_yield").eq('user_id', user.id)
      ])

      // Water usage
      const waterMap = {}
      ;(waterLogs || []).forEach((d) => {
        const crop = d.crop || 'Unknown'
        const liters = d.plan?.dailyLiters || d.plan?.waterNeeded ? parseInt(d.plan.waterNeeded) : 0
        waterMap[crop] = (waterMap[crop] || 0) + liters
      })
      const realWater = Object.entries(waterMap).map(([name, liters]) => ({ name, liters }))

      // AI reports
      const grouped = {}
      ;(aiReports || []).forEach((r) => {
        const day = new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        grouped[day] = (grouped[day] || 0) + 1
      })
      const realReports = Object.entries(grouped).map(([day, count]) => ({ day, count }))

      // Crop yield
      const realCrops = (crops || []).map(c => ({
        name: c.crop_name,
        value: c.expected_yield || 0
      })).filter(c => c.value > 0)

      const hasData = realWater.length > 0 || realReports.length > 0 || realCrops.length > 0
      setHasRealData(hasData)

      setWaterData(realWater.length > 0 ? realWater : DEMO_WATER)
      setReportData(realReports.length > 0 ? realReports : DEMO_REPORTS)
      setCropStats(realCrops.length > 0 ? realCrops : DEMO_CROPS)

    } catch (err) {
      console.error('Analytics error:', err)
      setWaterData(DEMO_WATER)
      setReportData(DEMO_REPORTS)
      setCropStats(DEMO_CROPS)
    } finally {
      setLoading(false)
    }
  }, [user])

  // 🔥 Initial load
  useEffect(() => {
    if (authLoading) return
    if (!user) { setLoading(false); return }
    fetchData()
  }, [user, authLoading, fetchData])

  // 🔥 AUTO-REFRESH: re-fetch when window regains focus (user switches back to Analytics tab)
  useEffect(() => {
    const handleFocus = () => {
      if (!loading) fetchData()
    }
    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [fetchData, loading])

  // 🔥 AUTO-REFRESH: poll every 10 seconds for real-time feel
  useEffect(() => {
    const interval = setInterval(() => {
      if (!loading) fetchData()
    }, 10000)
    return () => clearInterval(interval)
  }, [fetchData, loading])

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0f1a0f] border border-white/10 rounded-xl px-4 py-3 shadow-xl">
          <p className="text-white font-medium text-sm mb-1">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-[#a3e635] text-sm">
              {entry.name}: {entry.value}{entry.name === 'liters' ? ' L' : ''}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  const totalWater = waterData.reduce((a, b) => a + b.liters, 0)
  const totalReports = reportData.reduce((a, b) => a + b.count, 0)
  const totalYield = cropStats.reduce((a, b) => a + b.value, 0)

  const statCards = [
    { label: 'Water Used', value: `${(totalWater / 1000).toFixed(1)}k L`, badge: `${waterData.length} crops`, icon: '💧' },
    { label: 'AI Reports', value: totalReports, badge: 'all time', icon: '🧠' },
    { label: 'Expected Yield', value: `${totalYield} kg`, badge: `${cropStats.length} crops`, icon: '🌾' },
    { label: 'Active Farms', value: waterData.length, badge: 'tracked', icon: '🚜' },
  ]

  if (authLoading || loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-8 w-48 bg-white/10" />
          <Skeleton className="h-4 w-64 bg-white/10" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 bg-white/10 rounded-2xl" />)}
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <Skeleton className="h-[350px] bg-white/10 rounded-2xl" />
            <Skeleton className="h-[350px] bg-white/10 rounded-2xl" />
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Analytics</h1>
          <p className="text-white/40 text-sm">
            Insights from your farming data
            {!hasRealData && <span className="ml-2 text-[#a3e635]/60 text-xs">(showing demo data — add real data to see yours)</span>}
          </p>
        </div>
        {/* 🔥 Manual refresh button */}
        <button
          onClick={fetchData}
          className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 hover:text-white text-sm transition-colors"
          title="Refresh data"
        >
          🔄 Refresh
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {statCards.map((stat) => (
          <Card key={stat.label} className="bg-[#0f1a0f]/80 border-white/5 hover:border-[#a3e635]/20 transition-colors">
            <CardHeader className="pb-2">
              <CardDescription className="text-white/40 text-xs flex items-center gap-2">
                <span className="text-lg">{stat.icon}</span>
                {stat.label}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stat.value}</div>
              <Badge variant="outline" className="mt-2 border-[#a3e635]/30 text-[#a3e635] text-xs bg-[#a3e635]/10">
                {stat.badge}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Water Usage Chart */}
        <Card className="bg-[#0f1a0f]/80 border-white/5">
          <CardHeader>
            <CardTitle className="text-white text-lg">Water Usage by Crop</CardTitle>
            <CardDescription className="text-white/40">Liters consumed per crop type</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={waterData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} tickLine={false} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
                  <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} tickLine={false} axisLine={false} tickFormatter={(value) => `${value >= 1000 ? (value/1000).toFixed(1) + 'k' : value}L`} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(163,230,53,0.05)' }} />
                  <Bar dataKey="liters" fill="#a3e635" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* AI Usage Chart */}
        <Card className="bg-[#0f1a0f]/80 border-white/5">
          <CardHeader>
            <CardTitle className="text-white text-lg">AI Usage Over Time</CardTitle>
            <CardDescription className="text-white/40">Daily AI interactions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={reportData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} tickLine={false} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
                  <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="count" stroke="#a3e635" strokeWidth={2} dot={{ fill: '#a3e635', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, fill: '#84cc16' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Yield Distribution */}
        <Card className="bg-[#0f1a0f]/80 border-white/5">
          <CardHeader>
            <CardTitle className="text-white text-lg">Expected Yield Distribution</CardTitle>
            <CardDescription className="text-white/40">By crop type (kg)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px] w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={cropStats} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                    {cropStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-3 mt-4">
              {cropStats.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="text-xs text-white/60">{entry.name} ({entry.value}kg)</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card className="bg-[#0f1a0f]/80 border-white/5">
          <CardHeader>
            <CardTitle className="text-white text-lg">Quick Stats</CardTitle>
            <CardDescription className="text-white/40">Your farming overview</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-0">
              {[
                { label: 'Most Water-Intensive Crop', value: waterData.length > 0 ? waterData.reduce((a, b) => a.liters > b.liters ? a : b).name : 'N/A', icon: '💧' },
                { label: 'Top AI Query Day', value: reportData.length > 0 ? reportData.reduce((a, b) => a.count > b.count ? a : b).day : 'N/A', icon: '📅' },
                { label: 'Highest Yield Crop', value: cropStats.length > 0 ? cropStats.reduce((a, b) => a.value > b.value ? a : b).name : 'N/A', icon: '🏆' },
                { label: 'Data Points Tracked', value: waterData.length + reportData.length + cropStats.length, icon: '📈' },
              ].map((item, i, arr) => (
                <div key={item.label}>
                  <div className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{item.icon}</span>
                      <span className="text-sm text-white/60">{item.label}</span>
                    </div>
                    <Badge className="bg-[#a3e635]/10 text-[#a3e635] border-[#a3e635]/20">
                      {item.value}
                    </Badge>
                  </div>
                  {i < arr.length - 1 && <Separator className="bg-white/5" />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}