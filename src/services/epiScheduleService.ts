/**
 * DOH Expanded Program on Immunization (EPI) routine schedule helper.
 * Suggests the next due date for the following dose of the same vaccine.
 *
 * ageDays = recommended age (in days) for each dose, in order.
 * minIntervalDays = minimum gap between doses.
 * Always double-check against the latest DOH EPI schedule.
 */
interface VaccineSchedule {
  ageDays: number[]
  minIntervalDays: number
}

const EPI_SCHEDULE: Record<string, VaccineSchedule> = {
  'BCG': { ageDays: [0], minIntervalDays: 0 },
  'Hepatitis B': { ageDays: [0], minIntervalDays: 0 },
  'Pentavalent (DPT-HepB-Hib)': { ageDays: [42, 70, 98], minIntervalDays: 28 }, // 6, 10, 14 weeks
  'OPV (Oral Polio)': { ageDays: [42, 70, 98], minIntervalDays: 28 }, // 6, 10, 14 weeks
  'PCV (Pneumococcal)': { ageDays: [42, 70, 98], minIntervalDays: 28 }, // 6, 10, 14 weeks
  'IPV (Inactivated Polio)': { ageDays: [98, 270], minIntervalDays: 28 }, // 14 weeks, 9 months
  'MMR (Measles-Mumps-Rubella)': { ageDays: [270, 365], minIntervalDays: 28 } // 9 months, 12 months
}

function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().split('T')[0]
}

/**
 * Returns the suggested due date (YYYY-MM-DD) for the NEXT dose,
 * or null if this was the last dose in the series.
 */
export function suggestNextDoseDate(
  vaccineName: string,
  doseNumber: number,
  dateAdministered: string,
  birthDate?: string
): string | null {
  const schedule = EPI_SCHEDULE[vaccineName]
  if (!schedule || !dateAdministered || !doseNumber) return null
  if (doseNumber >= schedule.ageDays.length) return null // series complete

  // Earliest allowed: minimum interval after this dose
  let due = addDays(dateAdministered, schedule.minIntervalDays)

  // But not earlier than the recommended age for the next dose
  if (birthDate) {
    const byAge = addDays(birthDate, schedule.ageDays[doseNumber])
    if (byAge > due) due = byAge
  }
  return due
}

/** Total number of doses in the routine series (e.g. Penta = 3). */
export function totalDoses(vaccineName: string): number {
  return EPI_SCHEDULE[vaccineName]?.ageDays.length ?? 0
}
