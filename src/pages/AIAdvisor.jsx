// src/pages/AIAdvisor.jsx
import { useState, useRef, useEffect } from 'react'
import DashboardLayout from '../components/DashboardLayout.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../context/AuthContext.jsx'

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'

export default function AIAdvisor() {
  const { user, loading: authLoading } = useAuth()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [chatHistory, setChatHistory] = useState([])  // 🔥 NEW: Store saved chats
  const [pageLoading, setPageLoading] = useState(true)  // 🔥 NEW
  const [showHistory, setShowHistory] = useState(false)  // 🔥 NEW: Toggle history view
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  // 🔥 NEW: Fetch chat history on load
  useEffect(() => {
    if (authLoading) return
    if (!user) { setPageLoading(false); return }
    fetchChatHistory()
  }, [user, authLoading])

  // 🔥 NEW: Fetch saved chats from Supabase
  const fetchChatHistory = async () => {
    setPageLoading(true)
    const { data, error } = await supabase
      .from('advisor_chats')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) {
      console.error('Fetch chat history error:', error)
    } else {
      setChatHistory(data || [])
    }
    setPageLoading(false)
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const sendMessage = async () => {
    if (!input.trim() || !user) return

    const userMessage = input.trim()
    setInput('')
    setError('')
    setLoading(true)

    const newMessages = [...messages, { role: 'user', content: userMessage }]
    setMessages(newMessages)

    try {
      const conversationHistory = newMessages.slice(-10).map(m => ({
        role: m.role,
        content: m.content
      }))

      const response = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [
            { 
              role: 'system', 
              content: 'You are CropPilot AI Advisor, an expert agricultural consultant. Help farmers with crop selection, soil management, pest control, market prices, and sustainable farming practices. Be practical, specific, and concise. Focus on Indian agricultural conditions. Provide actionable advice with examples when possible.' 
            },
            ...conversationHistory
          ],
          temperature: 0.7,
          max_tokens: 1000
        })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error?.message || `HTTP ${response.status}: Failed to get response`)
      }

      const data = await response.json()
      const aiResponse = data.choices[0].message.content

      setMessages(prev => [...prev, { role: 'assistant', content: aiResponse }])

      // Save to Supabase
      const { error: saveError } = await supabase.from('advisor_chats').insert({
        user_id: user.id,
        question: userMessage,
        answer: aiResponse
      })

      if (saveError) {
        console.error('Failed to save chat:', saveError)
      } else {
        await fetchChatHistory()  // 🔥 RELOAD history after saving
      }

    } catch (err) {
      console.error('AI Advisor error:', err)
      setError(err.message)
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: '⚠️ Sorry, I encountered an error. Please try again in a moment.' 
      }])
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const handleSuggestionClick = (question) => {
    setInput(question)
    inputRef.current?.focus()
  }

  // 🔥 NEW: Load a previous chat into the conversation
  const loadChat = (chat) => {
    setMessages([
      { role: 'user', content: chat.question },
      { role: 'assistant', content: chat.answer }
    ])
    setShowHistory(false)
  }

  // 🔥 NEW: Delete a chat from history
  const deleteChat = async (id) => {
    if (!window.confirm('Delete this chat?')) return
    const { error } = await supabase
      .from('advisor_chats')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (!error) await fetchChatHistory()
  }

  const isKeyMissing = !GROQ_API_KEY

  const suggestions = [
    { text: 'Best crops for monsoon?', icon: '🌧️' },
    { text: 'How to control aphids?', icon: '🐛' },
    { text: 'Soil pH for tomatoes?', icon: '🧪' },
    { text: 'Organic fertilizer tips', icon: '🌱' },
  ]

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
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">🧠 AI Advisor</h1>
          <p className="text-white/40 text-sm">Your personal farming consultant powered by AI</p>
        </div>
        {/* 🔥 NEW: History toggle button */}
        <button
          onClick={() => setShowHistory(!showHistory)}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
            showHistory 
              ? 'bg-[#a3e635]/20 border-[#a3e635] text-[#a3e635]' 
              : 'bg-white/5 border-white/10 text-white/60 hover:bg-[#a3e635]/10 hover:border-[#a3e635]/30 hover:text-[#a3e635]'
          }`}
        >
          📋 History ({chatHistory.length})
        </button>
      </div>

      {isKeyMissing && (
        <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 px-4 py-3 rounded-xl text-sm mb-4">
          <p className="font-medium">⚠️ Missing API Key</p>
          <p className="text-yellow-400/70 text-xs mt-1">
            Add <code className="bg-yellow-500/10 px-1 rounded">VITE_GROQ_API_KEY</code> to your <code className="bg-yellow-500/10 px-1 rounded">.env</code> file and restart the server.
          </p>
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm mb-4">
          <p>{error}</p>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
        {/* 🔥 NEW: Chat History Sidebar */}
        {showHistory && (
          <div className="md:col-span-1 bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-4 overflow-hidden flex flex-col">
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              📋 Chat History
              <button 
                onClick={() => setShowHistory(false)}
                className="md:hidden ml-auto text-white/40 hover:text-white"
              >
                ✕
              </button>
            </h3>
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {chatHistory.length === 0 ? (
                <p className="text-white/30 text-sm text-center py-8">No saved chats yet</p>
              ) : (
                chatHistory.map((chat) => (
                  <div 
                    key={chat.id} 
                    className="p-3 rounded-xl bg-white/5 border border-white/5 hover:border-[#a3e635]/30 hover:bg-[#a3e635]/5 transition-all cursor-pointer group"
                  >
                    <div onClick={() => loadChat(chat)}>
                      <p className="text-xs text-white/60 line-clamp-2 mb-1">{chat.question}</p>
                      <p className="text-xs text-white/30">{new Date(chat.created_at).toLocaleDateString()}</p>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteChat(chat.id) }}
                      className="mt-2 text-xs text-red-400/60 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Chat Area */}
        <div className={`${showHistory ? 'md:col-span-2' : 'md:col-span-3'} bg-[#0f1a0f]/60 border border-white/5 rounded-2xl p-6 flex flex-col`}>
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
            {messages.length === 0 && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🌾</div>
                <h3 className="text-lg font-semibold text-white mb-2">Welcome to CropPilot AI Advisor</h3>
                <p className="text-white/40 text-sm max-w-md mx-auto">
                  Ask me anything about farming — crop diseases, soil health, pest control, 
                  market prices, or sustainable practices.
                </p>
                <div className="flex flex-wrap gap-2 justify-center mt-6">
                  {suggestions.map((q) => (
                    <button
                      key={q.text}
                      onClick={() => handleSuggestionClick(q.text)}
                      className="bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 text-sm px-4 py-2 rounded-full transition-colors flex items-center gap-2"
                    >
                      <span>{q.icon}</span>
                      {q.text}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  msg.role === 'user' 
                    ? 'bg-[#a3e635] text-[#0a0f0a] rounded-br-md' 
                    : 'bg-[#0a0f0a] border border-white/10 text-white/90 rounded-bl-md'
                }`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs opacity-50">
                      {msg.role === 'user' ? 'You' : '🤖 CropPilot AI'}
                    </span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-[#0a0f0a] border border-white/10 rounded-2xl rounded-bl-md px-4 py-3">
                  <div className="flex items-center gap-2 text-white/40 text-sm">
                    <div className="w-2 h-2 bg-[#a3e635] rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-[#a3e635] rounded-full animate-bounce" style={{animationDelay:'0.1s'}}></div>
                    <div className="w-2 h-2 bg-[#a3e635] rounded-full animate-bounce" style={{animationDelay:'0.2s'}}></div>
                    <span className="ml-1">CropPilot AI is thinking...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t border-white/5 pt-4">
            <div className="flex gap-3">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask about farming, crops, pests..."
                disabled={loading || isKeyMissing}
                className="flex-1 bg-[#0a0f0a] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:border-[#a3e635] focus:outline-none transition-colors disabled:opacity-50"
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || loading || isKeyMissing}
                className="bg-[#a3e635] hover:bg-[#84cc16] disabled:opacity-50 disabled:hover:bg-[#a3e635] text-[#0a0f0a] font-semibold px-6 py-3 rounded-xl transition-all flex items-center gap-2"
              >
                {loading ? 'Sending...' : 'Send'}
              </button>
            </div>
            <p className="text-white/20 text-xs mt-2 text-center">
              Press Enter to send • CropPilot AI can make mistakes. Verify important information.
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}