// src/components/WeatherWidget.jsx
import { useState, useEffect, useCallback } from 'react'

const OPENWEATHER_API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY
const API_BASE = 'https://api.openweathermap.org/data/2.5'

// SVG weather icons instead of emojis
const WeatherIcon = ({ icon, className = "w-8 h-8" }) => {
  const icons = {
    '01d': <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>,
    '01n': <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>,
    '02d': <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>,
    '02n': <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>,
    '03d': <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>,
    '03n': <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>,
    '04d': <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>,
    '04n': <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>,
    '09d': <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/><path d="M8 19v2M12 19v2M16 19v2"/></svg>,
    '09n': <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/><path d="M8 19v2M12 19v2M16 19v2"/></svg>,
    '10d': <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/><path d="M8 19v2M12 19v2M16 19v2"/></svg>,
    '10n': <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/><path d="M8 19v2M12 19v2M16 19v2"/></svg>,
    '11d': <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/><path d="M13 16l-4 4h4l-2 4"/></svg>,
    '11n': <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/><path d="M13 16l-4 4h4l-2 4"/></svg>,
    '13d': <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/><path d="M8 21h.01M12 21h.01M16 21h.01"/></svg>,
    '13n': <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/><path d="M8 21h.01M12 21h.01M16 21h.01"/></svg>,
    '50d': <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 15h16M4 9h16M4 12h16"/></svg>,
    '50n': <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 15h16M4 9h16M4 12h16"/></svg>,
  }
  return icons[icon] || <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/></svg>
}

// 🔥 FIX: Indian date format DD/MM/YYYY
const formatDate = () => {
  const now = new Date()
  return now.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

export default function WeatherWidget() {
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [locationName, setLocationName] = useState('')
  const [hasKey, setHasKey] = useState(false)

  const fetchWeather = useCallback(async (lat, lon) => {
    try {
      setLoading(true)
      setError(null)

      const url = `${API_BASE}/weather?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=metric`
      console.log('Fetching:', url.replace(OPENWEATHER_API_KEY, '***'))

      const res = await fetch(url)
      const data = await res.json()

      console.log('Weather response:', data)

      if (!res.ok || data.cod !== 200) {
        throw new Error(data.message || 'Failed to fetch weather')
      }

      setWeather(data)
      setLocationName(`${data.name}, ${data.sys.country}`)
    } catch (err) {
      console.error('Weather error:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Check if API key exists
    if (!OPENWEATHER_API_KEY || OPENWEATHER_API_KEY === 'undefined') {
      setHasKey(false)
      setError('VITE_OPENWEATHER_API_KEY not found in .env')
      setLoading(false)
      return  
    }

    setHasKey(true)

    if (!navigator.geolocation) {
      setError('Geolocation not supported')
      setLoading(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetchWeather(pos.coords.latitude, pos.coords.longitude)
      },
      (err) => {
        console.error('Geo error:', err)
        // Fallback: Delhi, India
        fetchWeather(28.6139, 77.2090)
        setLocationName('Delhi, IN')
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }, [fetchWeather])

  // 🔥 FIX: Indian time format with AM/PM
  const formatTime = (ts) => new Date(ts * 1000).toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit', hour12: true
  })

  // 🔥 NEW: Show demo weather when no API key
  if (!hasKey) {
    return (
      <div className="bg-[#0f1a0f]/80 border border-white/10 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <svg className="w-4 h-4 text-[#a3e635]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <div>
            <div className="text-sm font-semibold text-white">Demo Location</div>
            {/* 🔥 FIX: Use Indian date format */}
            <div className="text-[10px] text-white/40">{formatDate()}</div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="text-[#a3e635]">
              <WeatherIcon icon="01d" className="w-12 h-12" />
            </div>
            <div>
              <div className="text-4xl font-bold text-white">
                28<span className="text-lg text-white/40">°C</span>
              </div>
              <div className="text-sm text-white/60">Sunny</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-white/40">Feels like</div>
            <div className="text-lg font-semibold text-[#a3e635]">30°C</div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 mb-4">
          {[
            { icon: <svg className="w-4 h-4 mx-auto text-[#3b82f6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>, val: '65%', label: 'Humidity' },
            { icon: <svg className="w-4 h-4 mx-auto text-white/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/></svg>, val: '3.5 m/s', label: 'Wind' },
            { icon: <svg className="w-4 h-4 mx-auto text-white/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>, val: '10 km', label: 'Visibility' },
            { icon: <svg className="w-4 h-4 mx-auto text-white/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/></svg>, val: '1013 hPa', label: 'Pressure' },
          ].map((item, i) => (
            <div key={i} className="bg-white/5 rounded-xl p-2.5 text-center hover:bg-white/10 transition-colors">
              <div className="mb-0.5">{item.icon}</div>
              <div className="text-xs font-semibold text-white">{item.val}</div>
              <div className="text-[10px] text-white/40">{item.label}</div>
            </div>
          ))}
        </div>

        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-3 mb-3">
          <div className="flex items-center gap-2 text-yellow-400 text-xs">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            <span>Weather API key not configured</span>
          </div>
          <p className="text-white/30 text-xs mt-1">Add VITE_OPENWEATHER_API_KEY to your .env file for live weather data</p>
        </div>

        <div className="flex items-center justify-between px-2 py-2 border-t border-white/5">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-[#f59e0b]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2"/></svg>
            <div className="text-xs text-white/60">06:15 AM</div>
          </div>
          <div className="flex-1 mx-3 h-px bg-white/10"></div>
          <div className="flex items-center gap-2">
            <div className="text-xs text-white/60">06:45 PM</div>
            <svg className="w-4 h-4 text-[#f97316]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 18a5 5 0 0 0-10 0"/><line x1="12" y1="9" x2="12" y2="2"/><line x1="4.22" y1="10.22" x2="5.64" y2="11.64"/><line x1="1" y1="18" x2="3" y2="18"/><line x1="21" y1="18" x2="23" y2="18"/><line x1="18.36" y1="11.64" x2="19.78" y2="10.22"/></svg>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="bg-[#0f1a0f]/80 border border-white/10 rounded-2xl p-5 animate-pulse">
        <div className="h-4 bg-white/10 rounded w-32 mb-4"></div>
        <div className="h-12 bg-white/10 rounded w-24 mb-4"></div>
        <div className="grid grid-cols-4 gap-2">
          {[1,2,3,4].map(i => (
            <div key={i} className="h-16 bg-white/5 rounded-xl"></div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-[#0f1a0f]/80 border border-red-500/20 rounded-2xl p-5">
        <div className="flex items-center gap-2 text-red-400 text-sm mb-2">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          <span>Weather unavailable</span>
        </div>
        <p className="text-white/40 text-xs">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="mt-3 text-xs text-[#a3e635] hover:underline"
        >
          Retry →
        </button>
      </div>
    )
  }

  if (!weather) return null

  return (
    <div className="bg-[#0f1a0f]/80 border border-white/10 rounded-2xl p-5 bg-gradient-to-br from-[#a3e635]/5 to-transparent">
      {/* Location */}
      <div className="flex items-center gap-2 mb-4">
        <svg className="w-4 h-4 text-[#a3e635]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <div>
          <div className="text-sm font-semibold text-white">{locationName || `${weather.name}, ${weather.sys.country}`}</div>
          {/* 🔥 FIX: Use Indian date format */}
          <div className="text-[10px] text-white/40">{formatDate()}</div>
        </div>
      </div>

      {/* Main Temp */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="text-[#a3e635]">
            <WeatherIcon icon={weather.weather[0].icon} className="w-12 h-12" />
          </div>
          <div>
            <div className="text-4xl font-bold text-white">
              {Math.round(weather.main.temp)}°<span className="text-lg text-white/40">C</span>
            </div>
            <div className="text-sm text-white/60 capitalize">{weather.weather[0].description}</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-white/40">Feels like</div>
          <div className="text-lg font-semibold text-[#a3e635]">{Math.round(weather.main.feels_like)}°C</div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        {[
          { icon: <svg className="w-4 h-4 mx-auto text-[#3b82f6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>, val: `${weather.main.humidity}%`, label: 'Humidity' },
          { icon: <svg className="w-4 h-4 mx-auto text-white/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/></svg>, val: `${Math.round(weather.wind.speed)} m/s`, label: 'Wind' },
          { icon: <svg className="w-4 h-4 mx-auto text-white/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>, val: `${(weather.visibility / 1000).toFixed(1)} km`, label: 'Visibility' },
          { icon: <svg className="w-4 h-4 mx-auto text-white/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/></svg>, val: `${weather.main.pressure} hPa`, label: 'Pressure' },
        ].map((item, i) => (
          <div key={i} className="bg-white/5 rounded-xl p-2.5 text-center hover:bg-white/10 transition-colors">
            <div className="mb-0.5">{item.icon}</div>
            <div className="text-xs font-semibold text-white">{item.val}</div>
            <div className="text-[10px] text-white/40">{item.label}</div>
          </div>
        ))}
      </div>

      {/* Sunrise/Sunset */}
      <div className="flex items-center justify-between px-2 py-2 border-t border-white/5">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-[#f59e0b]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2"/></svg>
          <div className="text-xs text-white/60">{formatTime(weather.sys.sunrise)}</div>
        </div>
        <div className="flex-1 mx-3 h-px bg-white/10"></div>
        <div className="flex items-center gap-2">
          <div className="text-xs text-white/60">{formatTime(weather.sys.sunset)}</div>
          <svg className="w-4 h-4 text-[#f97316]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 18a5 5 0 0 0-10 0"/><line x1="12" y1="9" x2="12" y2="2"/><line x1="4.22" y1="10.22" x2="5.64" y2="11.64"/><line x1="1" y1="18" x2="3" y2="18"/><line x1="21" y1="18" x2="23" y2="18"/><line x1="18.36" y1="11.64" x2="19.78" y2="10.22"/></svg>
        </div>
      </div>
    </div>
  )
}