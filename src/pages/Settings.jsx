// src/pages/Settings.jsx
import { useState, useEffect } from 'react'
import DashboardLayout from '../components/DashboardLayout.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { supabase } from '../lib/supabaseClient.js'

// 🔥 Translation dictionary
const TRANSLATIONS = {
  English: {
    settings: 'Settings',
    manageAccount: 'Manage your account and preferences',
    profile: 'Profile',
    farmerAccount: 'Farmer Account',
    preferences: 'Preferences',
    language: 'Language',
    darkMode: 'Dark Mode',
    darkModeDesc: 'Toggle dark/light theme',
    security: 'Security',
    newPassword: 'New Password',
    confirmPassword: 'Confirm Password',
    passwordPlaceholder: 'Enter new password (min 6 chars)',
    confirmPlaceholder: 'Confirm new password',
    updatePassword: 'Update Password',
    updating: 'Updating...',
    passwordSuccess: 'Password updated successfully',
    passwordError: 'Please enter a new password',
    passwordShort: 'Password must be at least 6 characters',
    passwordMatch: 'Passwords do not match',
    accountActions: 'Account Actions',
    signOut: 'Sign Out',
    deleteAccount: 'Delete Account',
    deleteTitle: 'Delete Account?',
    deleteWarning: 'This action cannot be undone. All your data will be permanently deleted.',
    cancel: 'Cancel',
    delete: 'Delete',
    deleteContact: 'Please contact support to delete your account',
    languageUpdated: 'Language updated',
    notLoggedIn: 'Not logged in',
  },
  Hindi: {
    settings: 'सेटिंग्स',
    manageAccount: 'अपना खाता और प्राथमिकताएं प्रबंधित करें',
    profile: 'प्रोफ़ाइल',
    farmerAccount: 'किसान खाता',
    preferences: 'प्राथमिकताएं',
    language: 'भाषा',
    darkMode: 'डार्क मोड',
    darkModeDesc: 'डार्क/लाइट थीम टॉगल करें',
    security: 'सुरक्षा',
    newPassword: 'नया पासवर्ड',
    confirmPassword: 'पासवर्ड की पुष्टि',
    passwordPlaceholder: 'नया पासवर्ड दर्ज करें (कम से कम 6 अक्षर)',
    confirmPlaceholder: 'नए पासवर्ड की पुष्टि करें',
    updatePassword: 'पासवर्ड अपडेट करें',
    updating: 'अपडेट हो रहा है...',
    passwordSuccess: 'पासवर्ड सफलतापूर्वक अपडेट किया गया',
    passwordError: 'कृपया एक नया पासवर्ड दर्ज करें',
    passwordShort: 'पासवर्ड कम से कम 6 अक्षर का होना चाहिए',
    passwordMatch: 'पासवर्ड मेल नहीं खाते',
    accountActions: 'खाता क्रियाएं',
    signOut: 'साइन आउट',
    deleteAccount: 'खाता हटाएं',
    deleteTitle: 'खाता हटाएं?',
    deleteWarning: 'इस क्रिया को पूर्ववत नहीं किया जा सकता। आपका सारा डेटा स्थायी रूप से हटा दिया जाएगा।',
    cancel: 'रद्द करें',
    delete: 'हटाएं',
    deleteContact: 'अपना खाता हटाने के लिए कृपया सहायता से संपर्क करें',
    languageUpdated: 'भाषा अपडेट की गई',
    notLoggedIn: 'लॉग इन नहीं',
  },
  Marathi: {
    settings: 'सेटिंग्ज',
    manageAccount: 'तुमचे खाते आणि प्राधान्ये व्यवस्थापित करा',
    profile: 'प्रोफाइल',
    farmerAccount: 'शेतकरी खाते',
    preferences: 'प्राधान्ये',
    language: 'भाषा',
    darkMode: 'डार्क मोड',
    darkModeDesc: 'डार्क/लाइट थीम टॉगल करा',
    security: 'सुरक्षा',
    newPassword: 'नवीन पासवर्ड',
    confirmPassword: 'पासवर्डची पुष्टी',
    passwordPlaceholder: 'नवीन पासवर्ड टाका (किमान 6 अक्षरे)',
    confirmPlaceholder: 'नवीन पासवर्डची पुष्टी करा',
    updatePassword: 'पासवर्ड अपडेट करा',
    updating: 'अपडेट होत आहे...',
    passwordSuccess: 'पासवर्ड यशस्वीरित्या अपडेट झाला',
    passwordError: 'कृपया नवीन पासवर्ड टाका',
    passwordShort: 'पासवर्ड किमान 6 अक्षरांचा असावा',
    passwordMatch: 'पासवर्ड जुळत नाहीत',
    accountActions: 'खाते क्रिया',
    signOut: 'साइन आउट',
    deleteAccount: 'खाते हटवा',
    deleteTitle: 'खाते हटवा?',
    deleteWarning: 'ही क्रिया पूर्ववत करता येणार नाही. तुमचा सर्व डेटा कायमस्वरूपी हटवला जाईल.',
    cancel: 'रद्द करा',
    delete: 'हटवा',
    deleteContact: 'तुमचे खाते हटवण्यासाठी कृपया सपोर्टशी संपर्क साधा',
    languageUpdated: 'भाषा अपडेट झाली',
    notLoggedIn: 'लॉग इन नाही',
  }
}

export default function Settings() {
  const { user, signOut } = useAuth()
  const [darkMode, setDarkMode] = useState(true)
  const [language, setLanguage] = useState('English')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [msgType, setMsgType] = useState('')
  const [loading, setLoading] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  // 🔥 Load saved preferences from localStorage
  useEffect(() => {
    const savedLang = localStorage.getItem('croppilot_language')
    const savedDark = localStorage.getItem('croppilot_darkmode')
    if (savedLang) setLanguage(savedLang)
    if (savedDark !== null) setDarkMode(savedDark === 'true')
  }, [])

  // 🔥 Apply dark mode to document
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    localStorage.setItem('croppilot_darkmode', darkMode)
  }, [darkMode])

  const t = TRANSLATIONS[language] || TRANSLATIONS.English

  const handleLanguageChange = (e) => {
    const lang = e.target.value
    setLanguage(lang)
    localStorage.setItem('croppilot_language', lang)
    setMsg(t.languageUpdated + ' ✅')
    setMsgType('success')
    setTimeout(() => setMsg(''), 3000)
  }

  const toggleDarkMode = () => {
    setDarkMode(prev => !prev)
  }

  const updatePassword = async () => {
    setMsg('')
    setMsgType('')

    if (!password) {
      setMsg(t.passwordError)
      setMsgType('error')
      return
    }

    if (password.length < 6) {
      setMsg(t.passwordShort)
      setMsgType('error')
      return
    }

    if (password !== confirmPassword) {
      setMsg(t.passwordMatch)
      setMsgType('error')
      return
    }

    setLoading(true)
    const { error } = await supabase.auth.updateUser({ password })

    if (error) {
      setMsg(error.message)
      setMsgType('error')
    } else {
      setMsg(t.passwordSuccess + ' ✅')
      setMsgType('success')
      setPassword('')
      setConfirmPassword('')
    }
    setLoading(false)
    setTimeout(() => setMsg(''), 5000)
  }

  const handleLogout = async () => {
    await signOut()
  }

  const deleteAccount = async () => {
    setMsg(t.deleteContact)
    setMsgType('error')
    setShowDeleteConfirm(false)
    setTimeout(() => setMsg(''), 5000)
  }

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">⚙️ {t.settings}</h1>
        <p className="text-white/40 text-sm">{t.manageAccount}</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Profile Card */}
        <div className="bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-6 space-y-6">
          <div>
            <h2 className="font-semibold text-white text-lg mb-4">👤 {t.profile}</h2>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-[#a3e635]/20 flex items-center justify-center text-[#a3e635] text-2xl font-bold">
                {user?.email?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div>
                <p className="text-white font-medium">{user?.email || t.notLoggedIn}</p>
                <p className="text-sm text-white/40">{t.farmerAccount}</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/5">
            <h3 className="font-semibold text-white mb-4">🌐 {t.preferences}</h3>

            {/* Language Selector */}
            <div className="mb-4">
              <label className="block text-sm text-white/60 mb-2">{t.language}</label>
              <select 
                value={language} 
                onChange={handleLanguageChange}
                className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#a3e635]/50 cursor-pointer"
              >
                <option value="English">🇺🇸 English</option>
                <option value="Hindi">🇮🇳 Hindi</option>
                <option value="Marathi">🇮🇳 Marathi</option>
              </select>
            </div>

            {/* Dark Mode Toggle — NOW WORKING */}
            <div 
              onClick={toggleDarkMode}
              className="flex items-center justify-between py-3 px-4 bg-white/5 rounded-xl cursor-pointer hover:bg-white/[0.07] transition-colors select-none"
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">{darkMode ? '🌙' : '☀️'}</span>
                <div>
                  <p className="text-sm text-white font-medium">{t.darkMode}</p>
                  <p className="text-xs text-white/40">{t.darkModeDesc}</p>
                </div>
              </div>
              <div className={`w-12 h-6 rounded-full relative transition-colors duration-200 ${darkMode ? 'bg-[#a3e635]' : 'bg-white/20'}`}>
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all duration-200 ${darkMode ? 'right-1' : 'left-1'}`} />
              </div>
            </div>
          </div>
        </div>

        {/* Security Card */}
        <div className="bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-6 space-y-6">
          <div>
            <h2 className="font-semibold text-white text-lg mb-4">🔐 {t.security}</h2>

            <div className="space-y-3">
              <div>
                <label className="block text-sm text-white/60 mb-2">{t.newPassword}</label>
                <input
                  type="password"
                  placeholder={t.passwordPlaceholder}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#a3e635]/50"
                />
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-2">{t.confirmPassword}</label>
                <input
                  type="password"
                  placeholder={t.confirmPlaceholder}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#a3e635]/50"
                />
              </div>
              <button 
                onClick={updatePassword} 
                disabled={loading}
                className="w-full bg-[#a3e635] hover:bg-[#84cc16] disabled:opacity-50 text-[#0a0f0a] font-semibold py-3 rounded-xl transition-colors"
              >
                {loading ? `⏳ ${t.updating}` : `🔒 ${t.updatePassword}`}
              </button>
            </div>

            {/* Message */}
            {msg && (
              <div className={`mt-4 px-4 py-3 rounded-xl text-sm ${
                msgType === 'success' 
                  ? 'bg-green-500/10 border border-green-500/20 text-green-400' 
                  : 'bg-red-500/10 border border-red-500/20 text-red-400'
              }`}>
                {msg}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-white/5">
            <h3 className="font-semibold text-white mb-4">🚪 {t.accountActions}</h3>

            <button 
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 py-3 rounded-xl font-semibold transition-colors mb-3"
            >
              🚪 {t.signOut}
            </button>

            <button 
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-red-500/10 text-white/40 hover:text-red-400 border border-white/10 py-3 rounded-xl font-semibold transition-colors text-sm"
            >
              🗑️ {t.deleteAccount}
            </button>
          </div>
        </div>
      </div>

      {/* Delete Account Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0f1a0f] border border-red-500/20 rounded-2xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-red-400 mb-2">⚠️ {t.deleteTitle}</h2>
            <p className="text-white/60 mb-6">{t.deleteWarning}</p>
            <div className="flex gap-3">
              <button 
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/60 hover:text-white"
              >
                {t.cancel}
              </button>
              <button 
                onClick={deleteAccount}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2.5 rounded-xl font-semibold"
              >
                {t.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}