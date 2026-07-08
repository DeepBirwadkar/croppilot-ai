const API_KEY = import.meta.env.VITE_WEATHER_API_KEY

export async function getWeatherByCity(city) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
    city
  )}&units=metric&appid=${API_KEY}`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Weather fetch failed')
  const data = await res.json()
  return {
    temp: data.main?.temp,
    humidity: data.main?.humidity,
    wind: data.wind?.speed,
    description: data.weather?.[0]?.description,
    rainChance: data.rain ? 'High' : 'Low',
    city: data.name
  }
}

// Simple rule-based irrigation advice from weather (no API call needed)
export function getIrrigationAdvice(weather) {
  if (!weather) return ''
  if (weather.rainChance === 'High') {
    return 'Rain expected — skip watering today to avoid overwatering.'
  }
  if (weather.temp >= 38) {
    return `High temperature (${weather.temp}°C) — consider extra irrigation today.`
  }
  return 'Weather looks normal — follow regular watering schedule.'
}
