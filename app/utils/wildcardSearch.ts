// utils/wildcardSearch.ts

/**
 * Converts a wildcard string (* = any chars, ? = single char) into a case-insensitive RegExp.
 * Escapes all other regex special characters safely.
 */
function wildcardToRegex(pattern: string): RegExp {
  const escaped = pattern
    .replace(/[.+^${}()|[\]\\]/g, '\\$&') // escape regex characters except * and ?
    .replace(/\*/g, '.*')
    .replace(/\?/g, '.')

  return new RegExp(`^${escaped}$`, 'i')
}

/**
 * Extracts all searchable primitive values from an object (including nested objects/arrays)
 * without hardcoding field names.
 */
function extractValues(value: unknown, bucket: string[] = []): string[] {
  if (value === null || value === undefined) return bucket

  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    bucket.push(String(value))
    return bucket
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      extractValues(item, bucket)
    }
    return bucket
  }

  if (typeof value === 'object') {
    for (const val of Object.values(value)) {
      extractValues(val, bucket)
    }
  }

  return bucket
}

/**
 * Filters any array of records using multi-term AND matching and wildcard support (* and ?).
 * Example: "moyo *gumede" or "shumba" or "z?ba"
 */
export function filterByWildcard<T extends Record<string, unknown>>(
  items: T[],
  query: string
): T[] {
  const trimmed = query.trim()
  if (!trimmed) return items

  // Split by spaces so typing "shumba moyo" matches records containing BOTH terms across any fields
  const tokens = trimmed.split(/\s+/)

  const matchers = tokens.map((token) => {
    const hasWildcard = token.includes('*') || token.includes('?')
    if (hasWildcard) {
      const regex = wildcardToRegex(token)
      return (val: string) => regex.test(val.trim())
    }
    const lower = token.toLowerCase()
    return (val: string) => val.toLowerCase().includes(lower)
  })

  return items.filter((item) => {
    const searchableStrings = extractValues(item)
    // Every search token must match at least one value anywhere on the item
    return matchers.every((matchesToken) =>
      searchableStrings.some((fieldVal) => matchesToken(fieldVal))
    )
  })
}