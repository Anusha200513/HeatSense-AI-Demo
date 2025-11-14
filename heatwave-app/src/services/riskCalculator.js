function norm(str) {
  return String(str || '').trim().toLowerCase()
}

export function calculateRiskScore(userData, weatherData) {
  const feels = weatherData?.feels_like ?? weatherData?.main?.feels_like ?? 0
  const hum = weatherData?.humidity ?? weatherData?.main?.humidity ?? 0
  const age = Number(userData?.age ?? 0)
  const occ = norm(userData?.occupation)
  const conds = Array.isArray(userData?.conditions) ? userData.conditions.map(norm) : []

  let score = 0

  if (feels > 45) score += 40
  else if (feels >= 40) score += 30
  else if (feels >= 35) score += 20
  else if (feels >= 30) score += 10

  if (hum > 70) score += 10

  if (age < 5 || age > 60) score += 20
  else if ((age >= 5 && age <= 18) || (age >= 50 && age <= 60)) score += 10

  if (occ.includes('outdoor') || occ.includes('delivery') || occ.includes('construction')) score += 20
  else if (occ.includes('indoor') || occ.includes('office')) score += 5

  const chronicKeys = ['heart', 'diabetes', 'respiratory', 'bp', 'hypertension']
  const chronicCount = conds.reduce((acc, c) => acc + (chronicKeys.some(k => c.includes(k)) ? 1 : 0), 0)
  score += chronicCount * 15

  if (score < 0) score = 0
  if (score > 100) score = 100
  return score
}

export function getRiskLevel(score) {
  if (score <= 30) return 'Low'
  if (score <= 60) return 'Medium'
  if (score <= 80) return 'High'
  return 'Critical'
}

export function getRiskColor(level) {
  const l = norm(level)
  if (l === 'low') return '#10B981'
  if (l === 'medium') return '#F59E0B'
  if (l === 'high') return '#F97316'
  return '#EF4444'
}

export function calculateRisk(userData, weatherData) {
  const score = calculateRiskScore(userData, weatherData)
  const level = getRiskLevel(score)
  const color = getRiskColor(level)
  return { score, level, color }
}