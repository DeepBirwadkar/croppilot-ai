// src/lib/groq.js
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'

export async function askKimiAI(question, context = '') {
  // Check if API key exists
  if (!GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY not found. Please check your .env file.')
  }

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'llama-3.1-8b-instant', // or 'mixtral-8x7b-32768'
      messages: [
        {
          role: 'system',
          content: `You are CropPilot Ai, an expert farming assistant. You provide practical, actionable advice for farmers. Be concise but thorough. Use bullet points for recommendations. ${context}`
        },
        { role: 'user', content: question }
      ],
      temperature: 0.7,
      max_tokens: 1000
    })
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    const errorMsg = errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`
    
    if (response.status === 401) {
      throw new Error('Invalid API key. Please check your GROQ_API_KEY in .env file.')
    }
    if (response.status === 429) {
      throw new Error('Rate limit exceeded. Please wait a moment and try again.')
    }
    throw new Error(errorMsg)
  }

  const data = await response.json()
  
  if (!data.choices?.[0]?.message?.content) {
    throw new Error('Invalid response from AI service')
  }

  return data.choices[0].message.content
}

export async function analyzeCropImage(imageBase64, cropName = '') {
  if (!GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY not found. Please check your .env file.')
  }

  const prompt = `Analyze this ${cropName || 'crop'} image. Identify any diseases, pests, or nutrient deficiencies. Provide specific treatment recommendations. Format: 1) Diagnosis 2) Treatment 3) Prevention.`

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
          content: 'You are an expert agronomist. Analyze crop images and provide disease/pest diagnosis with treatment recommendations.'
        },
        { role: 'user', content: prompt }
      ],
      temperature: 0.5,
      max_tokens: 800
    })
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.error?.message || 'Vision analysis failed')
  }

  const data = await response.json()
  return data.choices[0].message.content
}