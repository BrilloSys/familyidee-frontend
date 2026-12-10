export type BirthDateDisplay = 'full' | 'month-year' | 'year'

export interface BirthDateDraft {
  birthDate: string
  birthYear: string
  birthDateDisplay: BirthDateDisplay
}

export interface VisibleBirthDate {
  birthDate?: string | null
  birthYear?: number | null
  birthMonth?: number | null
  birthDateDisplay?: BirthDateDisplay | null
}

export function emptyBirthDate(): BirthDateDraft {
  return { birthDate: '', birthYear: '', birthDateDisplay: 'full' }
}

export function birthDatePayload({ birthDate, birthYear, birthDateDisplay }: BirthDateDraft) {
  return {
    birthDate: birthDate || null,
    birthYear: !birthDate && birthYear ? Number(birthYear) : null,
    birthDateDisplay: birthDate ? birthDateDisplay : null,
  }
}

const fullDateFormat = new Intl.DateTimeFormat('en-ZA', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
})
const monthYearFormat = new Intl.DateTimeFormat('en-ZA', {
  month: 'long', year: 'numeric', timeZone: 'UTC',
})

export function formatBirthDate(person?: VisibleBirthDate | null) {
  const fullDate = person?.birthDate ? new Date(person.birthDate.slice(0, 10) + 'T00:00:00Z') : null
  const year = person?.birthYear ?? (fullDate && !Number.isNaN(fullDate.getTime()) ? fullDate.getUTCFullYear() : null)

  if (year == null) return null

  if (person?.birthDateDisplay === 'month-year') {
    const month = person.birthMonth ?? (fullDate ? fullDate.getUTCMonth() + 1 : 0)
    if (month >= 1 && month <= 12) {
      const date = new Date(0)
      date.setUTCFullYear(year, month - 1, 1)
      return monthYearFormat.format(date)
    }
  }

  if ((!person?.birthDateDisplay || person.birthDateDisplay === 'full') && fullDate && !Number.isNaN(fullDate.getTime())) {
    return fullDateFormat.format(fullDate)
  }

  return String(year)
}
