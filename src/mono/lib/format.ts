const usd0 = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const usd2 = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** $50,000 */
export const dollars = (n: number) => usd0.format(Math.round(n))

/** $500.00 */
export const dollarsExact = (n: number) => usd2.format(n)

/** 0.0052 -> "0.52%", 0.01 -> "1%" */
export const percent = (fraction: number, digits = 2) =>
  // trailing zeros are dropped, so 0.01 reads "1%" and 0.0052 reads "0.52%"
  `${Number((fraction * 100).toFixed(digits))}%`

export const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n))

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

export const easeOut = (t: number) => 1 - (1 - t) ** 3
