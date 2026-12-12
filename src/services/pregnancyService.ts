/**
 * Estimates the Expected Date of Delivery (EDD) and today's Age of Gestation (AOG)
 * from the most recent prenatal visit that has gestational weeks recorded.
 * A full-term pregnancy is counted as 40 weeks.
 */
export interface PregnancyEstimate {
  edd: string // YYYY-MM-DD
  currentWeeks: number
  currentDays: number
  trimester: '1st' | '2nd' | '3rd'
  daysUntilEdd: number
  pastDue: boolean
}

const DAY_MS = 24 * 60 * 60 * 1000

function toUtc(isoDate: string): number {
  return new Date(`${isoDate}T00:00:00Z`).getTime()
}

export function estimatePregnancy(
  visits: { visit_date: string, gestational_weeks?: number }[],
  today: string = new Date().toISOString().split('T')[0]
): PregnancyEstimate | null {
  const latest = visits
    .filter((v) => v.gestational_weeks && v.gestational_weeks > 0)
    .sort((a, b) => b.visit_date.localeCompare(a.visit_date))[0]
  if (!latest || !latest.gestational_weeks) return null

  const visitMs = toUtc(latest.visit_date)
  const daysPregnantAtVisit = latest.gestational_weeks * 7
  const eddMs = visitMs + (280 - daysPregnantAtVisit) * DAY_MS

  const daysSinceVisit = Math.max(0, Math.round((toUtc(today) - visitMs) / DAY_MS))
  const totalDays = daysPregnantAtVisit + daysSinceVisit
  const currentWeeks = Math.floor(totalDays / 7)

  return {
    edd: new Date(eddMs).toISOString().split('T')[0],
    currentWeeks,
    currentDays: totalDays % 7,
    trimester: currentWeeks < 14 ? '1st' : currentWeeks < 28 ? '2nd' : '3rd',
    daysUntilEdd: Math.round((eddMs - toUtc(today)) / DAY_MS),
    pastDue: toUtc(today) > eddMs
  }
}
