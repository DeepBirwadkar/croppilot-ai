import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'

export default function CropPilotLanding() {
  const [scrolled, setScrolled] = useState(false)
  const [isVisible, setIsVisible] = useState({})
  const particlesRef = useRef(null)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const container = particlesRef.current
    if (!container) return
    const createParticle = () => {
      const p = document.createElement('div')
      p.className = 'absolute rounded-full bg-[#a3e635]'
      const size = Math.random() * 3 + 1
      const left = Math.random() * 100
      const duration = Math.random() * 20 + 15
      p.style.cssText = `width: ${size}px; height: ${size}px; left: ${left}%; top: -10px; opacity: ${Math.random() * 0.5 + 0.2}; animation: floatParticle ${duration}s linear infinite;`
      container.appendChild(p)
    }
    for (let i = 0; i < 20; i++) setTimeout(() => createParticle(), i * 200)
    return () => { while(container.firstChild) container.removeChild(container.firstChild) }
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible((prev) => ({ ...prev, [entry.target.id]: true }))
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    )
    document.querySelectorAll('[data-animate]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  const services = [
    {
      title: 'Smart Crop Monitoring',
      desc: 'Real-time data from soil sensors and weather stations to optimize every growth stage.',
      image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=600&h=400&fit=crop',
      icon: (
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
          <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
          <line x1="12" y1="19" x2="12" y2="22"/>
          <line x1="8" y1="22" x2="16" y2="22"/>
        </svg>
      )
    },
    {
      title: 'AI Disease Detection',
      desc: 'Computer vision identifies early signs of pests and disease before they spread.',
      image: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=600&h=400&fit=crop',
      icon: (
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
          <path d="M12 8v4"/>
          <path d="M12 16h.01"/>
        </svg>
      )
    },
    {
      title: 'Sustainable Irrigation',
      desc: 'Precision water management that conserves resources while maximizing yield.',
      image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&h=400&fit=crop',
      icon: (
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
          <path d="M12 22a8 8 0 0 0 8-8c0-3.5-2-6-5-7.5"/>
          <path d="M12 22a8 8 0 0 1-8-8c0-3.5 2-6 5-7.5"/>
          <circle cx="12" cy="12" r="3"/>
        </svg>
      )
    },
  ]

  const stats = [
    { num: '50K+', label: 'Farmers Helped', icon: '👨‍🌾' },
    { num: '98%', label: 'Accuracy Rate', icon: '🎯' },
    { num: '<3s', label: 'Analysis Time', icon: '⚡' },
    { num: '120+', label: 'Countries', icon: '🌍' },
  ]

  const testimonials = [
    {
      name: 'John Mitchell',
      role: 'Wheat Farmer, Kansas',
      text: 'CropPilot AI detected a fungal infection in my wheat field 3 weeks before I would have noticed. Saved my entire harvest.',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
      rating: 5
    },
    {
      name: 'Maria Garcia',
      role: 'Organic Vegetable Grower',
      text: 'The irrigation recommendations alone reduced my water usage by 30% while increasing yield. Incredible technology.',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
      rating: 5
    },
    {
      name: 'Raj Patel',
      role: 'Rice Farmer, India',
      text: 'I can now monitor my 50-acre farm from my phone. The AI insights are like having an agronomist available 24/7.',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
      rating: 5
    }
  ]

  const partners = ['FarmFeed', 'GreenThumb', 'AgriTech', 'SoilSense', 'CropMax', 'NatureNest']

  return (
    <div className="min-h-screen bg-[#0a0f0a] text-white font-sans overflow-x-hidden">
      <style>{`
        @keyframes floatParticle { 0% { transform: translateY(0) translateX(0); opacity: 0; } 10% { opacity: 0.5; } 90% { opacity: 0.5; } 100% { transform: translateY(100vh) translateX(50px); opacity: 0; } }
        @keyframes float { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-15px); } }
        @keyframes pulse-glow { 0%,100% { box-shadow: 0 0 20px rgba(163,230,53,0.3); } 50% { box-shadow: 0 0 40px rgba(163,230,53,0.6); } }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
        html { scroll-behavior: smooth; }
        .glass { background: rgba(255,255,255,0.05); backdrop-filter: blur(16px); border: 1px solid rgba(255,255,255,0.08); }
        .glass-hover:hover { background: rgba(163,230,53,0.08); border-color: rgba(163,230,53,0.25); }
        .animate-fadeInUp { animation: fadeInUp 0.8s ease-out forwards; }
        .animate-scaleIn { animation: scaleIn 0.6s ease-out forwards; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(163,230,53,0.2); border-radius: 3px; }
      `}</style>

      {/* Background Particles */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 30% 20%, rgba(163,230,53,0.05) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(132,204,22,0.03) 0%, transparent 50%)' }} />
        <div ref={particlesRef} className="absolute inset-0" />
      </div>

      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-[#0a0f0a]/90 backdrop-blur-xl border-b border-white/5' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group cursor-pointer">
            <svg className="w-8 h-8 text-[#a3e635] group-hover:drop-shadow-[0_0_8px_rgba(163,230,53,0.6)] transition-all" viewBox="0 0 32 32" fill="none">
              <path d="M16 2C16 2 8 8 8 16C8 22 12 28 16 30C20 28 24 22 24 16C24 8 16 2 16 2Z" fill="currentColor" opacity="0.2"/>
              <path d="M16 6C16 6 12 10 12 16C12 20 14 24 16 26C18 24 20 20 20 16C20 10 16 6 16 6Z" fill="currentColor"/>
              <circle cx="16" cy="16" r="3" fill="#0a0f0a"/>
            </svg>
            <span className="font-bold text-xl tracking-tight">CROP<span className="text-[#a3e635]">PILOT</span> AI</span>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm text-white/60">
            {['Home', 'About', 'Services', 'Farmers', 'Contact'].map((item) => (
              <a key={item} href={`#${item.toLowerCase().replace(' ', '')}`} className="relative hover:text-[#a3e635] transition-colors duration-300 group">
                {item}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#a3e635] group-hover:w-full transition-all duration-300" />
              </a>
            ))}
          </div>
          <Link to="/signup" className="bg-[#a3e635] hover:bg-[#84cc16] text-[#0a0f0a] px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 hover:scale-105 active:scale-95 hover:shadow-[0_0_20px_rgba(163,230,53,0.4)]">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section - Full width farm image with overlay */}
      <section id="home" className="relative min-h-screen flex items-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=1920&h=1080&fit=crop" 
            alt="Farm Field" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0f0a] via-[#0a0f0a]/80 to-[#0a0f0a]/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f0a] via-transparent to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 w-full pt-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8" data-animate id="hero-content">
              <div className={`inline-flex items-center gap-2 bg-[#a3e635]/10 border border-[#a3e635]/20 rounded-full px-4 py-1.5 text-[#a3e635] text-sm font-medium ${isVisible['hero-content'] ? 'animate-fadeInUp' : 'opacity-0'}`}>
                <span className="w-2 h-2 rounded-full bg-[#a3e635] animate-pulse" />
                AI-Powered Farming Revolution
              </div>
              <h1 className={`text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight ${isVisible['hero-content'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: '0.1s' }}>
                Where the Land<br />
                Meets{' '}
                <span className="text-[#a3e635] relative inline-block">
                  Innovation
                  <svg className="absolute -bottom-2 left-0 w-full" height="8" viewBox="0 0 200 8" fill="none">
                    <path d="M0 4C50 0 150 0 200 4" stroke="#a3e635" strokeWidth="3" strokeLinecap="round" opacity="0.6"/>
                  </svg>
                </span>
              </h1>
              <p className={`text-white/60 text-lg leading-relaxed max-w-lg ${isVisible['hero-content'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: '0.2s' }}>
                AI-powered crop monitoring, disease detection, and sustainable farming solutions for the modern farmer. Grow smarter, not harder.
              </p>
              <div className={`flex items-center gap-4 pt-4 ${isVisible['hero-content'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: '0.3s' }}>
                <Link to="/signup" className="bg-[#a3e635] hover:bg-[#84cc16] text-[#0a0f0a] px-8 py-4 rounded-full font-semibold transition-all duration-300 hover:scale-105 active:scale-95 flex items-center gap-2 shadow-[0_0_20px_rgba(163,230,53,0.3)]" style={{ animation: 'pulse-glow 2s ease-in-out infinite' }}>
                  Start Farming Now <span>&rarr;</span>
                </Link>
                <button className="border border-white/30 hover:border-[#a3e635]/50 text-white px-8 py-4 rounded-full font-semibold transition-all duration-300 hover:bg-white/5 flex items-center gap-2 group">
                  <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                  Watch Demo
                </button>
              </div>
              <div className={`flex items-center gap-6 pt-4 text-sm text-white/50 ${isVisible['hero-content'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: '0.4s' }}>
                <div className="flex -space-x-3">
                  {['https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
                    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
                    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face'
                  ].map((src, i) => (
                    <img key={i} src={src} alt="Farmer" className="w-10 h-10 rounded-full border-2 border-[#0a0f0a] object-cover" />
                  ))}
                </div>
                <span>Trusted by <span className="text-[#a3e635] font-semibold">50,000+</span> farmers worldwide</span>
              </div>
            </div>

            {/* Right - Floating Stats Cards */}
            <div className="hidden lg:block relative h-[500px]" data-animate id="hero-stats">
              <div className={`absolute top-0 right-0 glass rounded-2xl p-5 animate-[float_4s_ease-in-out_infinite] ${isVisible['hero-stats'] ? 'animate-scaleIn' : 'opacity-0'}`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#a3e635]/20 flex items-center justify-center">
                    <svg className="w-5 h-5 text-[#a3e635]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                  </div>
                  <div>
                    <div className="text-[#a3e635] text-xl font-bold">98%</div>
                    <div className="text-white/40 text-xs">Detection Accuracy</div>
                  </div>
                </div>
              </div>

              <div className={`absolute bottom-20 left-10 glass rounded-2xl p-5 animate-[float_5s_ease-in-out_infinite] ${isVisible['hero-stats'] ? 'animate-scaleIn' : 'opacity-0'}`} style={{ animationDelay: '0.5s' }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#a3e635]/20 flex items-center justify-center">
                    <svg className="w-5 h-5 text-[#a3e635]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                  </div>
                  <div>
                    <div className="text-[#a3e635] text-xl font-bold">50K+</div>
                    <div className="text-white/40 text-xs">Active Farmers</div>
                  </div>
                </div>
              </div>

              <div className={`absolute bottom-0 right-10 glass rounded-2xl p-5 animate-[float_3s_ease-in-out_infinite] ${isVisible['hero-stats'] ? 'animate-scaleIn' : 'opacity-0'}`} style={{ animationDelay: '1s' }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#a3e635]/20 flex items-center justify-center">
                    <svg className="w-5 h-5 text-[#a3e635]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  </div>
                  <div>
                    <div className="text-[#a3e635] text-xl font-bold">&lt;3s</div>
                    <div className="text-white/40 text-xs">Analysis Time</div>
                  </div>
                </div>
              </div>

              {/* Farmer Image */}
              <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-80 rounded-3xl overflow-hidden border-2 border-[#a3e635]/20 shadow-2xl shadow-[#a3e635]/10 ${isVisible['hero-stats'] ? 'animate-scaleIn' : 'opacity-0'}`} style={{ animationDelay: '0.3s' }}>
                <img src="https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=400&h=500&fit=crop" alt="Happy Farmer" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f0a]/60 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="flex items-center gap-1">
                    <span className="text-[#a3e635]">★★★★★</span>
                    <span className="text-white/60 text-xs ml-1">4.9</span>
                  </div>
                  <div className="text-white text-sm font-medium">Trusted by Farmers</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/30 animate-bounce z-10">
          <span className="text-xs tracking-wider">Scroll to explore</span>
          <div className="w-6 h-10 rounded-full border-2 border-white/20 flex justify-center pt-2">
            <div className="w-1.5 h-1.5 rounded-full bg-[#a3e635] animate-bounce" />
          </div>
        </div>
      </section>

      {/* Partner Logos */}
      <section className="py-12 border-b border-white/5 relative z-10 bg-[#0a0f0a]">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-white/20 text-xs uppercase tracking-widest mb-6">Trusted by leading agricultural partners</p>
          <div className="flex items-center justify-center gap-8 md:gap-16 flex-wrap">
            {partners.map((name) => (
              <span key={name} className="text-sm font-semibold tracking-wider text-white/30 hover:text-white/60 transition-colors duration-300 cursor-default hover:scale-105">{name}</span>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24 relative z-10 scroll-mt-20 bg-[#0a0f0a]" data-animate>
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="relative group" data-animate id="about-image">
              <div className="absolute -inset-4 bg-gradient-to-r from-[#a3e635]/20 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl" />
              <div className="relative rounded-3xl overflow-hidden bg-[#0f1a0f] border border-white/10 h-[500px]">
                <img 
                  src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&h=600&fit=crop" 
                  alt="Green Fields" 
                  className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f0a] via-[#0a0f0a]/50 to-transparent" />
                <div className="absolute bottom-8 left-8 right-8">
                  <div className="glass rounded-2xl p-6 backdrop-blur-xl">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-[#a3e635]/20 flex items-center justify-center">
                        <svg className="w-6 h-6 text-[#a3e635]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>
                      </div>
                      <div>
                        <div className="text-white font-semibold">Smart Monitoring</div>
                        <div className="text-white/40 text-sm">Real-time crop health tracking</div>
                      </div>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#a3e635] to-[#84cc16] rounded-full" style={{ width: '92%' }} />
                    </div>
                    <div className="flex justify-between mt-2 text-xs text-white/40">
                      <span>Field Health</span>
                      <span className="text-[#a3e635]">92% Optimal</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-6 -right-6 bg-[#a3e635] text-[#0a0f0a] rounded-2xl p-6 shadow-2xl shadow-[#a3e635]/20 hover:scale-105 transition-transform duration-300">
                <div className="text-3xl font-bold mb-1">15+</div>
                <div className="text-sm font-medium">Years of innovation</div>
              </div>
            </div>

            <div className="space-y-6" data-animate id="about-content">
              <div className={`inline-flex items-center gap-2 text-[#a3e635] text-sm font-medium ${isVisible['about-content'] ? 'animate-fadeInUp' : 'opacity-0'}`}>
                <span className="w-8 h-px bg-[#a3e635]" />About CropPilot AI
              </div>
              <h2 className={`text-4xl md:text-5xl font-bold leading-tight ${isVisible['about-content'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: '0.1s' }}>
                Where technology meets<br />the roots of nature
              </h2>
              <p className={`text-white/50 leading-relaxed text-lg ${isVisible['about-content'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: '0.2s' }}>
                We bridge the gap between traditional farming wisdom and cutting-edge agricultural technology. Our AI-powered platform helps farmers make data-driven decisions for healthier crops and higher yields.
              </p>
              <div className={`grid grid-cols-2 gap-4 pt-4 ${isVisible['about-content'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: '0.3s' }}>
                {[
                  { num: '50K+', label: 'Active Farmers' },
                  { num: '120', label: 'Countries Reached' },
                  { num: '2M+', label: 'Data Points' },
                  { num: '99.9%', label: 'Uptime' },
                ].map((s) => (
                  <div key={s.label} className="glass rounded-2xl p-5 glass-hover transition-all duration-300 cursor-default hover:-translate-y-1 group">
                    <div className="text-3xl font-bold text-[#a3e635] mb-1 group-hover:scale-110 transition-transform inline-block">{s.num}</div>
                    <div className="text-sm text-white/40">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-24 bg-[#0d120d] relative z-10 scroll-mt-20" data-animate>
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16 space-y-4" data-animate id="services-header">
            <div className={`inline-flex items-center gap-2 text-[#a3e635] text-sm font-medium ${isVisible['services-header'] ? 'animate-fadeInUp' : 'opacity-0'}`}>
              <span className="w-8 h-px bg-[#a3e635]" />Our Services<span className="w-8 h-px bg-[#a3e635]" />
            </div>
            <h2 className={`text-4xl md:text-5xl font-bold ${isVisible['services-header'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: '0.1s' }}>
              Innovating the future<br />of agriculture
            </h2>
            <p className={`text-white/50 max-w-lg mx-auto ${isVisible['services-header'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: '0.2s' }}>
              From seed to harvest, we provide end-to-end solutions for modern farming
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8" data-animate id="services-cards">
            {services.map((service, i) => (
              <div key={i} className={`group relative rounded-3xl overflow-hidden glass border border-white/10 hover:border-[#a3e635]/30 transition-all duration-500 hover:-translate-y-3 hover:shadow-2xl hover:shadow-[#a3e635]/5 ${isVisible['services-cards'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: `${i * 0.15}s` }}>
                <div className="h-52 relative overflow-hidden">
                  <img src={service.image} alt={service.title} className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-70 group-hover:scale-110 transition-all duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f0a] via-[#0a0f0a]/60 to-transparent" />
                </div>
                <div className="p-6">
                  <div className="w-12 h-12 rounded-xl bg-[#a3e635]/10 flex items-center justify-center mb-4 text-[#a3e635] group-hover:bg-[#a3e635]/20 transition-colors">
                    {service.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-2 group-hover:text-[#a3e635] transition-colors duration-300">{service.title}</h3>
                  <p className="text-white/50 text-sm leading-relaxed">{service.desc}</p>
                  <div className="mt-4 flex items-center gap-2 text-[#a3e635] text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    Learn more <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 relative z-10 bg-[#0a0f0a]" data-animate>
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-6" data-animate id="stats-content">
              <h2 className={`text-4xl md:text-5xl font-bold leading-tight ${isVisible['stats-content'] ? 'animate-fadeInUp' : 'opacity-0'}`}>
                Trusted by farmers<br />worldwide
              </h2>
              <p className={`text-white/50 leading-relaxed text-lg ${isVisible['stats-content'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: '0.1s' }}>
                Our commitment to quality and sustainability has earned the trust of agricultural communities across the globe. Join the movement towards smarter farming.
              </p>
              <div className={`flex gap-4 pt-4 ${isVisible['stats-content'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: '0.2s' }}>
                <Link to="/signup" className="bg-[#a3e635] hover:bg-[#84cc16] text-[#0a0f0a] px-6 py-3 rounded-full font-semibold transition-all duration-300 hover:scale-105 shadow-[0_0_15px_rgba(163,230,53,0.3)]">Join Now</Link>
                <button className="border border-white/20 hover:border-white/40 text-white px-6 py-3 rounded-full font-semibold transition-all duration-300 hover:bg-white/5">Read Stories</button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6" data-animate id="stats-grid">
              {stats.map((stat, i) => (
                <div key={i} className={`text-center p-6 rounded-2xl glass glass-hover transition-all duration-300 hover:-translate-y-3 group cursor-default ${isVisible['stats-grid'] ? 'animate-scaleIn' : 'opacity-0'}`} style={{ animationDelay: `${i * 0.15}s` }}>
                  <div className="text-4xl md:text-5xl font-bold text-[#a3e635] mb-2 group-hover:scale-110 transition-transform duration-300">{stat.num}</div>
                  <div className="text-sm text-white/40">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Farmers Section */}
      <section id="farmers" className="py-24 bg-[#0d120d] relative z-10 scroll-mt-20" data-animate>
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="order-2 lg:order-1 space-y-6" data-animate id="farmers-content">
              <div className={`inline-flex items-center gap-2 text-[#a3e635] text-sm font-medium ${isVisible['farmers-content'] ? 'animate-fadeInUp' : 'opacity-0'}`}>
                <span className="w-8 h-px bg-[#a3e635]" />Our Farmers
              </div>
              <h2 className={`text-4xl md:text-5xl font-bold leading-tight ${isVisible['farmers-content'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: '0.1s' }}>
                Empowering local<br />farmers globally
              </h2>
              <p className={`text-white/50 leading-relaxed text-lg ${isVisible['farmers-content'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: '0.2s' }}>
                We partner with smallholder farms and agricultural cooperatives to bring smart technology to every field, ensuring better yields and sustainable practices.
              </p>
              <div className={`space-y-4 pt-4 ${isVisible['farmers-content'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: '0.3s' }}>
                {[
                  'AI-powered crop recommendations',
                  'Real-time weather and soil alerts',
                  'Sustainable farming training programs',
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 group">
                    <div className="w-10 h-10 rounded-full bg-[#a3e635]/20 flex items-center justify-center text-[#a3e635] group-hover:bg-[#a3e635]/30 transition-colors">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                    </div>
                    <span className="text-white/70 group-hover:text-white transition-colors">{item}</span>
                  </div>
                ))}
              </div>
              <div className={`flex gap-4 pt-4 ${isVisible['farmers-content'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: '0.4s' }}>
                <Link to="/signup" className="border border-[#a3e635] text-[#a3e635] hover:bg-[#a3e635] hover:text-[#0a0f0a] px-6 py-3 rounded-full font-semibold transition-all duration-300 hover:scale-105">Join as Farmer</Link>
              </div>
            </div>
            <div className="order-1 lg:order-2 grid grid-cols-2 gap-4" data-animate id="farmers-images">
              {[
                'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&h=500&fit=crop',
                'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=400&h=500&fit=crop',
                'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?w=400&h=500&fit=crop',
                'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=400&h=500&fit=crop',
              ].map((src, i) => (
                <div key={i} className={`rounded-3xl overflow-hidden h-64 border border-white/10 group hover:border-[#a3e635]/30 transition-all duration-500 hover:-translate-y-1 relative ${isVisible['farmers-images'] ? 'animate-scaleIn' : 'opacity-0'}`} style={{ animationDelay: `${i * 0.15}s` }}>
                  <img src={src} alt={`Farmer ${i + 1}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f0a]/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 relative z-10 bg-[#0a0f0a]" data-animate>
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16" data-animate id="testimonials-header">
            <div className={`inline-flex items-center gap-2 text-[#a3e635] text-sm font-medium mb-4 ${isVisible['testimonials-header'] ? 'animate-fadeInUp' : 'opacity-0'}`}>
              <span className="w-8 h-px bg-[#a3e635]" />Testimonials<span className="w-8 h-px bg-[#a3e635]" />
            </div>
            <h2 className={`text-4xl md:text-5xl font-bold mb-4 ${isVisible['testimonials-header'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: '0.1s' }}>
              What Farmers Say
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8" data-animate id="testimonial-cards">
            {testimonials.map((t, i) => (
              <div key={i} className={`p-8 rounded-3xl glass border border-white/10 hover:border-[#a3e635]/20 transition-all duration-500 hover:-translate-y-2 group ${isVisible['testimonial-cards'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: `${i * 0.15}s` }}>
                <div className="flex gap-1 mb-4">
                  {[...Array(t.rating)].map((_, j) => (
                    <svg key={j} className="w-5 h-5 text-[#a3e635]" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                  ))}
                </div>
                <p className="text-white/60 text-sm leading-relaxed mb-6 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <img src={t.avatar} alt={t.name} className="w-12 h-12 rounded-full object-cover border-2 border-[#a3e635]/30" />
                  <div>
                    <div className="text-white font-semibold text-sm">{t.name}</div>
                    <div className="text-white/40 text-xs">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="contact" className="py-24 relative z-10 scroll-mt-20 overflow-hidden" data-animate>
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0f0a] via-[#0f1a0f] to-[#0a0f0a]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#a3e635]/5 rounded-full blur-3xl" />
          <img src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&h=600&fit=crop" alt="Field" className="absolute inset-0 w-full h-full object-cover opacity-10" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center space-y-8" data-animate id="cta-content">
          <div className={`inline-flex items-center gap-2 bg-[#a3e635]/10 border border-[#a3e635]/20 rounded-full px-4 py-1.5 text-[#a3e635] text-sm font-medium ${isVisible['cta-content'] ? 'animate-fadeInUp' : 'opacity-0'}`}>
            <span className="w-2 h-2 rounded-full bg-[#a3e635] animate-pulse" />
            Start Your Smart Farming Journey
          </div>
          <h2 className={`text-4xl md:text-5xl lg:text-6xl font-bold ${isVisible['cta-content'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: '0.1s' }}>
            Ready to grow<br />with AI?
          </h2>
          <p className={`text-white/50 max-w-xl mx-auto text-lg ${isVisible['cta-content'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: '0.2s' }}>
            Join thousands of farmers already using CropPilot AI to increase yields, reduce costs, and farm sustainably.
          </p>
          <div className={`flex items-center justify-center gap-4 pt-4 ${isVisible['cta-content'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: '0.3s' }}>
            <Link to="/signup" className="bg-[#a3e635] hover:bg-[#84cc16] text-[#0a0f0a] px-8 py-4 rounded-full font-semibold transition-all duration-300 hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(163,230,53,0.3)] hover:shadow-[0_0_40px_rgba(163,230,53,0.5)]" style={{ animation: 'pulse-glow 2s ease-in-out infinite' }}>
              Get Started Today
            </Link>
            <Link to="/login" className="border border-white/20 hover:border-white/40 text-white px-8 py-4 rounded-full font-semibold transition-all duration-300 hover:bg-white/5">
              Sign In
            </Link>
          </div>
          <div className={`flex items-center justify-center gap-8 pt-8 text-sm text-white/30 ${isVisible['cta-content'] ? 'animate-fadeInUp' : 'opacity-0'}`} style={{ animationDelay: '0.4s' }}>
            <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-[#a3e635]" />No credit card required</span>
            <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-[#a3e635]" />Free 14-day trial</span>
            <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-[#a3e635]" />Cancel anytime</span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-16 relative z-10 bg-[#0a0f0a]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <svg className="w-6 h-6 text-[#a3e635]" viewBox="0 0 32 32" fill="none">
                  <path d="M16 2C16 2 8 8 8 16C8 22 12 28 16 30C20 28 24 22 24 16C24 8 16 2 16 2Z" fill="currentColor" opacity="0.2"/>
                  <path d="M16 6C16 6 12 10 12 16C12 20 14 24 16 26C18 24 20 20 20 16C20 10 16 6 16 6Z" fill="currentColor"/>
                </svg>
                <span className="font-bold text-lg">CROP<span className="text-[#a3e635]">PILOT</span> AI</span>
              </div>
              <p className="text-white/40 text-sm leading-relaxed">AI-powered farming solutions. Growing smarter, together.</p>
            </div>
            {[
              { title: 'Company', links: ['About', 'Careers', 'Press'] },
              { title: 'Resources', links: ['Blog', 'Documentation', 'Help Center'] },
              { title: 'Legal', links: ['Privacy', 'Terms', 'Cookies'] },
            ].map((section) => (
              <div key={section.title}>
                <h4 className="font-semibold mb-4 text-white/80">{section.title}</h4>
                <ul className="space-y-2 text-sm text-white/40">
                  {section.links.map((link) => (
                    <li key={link}><a href="#" className="hover:text-[#a3e635] transition-colors duration-300 hover:translate-x-1 inline-block">{link}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-white/5">
            <div className="text-sm text-white/30">&copy; 2026 CropPilot AI. All rights reserved.</div>
            <div className="flex items-center gap-3">
              {['X', 'in', 'IG'].map((s) => (
                <a key={s} href="#" className="w-10 h-10 rounded-full glass flex items-center justify-center text-sm text-white/40 hover:text-[#a3e635] hover:border-[#a3e635]/30 transition-all duration-300 hover:scale-110">{s}</a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}