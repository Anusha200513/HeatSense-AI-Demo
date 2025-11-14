import { OPENWEATHER_BASE_URL } from '../config/constants.js'

const SUPPORTED_CITIES = ['Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad']
const memoryCache = {}

function cap(city) {
  if (!city) return ''
  const s = city.trim()
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase()
}

function cacheKey(city) {
  return `owm:${city.toLowerCase()},IN`
}

function getCached(key) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = localStorage.getItem(key)
      if (!raw) return null
      const obj = JSON.parse(raw)
      if (Date.now() - obj.ts < 600000) return obj.data
      localStorage.removeItem(key)
      return null
    }
    const obj = memoryCache[key]
    if (!obj) return null
    if (Date.now() - obj.ts < 600000) return obj.data
    delete memoryCache[key]
    return null
  } catch {
    return null
  }
}

function setCached(key, data) {
  try {
    const payload = { ts: Date.now(), data }
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(key, JSON.stringify(payload))
    } else {
      memoryCache[key] = payload
    }
  } catch {}
}

export function isSupportedCity(city) {
  return SUPPORTED_CITIES.includes(cap(city))
}

export async function fetchCurrentWeather(city) {
  const c = cap(city || 'Delhi')
  const key = import.meta.env.VITE_OPENWEATHER_API_KEY
  const k = cacheKey(c)
  const cached = getCached(k)
  if (cached) return { data: cached, error: null }
  if (!key) {
    const data = { temperature: 35, feels_like: 38, humidity: 55, wind_speed: 3.2 }
    setCached(k, data)
    return { data, error: null }
  }
  const url = `${OPENWEATHER_BASE_URL}/weather?q=${encodeURIComponent(c)},IN&units=metric&appid=${key}`
  try {
    const res = await fetch(url)
    const json = await res.json()
    if (!res.ok) {
      const message = json?.message || 'Failed to fetch weather'
      return { data: null, error: new Error(message) }
    }
    const data = {
      temperature: json?.main?.temp ?? null,
      feels_like: json?.main?.feels_like ?? null,
      humidity: json?.main?.humidity ?? null,
      wind_speed: json?.wind?.speed ?? null
    }
    setCached(k, data)
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}

export async function fetchWeatherByCity(city) {
  const key = import.meta.env.VITE_OPENWEATHER_API_KEY
  const url = `${OPENWEATHER_BASE_URL}/weather?q=${encodeURIComponent(city)},IN&units=metric&appid=${key}`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Failed to fetch weather')
  return res.json()
}