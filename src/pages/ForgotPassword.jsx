// src/pages/ForgotPassword.jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    })

    if (error) {
      setError(error.message)
    } else {
      setMessage('Password reset link sent to your email!')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#0a0f0a] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="flex items-center justify-center gap-2 text-[#a3e635] font-bold text-3xl mb-2">
            <span>◆</span> CROPPILOT
          </Link>
        </div>

        <div className="bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-8">
          <h2 className="text-xl font-bold text-white mb-6 text-center">Reset Password</h2>

          {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm mb-4">{error}</div>}
          {message && <div className="bg-green-500/10 border border-green-500/20 text-green-400 px-4 py-3 rounded-xl text-sm mb-4">{message}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-white/60 mb-1">Email</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#a3e635]/50"
                placeholder="farmer@example.com" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-[#a3e635] hover:bg-[#84cc16] disabled:opacity-50 text-[#0a0f0a] font-semibold py-3 rounded-xl transition-colors">
              {loading ? '⏳ Sending...' : 'Send Reset Link'}
            </button>
          </form>

          <p className="text-center text-sm text-white/40 mt-6">
            Remember your password? <Link to="/login" className="text-[#a3e635] hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  )
}