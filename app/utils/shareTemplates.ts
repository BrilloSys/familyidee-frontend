////
export type ShareTemplateId =
  | 'whatsapp-warm'
  | 'birthday-hype'
  | 'memory-story'
  | 'profile-totem'

export interface ShareTemplate {
  id: ShareTemplateId
  label: string
  description: string
  build: (context: ShareContext) => { subject: string; body: string }
}

export interface ShareContext {
  personName?: string
  relationLabel?: string
  totemTitle?: string | null
  biography?: string | null
  eventLabel?: string
  dateLabel?: string
  daysUntil?: number
  memory?: {
    title: string
    year?: number | null
    location?: string | null
    story?: string | null
  } | null
  url?: string
}

export const SHARE_TEMPLATES: ShareTemplate[] = [
  {
    id: 'whatsapp-warm',
    label: 'Family Group (Warm)',
    description: 'Friendly WhatsApp message for the family chat',
    build: (ctx) => {
      const name = ctx.personName ?? 'Family'
      const details = [
        ctx.totemTitle ? `Totem: *${ctx.totemTitle}*` : null,
        ctx.eventLabel && ctx.dateLabel
          ? `${ctx.eventLabel}: *${ctx.dateLabel}*${
              typeof ctx.daysUntil === 'number' ? ` (in ${ctx.daysUntil}d)` : ''
            }`
          : null,
        ctx.memory?.title
          ? `Memory: *${ctx.memory.title}*${ctx.memory.year ? ` (${ctx.memory.year})` : ''}`
          : null,
      ]
        .filter(Boolean)
        .join('\n')

      const body = [
        `Hey family ✨ Thinking of *${name}* today!`,
        details || null,
        ctx.memory?.story ? `\n"${ctx.memory.story}"` : null,
        ctx.url ? `\n${ctx.url}` : null,
      ]
        .filter(Boolean)
        .join('\n')

      return {
        subject: `Family Tree: ${name}`,
        body,
      }
    },
  },
  {
    id: 'birthday-hype',
    label: 'Milestone Reminder',
    description: 'Heads-up for an upcoming birthday or anniversary',
    build: (ctx) => {
      const name = ctx.personName ?? 'Someone special'
      const event = ctx.eventLabel ?? 'Special day'
      const when =
        ctx.daysUntil === 0
          ? 'today!'
          : ctx.daysUntil === 1
            ? 'tomorrow!'
            : typeof ctx.daysUntil === 'number'
              ? `in ${ctx.daysUntil} days (${ctx.dateLabel ?? ''})`
              : ctx.dateLabel ?? 'soon'

      return {
        subject: `Upcoming ${event}: ${name}`,
        body: `🎉 *Heads up fam!*\n*${name}*'s ${event} is ${when}\nLet's make sure we send some love!`,
      }
    },
  },
  {
    id: 'memory-story',
    label: 'Memory Spotlight',
    description: 'Share a specific story, year, and place',
    build: (ctx) => {
      const m = ctx.memory
      const meta = [
        ctx.personName,
        m?.year ? String(m.year) : null,
        m?.location,
      ]
        .filter(Boolean)
        .join(' · ')

      return {
        subject: m?.title ? `Memory: ${m.title}` : 'Shared Family Memory',
        body: [
          `📖 *${m?.title ?? 'Family Memory'}*`,
          meta ? `_${meta}_` : null,
          m?.story ? `\n${m.story}` : null,
        ]
          .filter(Boolean)
          .join('\n'),
      }
    },
  },
  {
    id: 'profile-totem',
    label: 'Profile & Totem Card',
    description: 'Share lineage, totem, and bio summary',
    build: (ctx) => ({
      subject: `${ctx.personName ?? 'Family Member'} — Family Tree`,
      body: [
        `🌿 *${ctx.personName ?? 'Family Member'}*${
          ctx.relationLabel ? ` (${ctx.relationLabel})` : ''
        }`,
        ctx.totemTitle ? `Totem: *${ctx.totemTitle}*` : null,
        ctx.biography ? `\n${ctx.biography}` : null,
      ]
        .filter(Boolean)
        .join('\n'),
    }),
  },
]