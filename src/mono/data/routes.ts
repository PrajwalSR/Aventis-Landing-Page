/*
  Every figure on the page comes from here, so the sections can never disagree.

  Sources (all published by Aventis):
    USD -> INR  Aventis 0.41%, same day: the comparison table on aventispay.com. (The India
                calculator quotes 1% and 1 business day; the home page figures are used
                everywhere, so all three directions agree.)
                Wire $960 on $50,000 (1.92%): the comparison table on aventispay.com.
    USD -> MXN  $10,000: Aventis $52 (0.52%), about 15 minutes, wire $245 (2.45%):
                the comparison table on aventispay.com.
    Wire split  $45 wire fee, $50 correspondent deduction, $12 inward charge: the India
                calculator's estimates. The exchange-rate margin is the rest of the total.
*/

export type RouteId = 'us-in' | 'us-mx'

export type Route = {
  id: RouteId
  country: string
  currency: string
  /** example invoice used in the comparison */
  amount: number
  aventisRate: number
  wireRate: number
  aventisTime: string
  wireTime: string
}

export const routes: Route[] = [
  {
    id: 'us-in',
    country: 'India',
    currency: 'INR',
    amount: 50000,
    aventisRate: 0.0041,
    wireRate: 0.0192,
    aventisTime: 'Same day',
    wireTime: '1 to 5 business days',
  },
  {
    id: 'us-mx',
    country: 'Mexico',
    currency: 'MXN',
    amount: 10000,
    aventisRate: 0.0052,
    wireRate: 0.0245,
    aventisTime: 'About 15 minutes',
    wireTime: '1 to 5 business days',
  },
]

export const routeById = (id: RouteId) => routes.find((r) => r.id === id) ?? routes[0]

export const WIRE_FEE = 45
export const CORRESPONDENT_DEDUCTION = 50
export const INWARD_CHARGE = 12

export type WireCut = { where: string; label: string; amount: number }

/** What the example invoice costs each way. */
export function compare(route: Route) {
  const wireTotal = Math.round(route.amount * route.wireRate)
  const aventisTotal = Math.round(route.amount * route.aventisRate)
  const margin = wireTotal - WIRE_FEE - CORRESPONDENT_DEDUCTION - INWARD_CHARGE
  const cuts: WireCut[] = [
    { where: 'Your bank', label: 'Wire fee', amount: WIRE_FEE },
    { where: 'Your bank', label: 'Exchange-rate margin', amount: margin },
    { where: 'Correspondent bank', label: 'Deduction', amount: CORRESPONDENT_DEDUCTION },
    { where: "Supplier's bank", label: 'Inward charge', amount: INWARD_CHARGE },
  ]
  return { wireTotal, aventisTotal, kept: wireTotal - aventisTotal, cuts }
}

/** Yearly totals for the savings estimate. */
export function yearly(route: Route, monthly: number) {
  const wire = monthly * 12 * route.wireRate
  const aventis = monthly * 12 * route.aventisRate
  return { wire, aventis, kept: wire - aventis }
}

/** The one example bill that every diagram follows. Illustrative, not live data. */
export const bill = {
  number: 'INV-20418',
  supplier: 'Kaveri Precision Components',
  supplierShort: 'Kaveri Precision',
  amount: 50000,
  currency: 'USD',
  payout: 'INR',
  due: '12 Dec 2026',
  approvedBy: 'Controller',
  approvedAt: '10 Dec 2026, 09:12',
  // same-day settlement, as published; the time of day is illustrative
  arrivedAt: '10 Dec 2026, 15:40',
  fee: 205,
  reference: 'AVP-7F3A-20418',
}

/** Step 2 of the walkthrough. Route B is illustrative. */
export const candidateRoutes = [
  { name: 'Route A', cost: 205, arrives: 'Same day', score: 0.94, selected: true },
  { name: 'Route B', cost: 300, arrives: 'Same day', score: 0.81, selected: false },
  { name: 'Bank wire', cost: 960, arrives: '1 to 5 days', score: 0.42, selected: false },
]

export const journal = [
  { account: 'Accounts payable', debit: 50000, credit: 0 },
  { account: 'Bank fees', debit: 205, credit: 0 },
  { account: 'Cash', debit: 0, credit: 50205 },
]

/** The three ERPs named on aventispay.com. */
export const erps = ['Oracle NetSuite', 'SAP S/4HANA', 'Microsoft Dynamics 365']

/** Named in section 3.5 of the Aventis Terms. Saber Money covers India only. */
export const partners = [
  {
    name: 'Bridge',
    role: 'Licensed money transmitter',
    detail: 'Receives your dollars by ACH or wire and converts them to USDC.',
  },
  {
    name: 'Privy',
    role: 'A wallet only you control',
    detail: 'Your company keeps the keys. Aventis never holds your funds.',
  },
  {
    name: 'Saber Money',
    role: 'Licensed payout partner in India',
    detail: 'Converts USDC to rupees and pays your supplier’s bank account.',
  },
]

export const CONTACT = 'abhi@aventispay.com'
