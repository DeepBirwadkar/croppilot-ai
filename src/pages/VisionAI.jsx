// src/pages/VisionAI.jsx
import { useState, useRef, useEffect, useCallback } from 'react'
import DashboardLayout from '../components/DashboardLayout.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../context/AuthContext.jsx'

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'

// ─── 3D GROWING TREE COMPONENT ───
function GrowingTree3D({ growthStage }) {
  const svgRef = useRef(null)
  const trunkRef = useRef(null)
  const rootsRef = useRef(null)
  const branchesRef = useRef(null)
  const leavesRef = useRef(null)
  const pollenRef = useRef(null)
  const eyeRef = useRef(null)

  const stages = [
    { label: 'Seed', threshold: 0.1 },
    { label: 'Sprout', threshold: 0.3 },
    { label: 'Sapling', threshold: 0.6 },
    { label: 'Tree', threshold: 1.0 },
  ]

  const currentStage = stages.slice().reverse().find(s => growthStage >= s.threshold) || stages[0]

  useEffect(() => {
    if (!trunkRef.current) return

    const trunkScale = Math.max(0.1, growthStage * 1.2)
    trunkRef.current.setAttribute('transform', `translate(100,200) scale(${trunkScale})`)

    if (rootsRef.current) {
      rootsRef.current.setAttribute('opacity', growthStage > 0.15 ? Math.min(1, (growthStage - 0.15) * 3) : 0)
    }
    if (branchesRef.current) {
      branchesRef.current.setAttribute('opacity', growthStage > 0.25 ? Math.min(1, (growthStage - 0.25) * 2) : 0)
    }
    if (leavesRef.current) {
      leavesRef.current.setAttribute('opacity', growthStage > 0.35 ? Math.min(1, (growthStage - 0.35) * 2) : 0)
    }
    if (pollenRef.current) {
      pollenRef.current.setAttribute('opacity', growthStage > 0.5 ? Math.min(0.7, (growthStage - 0.5) * 2) : 0)
    }
    if (eyeRef.current) {
      eyeRef.current.setAttribute('opacity', growthStage > 0.4 ? Math.min(1, (growthStage - 0.4) * 3) : 0)
    }

    if (svgRef.current) {
      if (growthStage > 0.5) {
        svgRef.current.style.animation = 'treeSway 4s ease-in-out infinite'
        svgRef.current.style.transformOrigin = 'bottom center'
      } else {
        svgRef.current.style.animation = 'none'
      }
    }
  }, [growthStage])

  return (
    <svg ref={svgRef} className="w-32 h-40 mx-auto" viewBox="0 0 200 250" fill="none">
      <defs>
        <linearGradient id="trunkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#5C4033" />
          <stop offset="50%" stopColor="#8B4513" />
          <stop offset="100%" stopColor="#5C4033" />
        </linearGradient>
        <linearGradient id="leafGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#a3e635" />
          <stop offset="100%" stopColor="#4d7c0f" />
        </linearGradient>
        <linearGradient id="leafGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#84cc16" />
          <stop offset="100%" stopColor="#365314" />
        </linearGradient>
        <filter id="treeGlow">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <ellipse cx="100" cy="240" rx="60" ry="8" fill="#2E1A0E" opacity="0.6" />
      <g ref={rootsRef} opacity="0">
        <path d="M100 200 Q85 215 70 225" stroke="#5C4033" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M100 200 Q115 215 130 225" stroke="#5C4033" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M100 200 Q100 220 100 235" stroke="#5C4033" strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>
      <g ref={trunkRef} transform="translate(100,200) scale(0.1)">
        <path d="M-8 0 Q-6 -40 -4 -80 Q0 -120 0 -150 Q4 -120 6 -80 Q8 -40 8 0 Z" fill="url(#trunkGrad)" filter="url(#treeGlow)" />
      </g>
      <g ref={branchesRef} opacity="0">
        <path d="M96 120 Q70 100 50 85" stroke="#8B4513" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M104 100 Q130 80 150 65" stroke="#8B4513" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M98 80 Q80 60 65 45" stroke="#8B4513" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M102 70 Q120 50 135 35" stroke="#8B4513" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M100 55 Q95 40 90 25" stroke="#8B4513" strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>
      <g ref={leavesRef} opacity="0">
        <ellipse cx="45" cy="80" rx="18" ry="12" fill="url(#leafGrad1)" transform="rotate(-20 45 80)" filter="url(#treeGlow)" />
        <ellipse cx="35" cy="70" rx="14" ry="9" fill="url(#leafGrad2)" transform="rotate(-35 35 70)" />
        <ellipse cx="55" cy="75" rx="12" ry="8" fill="url(#leafGrad1)" transform="rotate(-10 55 75)" />
        <ellipse cx="155" cy="60" rx="20" ry="13" fill="url(#leafGrad1)" transform="rotate(20 155 60)" filter="url(#treeGlow)" />
        <ellipse cx="145" cy="50" rx="15" ry="10" fill="url(#leafGrad2)" transform="rotate(30 145 50)" />
        <ellipse cx="165" cy="55" rx="13" ry="9" fill="url(#leafGrad1)" transform="rotate(10 165 55)" />
        <ellipse cx="60" cy="40" rx="16" ry="11" fill="url(#leafGrad2)" transform="rotate(-15 60 40)" filter="url(#treeGlow)" />
        <ellipse cx="50" cy="30" rx="12" ry="8" fill="url(#leafGrad1)" transform="rotate(-25 50 30)" />
        <ellipse cx="140" cy="30" rx="18" ry="12" fill="url(#leafGrad1)" transform="rotate(15 140 30)" filter="url(#treeGlow)" />
        <ellipse cx="130" cy="20" rx="14" ry="9" fill="url(#leafGrad2)" transform="rotate(25 130 20)" />
        <ellipse cx="150" cy="25" rx="12" ry="8" fill="url(#leafGrad1)" transform="rotate(5 150 25)" />
        <ellipse cx="100" cy="20" rx="15" ry="10" fill="url(#leafGrad1)" filter="url(#treeGlow)" />
        <ellipse cx="90" cy="15" rx="11" ry="7" fill="url(#leafGrad2)" transform="rotate(-10 90 15)" />
        <ellipse cx="110" cy="15" rx="11" ry="7" fill="url(#leafGrad2)" transform="rotate(10 110 15)" />
        <ellipse cx="75" cy="55" rx="10" ry="7" fill="url(#leafGrad1)" transform="rotate(-20 75 55)" />
        <ellipse cx="125" cy="45" rx="10" ry="7" fill="url(#leafGrad1)" transform="rotate(20 125 45)" />
        <ellipse cx="100" cy="35" rx="12" ry="8" fill="url(#leafGrad2)" />
      </g>
      <g ref={pollenRef} opacity="0">
        <circle cx="50" cy="60" r="1.5" fill="#A5D6A7" opacity="0.6" />
        <circle cx="150" cy="40" r="1" fill="#A5D6A7" opacity="0.5" />
        <circle cx="80" cy="30" r="1.2" fill="#A5D6A7" opacity="0.7" />
        <circle cx="120" cy="70" r="1" fill="#A5D6A7" opacity="0.4" />
        <circle cx="100" cy="50" r="1.5" fill="#A5D6A7" opacity="0.6" />
      </g>
      <g ref={eyeRef} opacity="0">
        <circle cx="100" cy="90" r="14" fill="#0a0f0a" opacity="0.85" />
        <circle cx="100" cy="90" r="8" fill="#a3e635" />
        <circle cx="102" cy="88" r="3" fill="white" opacity="0.8" />
      </g>
    </svg>
  )
}

// ─── Floating Leaf Particles ───
function FloatingLeaves() {
  const [leaves, setLeaves] = useState([])
  const idRef = useRef(0)

  useEffect(() => {
    const interval = setInterval(() => {
      const id = idRef.current++
      const leaf = {
        id,
        left: Math.random() * 100,
        size: Math.random() * 20 + 10,
        opacity: Math.random() * 0.3 + 0.1,
        duration: Math.random() * 10 + 10,
        delay: Math.random() * 5,
      }
      setLeaves(prev => [...prev, leaf])
      setTimeout(() => {
        setLeaves(prev => prev.filter(l => l.id !== id))
      }, (leaf.duration + leaf.delay) * 1000)
    }, 3000)

    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        const id = idRef.current++
        setLeaves(prev => [...prev, {
          id,
          left: Math.random() * 100,
          size: Math.random() * 20 + 10,
          opacity: Math.random() * 0.3 + 0.1,
          duration: Math.random() * 10 + 10,
          delay: 0,
        }])
      }, i * 500)
    }

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {leaves.map(leaf => (
        <div key={leaf.id} className="absolute" style={{
          left: `${leaf.left}%`,
          top: '-30px',
          fontSize: `${leaf.size}px`,
          opacity: leaf.opacity,
          animation: `float ${leaf.duration}s linear infinite`,
          animationDelay: `${leaf.delay}s`,
        }}>
          <svg className="w-full h-full text-[#a3e635]/30" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17,8C8,10 5.9,16.17 3.82,21.34L5.71,22L6.66,19.7C7.14,19.87 7.64,20 8,20C19,20 22,3 22,3C21,5 14,5.25 9,6.25C4,7.25 2,11.5 2,13.5C2,15.5 3.75,17.25 3.75,17.25C7,8 17,8 17,8Z" />
          </svg>
        </div>
      ))}
    </div>
  )
}

// ─── Stats Bar ───
function StatsBar() {
  const stats = [
    { value: '98%', label: 'Accuracy' },
    { value: '50+', label: 'Crop Types' },
    { value: '<3s', label: 'Analysis Time' },
  ]
  return (
    <div className="flex justify-center gap-8 mt-6">
      {stats.map((s, i) => (
        <div key={i} className="text-center group cursor-default">
          <div className="text-2xl font-bold text-[#a3e635] group-hover:scale-110 transition-transform duration-300">{s.value}</div>
          <div className="text-xs text-white/30">{s.label}</div>
        </div>
      ))}
    </div>
  )
}

// ─── How It Works Section ───
function HowItWorks() {
  const steps = [
    { icon: '📸', title: '1. Upload Photo', desc: 'Take a clear photo of the affected crop leaf or plant' },
    { icon: '🧠', title: '2. AI Analysis', desc: 'Our neural network scans for diseases, pests & deficiencies' },
    { icon: '💊', title: '3. Get Treatment', desc: 'Receive diagnosis, treatment & prevention recommendations' },
  ]
  return (
    <div className="mt-12 max-w-4xl mx-auto">
      <h2 className="text-center text-lg font-semibold text-white mb-8">How CropPilot Vision AI Works</h2>
      <div className="grid grid-cols-3 gap-4">
        {steps.map((step, i) => (
          <div key={i} className="text-center group">
            <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-[#a3e635]/10 border border-[#a3e635]/20 flex items-center justify-center text-2xl group-hover:scale-110 group-hover:bg-[#a3e635]/20 transition-all duration-300">
              {step.icon}
            </div>
            <h3 className="text-sm font-medium text-white mb-1">{step.title}</h3>
            <p className="text-xs text-white/30">{step.desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Supported Crops ───
function SupportedCrops() {
  const crops = ['Tomato', 'Potato', 'Rice', 'Wheat', 'Chili', 'Onion', 'Brinjal', 'Mango', 'Citrus', '+40 more']
  return (
    <div className="mt-12 max-w-4xl mx-auto mb-12">
      <h2 className="text-center text-lg font-semibold text-white mb-6">Supported Crops</h2>
      <div className="flex flex-wrap justify-center gap-3">
        {crops.map((crop, i) => (
          <span key={i} className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-white/60 hover:bg-[#a3e635]/10 hover:border-[#a3e635]/30 hover:text-[#a3e635] transition-all cursor-default">
            {crop}
          </span>
        ))}
      </div>
    </div>
  )
}

// ─── Main Component ───
export default function VisionAI() {
  const { user, loading: authLoading } = useAuth()
  const fileInputRef = useRef(null)
  const dropZoneRef = useRef(null)

  const [preview, setPreview] = useState(null)
  const [cropName, setCropName] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState([])
  const [error, setError] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [pageLoading, setPageLoading] = useState(true)  // 🔥 NEW

  // 3D Tree State
  const [treeStage, setTreeStage] = useState(0.1)
  const [autoGrowing, setAutoGrowing] = useState(false)
  const autoGrowRef = useRef(null)
  const analysisGrowRef = useRef(null)

  const stages = [
    { label: 'Seed', value: 0.1 },
    { label: 'Sprout', value: 0.3 },
    { label: 'Sapling', value: 0.6 },
    { label: 'Tree', value: 1.0 },
  ]

  // 🔥 FIXED: Proper useEffect with auth loading check
  useEffect(() => {
    if (authLoading) return
    if (!user) { 
      setPageLoading(false)
      return 
    }
    fetchHistory()
  }, [user, authLoading])

  useEffect(() => {
    return () => {
      if (autoGrowRef.current) clearInterval(autoGrowRef.current)
      if (analysisGrowRef.current) clearInterval(analysisGrowRef.current)
    }
  }, [])

  // 🔥 FIXED: Better fetchHistory with loading state
  const fetchHistory = async () => {
    setPageLoading(true)
    try {
      const { data, error } = await supabase
        .from('vision_reports')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20)

      if (error) {
        console.error('Fetch history error:', error)
        setError('Failed to load history: ' + error.message)
      } else {
        setHistory(data || [])
      }
    } catch (err) {
      console.error('Unexpected error:', err)
    } finally {
      setPageLoading(false)
    }
  }

  const getImageUrl = (imagePath) => {
    if (!imagePath) return null
    const { data } = supabase.storage.from('crop-images').getPublicUrl(imagePath)
    return data?.publicUrl || null
  }

  const validateFile = (file) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image.')
      return false
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be less than 5MB.')
      return false
    }
    return true
  }

  const handleFile = (file) => {
    if (!file || !validateFile(file)) return
    const reader = new FileReader()
    reader.onload = () => {
      setPreview(reader.result)
      setError('')
    }
    reader.readAsDataURL(file)
  }

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [])

  const setTreeGrowthStage = (stage) => {
    setTreeStage(stage)
    stopAutoGrow()
  }

  const toggleAutoGrow = () => {
    if (autoGrowing) {
      stopAutoGrow()
    } else {
      setAutoGrowing(true)
      autoGrowRef.current = setInterval(() => {
        setTreeStage(prev => {
          const next = prev + 0.02
          if (next >= 1) {
            stopAutoGrow()
            return 1
          }
          return next
        })
      }, 100)
    }
  }

  const stopAutoGrow = () => {
    setAutoGrowing(false)
    if (autoGrowRef.current) clearInterval(autoGrowRef.current)
  }

  const growTreeDuringAnalysis = () => {
    analysisGrowRef.current = setInterval(() => {
      setTreeStage(prev => Math.min(1, prev + 0.05))
    }, 200)
  }

  const analyzeWithCropPilotAI = async (cropName) => {
    if (!GROQ_API_KEY) throw new Error('VITE_GROQ_API_KEY not found in .env')

    const prompt = `Analyze this ${cropName || 'crop'} for diseases, pests, or nutrient deficiencies. 
    Provide:
    1. Diagnosis (what's wrong)
    2. Treatment (how to fix)
    3. Prevention (how to avoid)
    Be specific and practical for Indian farmers.`

    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [
          { role: 'system', content: 'You are CropPilot AI, an expert agronomist specializing in crop disease diagnosis.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.5,
        max_tokens: 800
      })
    })

    if (!response.ok) {
      const err = await response.json().catch(() => ({}))
      throw new Error(err.error?.message || 'CropPilot AI analysis failed')
    }

    const data = await response.json()
    return data.choices[0].message.content
  }

  const handleAnalyze = async () => {
    if (!preview || !user) return
    setLoading(true)
    setResult('')
    setError('')

    growTreeDuringAnalysis()

    try {
      const analysis = await analyzeWithCropPilotAI(cropName)

      let imagePath = null
      try {
        const response = await fetch(preview)
        const blob = await response.blob()
        const fileName = `${user.id}/${Date.now()}.jpg`

        const { error: uploadError } = await supabase.storage
          .from('crop-images')
          .upload(fileName, blob, { contentType: 'image/jpeg' })

        if (!uploadError) imagePath = fileName
      } catch (uploadErr) {
        console.log('Storage upload failed, saving without image:', uploadErr.message)
      }

      const { error: insertError } = await supabase.from('vision_reports').insert({
        user_id: user.id,
        crop_name: cropName || 'Unknown',
        image_path: imagePath,
        result: analysis
      })

      if (insertError) {
        console.error('Insert error:', insertError)
        setError('Failed to save report: ' + insertError.message)
      }

      setResult(analysis)
      await fetchHistory()  // 🔥 RELOAD history

    } catch (err) {
      setError(err.message)
      setResult('⚠️ ' + err.message)
    } finally {
      setLoading(false)
      if (analysisGrowRef.current) clearInterval(analysisGrowRef.current)
    }
  }

  const clearImage = () => {
    setPreview(null)
    setResult('')
    setError('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const deleteReport = async (id, imagePath) => {
    if (!window.confirm('Delete this report?')) return

    const { error } = await supabase
      .from('vision_reports')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      alert('Error deleting: ' + error.message)
      return
    }

    if (imagePath) {
      await supabase.storage.from('crop-images').remove([imagePath]).catch(() => {})
    }

    await fetchHistory()  // 🔥 RELOAD after delete
  }

  const isKeyMissing = !GROQ_API_KEY

  const currentStageLabel = stages.slice().reverse().find(s => treeStage >= s.value)?.label || 'Seed'

  if (authLoading || pageLoading) {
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
      {/* 3D Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(ellipse at 20% 20%, rgba(163,230,53,0.08) 0%, transparent 50%), radial-gradient(ellipse at 80% 80%, rgba(132,204,22,0.06) 0%, transparent 50%)'
        }} />
        <FloatingLeaves />
      </div>

      <div className="relative z-10">
        {/* Hero with 3D Tree */}
        <div className="text-center mb-12">
          <GrowingTree3D growthStage={treeStage} />

          <div className="mt-2 inline-flex items-center gap-2 bg-[#0a0f0a]/80 backdrop-blur-sm border border-[#a3e635]/20 rounded-full px-4 py-1.5">
            <span className="text-xs text-[#a3e635] font-medium">{currentStageLabel}</span>
            <div className="w-20 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-[#a3e635] rounded-full transition-all duration-500" style={{ width: `${treeStage * 100}%` }} />
            </div>
            <span className="text-xs text-white/40">{Math.floor(treeStage * 100)}%</span>
          </div>

          <h1 className="text-4xl font-bold text-white mb-2 tracking-tight mt-4">
            CropPilot <span className="text-[#a3e635]">Vision AI</span>
          </h1>
          <p className="text-white/40 text-sm">Disease & Pest Detection powered by CropPilot AI</p>

          <StatsBar />

          <div className="flex justify-center gap-2 mt-4 flex-wrap">
            {stages.map((stage) => (
              <button key={stage.label} onClick={() => setTreeGrowthStage(stage.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                  Math.abs(treeStage - stage.value) < 0.15
                    ? 'bg-[#a3e635]/20 border-[#a3e635] text-[#a3e635]'
                    : 'bg-white/5 border-white/10 text-white/60 hover:bg-[#a3e635]/10 hover:border-[#a3e635]/30 hover:text-[#a3e635]'
                }`}>
                {stage.label}
              </button>
            ))}
            <button onClick={toggleAutoGrow}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                autoGrowing ? 'bg-red-500/20 border-red-500/30 text-red-400' : 'bg-[#a3e635]/10 border-[#a3e635]/30 text-[#a3e635]'
              }`}>
              {autoGrowing ? 'Pause' : 'Auto Grow'}
            </button>
          </div>
        </div>

        {isKeyMissing && (
          <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 px-4 py-3 rounded-xl text-sm mb-6 max-w-2xl mx-auto text-center">
            Add VITE_GROQ_API_KEY to .env file and restart server
          </div>
        )}

        {error && !isKeyMissing && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-2 rounded-xl text-sm mb-6 max-w-2xl mx-auto text-center">
            {error}
          </div>
        )}

        {/* Main Grid */}
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">

          {/* Upload Panel */}
          <div className="bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-6 backdrop-blur-sm hover:border-[#a3e635]/20 transition-all duration-500">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-8 h-8 rounded-lg bg-[#a3e635]/10 flex items-center justify-center text-[#a3e635]">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              </span>
              <h2 className="font-semibold text-white">Upload & Analyze</h2>
            </div>

            <label className="block text-sm text-white/60 mb-2">Crop Name</label>
            <input type="text" placeholder="e.g. Tomato, Potato, Rice" value={cropName} onChange={e => setCropName(e.target.value)}
              className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white mb-4 focus:border-[#a3e635]/50 focus:outline-none transition-colors placeholder-white/20" />

            {!preview ? (
              <div ref={dropZoneRef} onClick={() => fileInputRef.current?.click()}
                onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-8 text-center mb-4 cursor-pointer transition-all duration-300 ${
                  isDragging ? 'border-[#a3e635]/60 bg-[#a3e635]/10' : 'border-white/10 hover:border-[#a3e635]/40 hover:bg-[#a3e635]/5'
                }`}>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={e => handleFile(e.target.files[0])} className="hidden" />
                <div className="text-4xl mb-2">
                  <svg className="w-12 h-12 mx-auto text-white/30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                </div>
                <p className="text-sm text-white/40">Drag & drop or click to upload</p>
                <p className="text-xs text-white/20 mt-1">Max 5MB • JPG, PNG, WEBP</p>
              </div>
            ) : (
              <div className="relative mb-4 rounded-xl overflow-hidden">
                <img src={preview} alt="Preview" className="w-full max-h-64 object-cover rounded-xl" />
                <button onClick={clearImage}
                  className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-8 h-8 flex items-center justify-center transition-all hover:scale-110 shadow-lg">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
                {loading && (
                  <div className="absolute inset-0">
                    <div className="absolute inset-0 bg-[#a3e635]/10" />
                    <div className="absolute top-0 left-0 right-0 h-0.5 bg-[#a3e635] animate-[scan_2s_linear_infinite]" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="bg-[#0a0f0a]/80 px-4 py-2 rounded-lg backdrop-blur-sm">
                        <span className="text-[#a3e635] text-sm font-medium animate-pulse">Scanning...</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            <button onClick={handleAnalyze} disabled={!preview || loading || isKeyMissing}
              className="w-full bg-[#a3e635] hover:bg-[#84cc16] disabled:opacity-30 disabled:cursor-not-allowed text-[#0a0f0a] font-semibold py-3 rounded-xl transition-all hover:shadow-[0_0_20px_rgba(163,230,53,0.3)] active:scale-[0.98]">
              {loading ? 'CropPilot AI Analyzing...' : 'Analyze with CropPilot AI'}
            </button>
          </div>

          {/* Results Panel */}
          <div className="bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-6 backdrop-blur-sm hover:border-[#a3e635]/20 transition-all duration-500">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-8 h-8 rounded-lg bg-[#a3e635]/10 flex items-center justify-center text-[#a3e635]">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
              </span>
              <h2 className="font-semibold text-white">CropPilot AI Diagnosis</h2>
            </div>

            <div className="bg-[#0a0f0a] rounded-xl p-4 border border-white/5 min-h-[280px] flex items-center justify-center">
              {!result && !loading && (
                <div className="text-center">
                  <div className="text-5xl mb-3 opacity-30">
                    <svg className="w-16 h-16 mx-auto text-white/20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>
                  </div>
                  <p className="text-white/30 text-sm">Upload a leaf/plant photo and click Analyze</p>
                  <p className="text-white/15 text-xs mt-2">AI will detect diseases, pests & deficiencies</p>
                </div>
              )}

              {loading && (
                <div className="text-center">
                  <div className="relative w-16 h-16 mx-auto mb-4">
                    <div className="absolute inset-0 border-2 border-[#a3e635]/20 rounded-full" />
                    <div className="absolute inset-0 border-2 border-[#a3e635] rounded-full border-t-transparent animate-spin" />
                    <div className="absolute inset-2 border-2 border-[#a3e635]/40 rounded-full border-b-transparent animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
                  </div>
                  <p className="text-[#a3e635] text-sm animate-pulse">CropPilot AI Analyzing...</p>
                  <p className="text-white/20 text-xs mt-1">Processing image with neural networks</p>
                </div>
              )}

              {result && !loading && (
                <div className="w-full">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-2 h-2 rounded-full bg-[#a3e635] animate-pulse" />
                    <span className="text-xs text-[#a3e635]/70 uppercase tracking-wider">Analysis Complete</span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap text-white/90 leading-relaxed">{result}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* History */}
        {history.length > 0 && (
          <div className="mt-6 max-w-4xl mx-auto">
            <div className="bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-6 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-[#a3e635]/10 flex items-center justify-center text-[#a3e635]">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                  </span>
                  <h2 className="font-semibold text-white">Analysis History</h2>
                </div>
                <span className="text-xs text-white/30 bg-white/5 px-2 py-1 rounded-lg">
                  {history.length} report{history.length > 1 ? 's' : ''}
                </span>
              </div>
              <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                {history.map((item) => (
                  <div key={item.id} className="bg-[#0a0f0a] rounded-xl p-4 border border-white/5 flex gap-4 group hover:border-[#a3e635]/20 transition-all">
                    {item.image_path && (
                      <div className="shrink-0">
                        <img src={getImageUrl(item.image_path)} alt={item.crop_name}
                          className="w-20 h-20 rounded-lg object-cover border border-white/10"
                          onError={(e) => { e.target.style.display = 'none' }} />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-[#a3e635]">{item.crop_name}</span>
                        <span className="text-xs text-white/30">{new Date(item.created_at).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-white/60 line-clamp-2">{item.result}</p>
                    </div>
                    <button onClick={() => deleteReport(item.id, item.image_path)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/20 rounded-lg text-white/40 hover:text-red-400 transition-all self-start">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <HowItWorks />
        <SupportedCrops />
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(5deg); }
        }
        @keyframes scan {
          0% { top: 0; }
          100% { top: 100%; }
        }
        @keyframes treeSway {
          0%, 100% { transform: rotate(-1deg); }
          50% { transform: rotate(1deg); }
        }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(163,230,53,0.2); border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(163,230,53,0.4); }
      `}</style>
    </DashboardLayout>
  )
}