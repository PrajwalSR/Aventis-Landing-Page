/*
  Where the corridor figures come from:
    USD -> INR  $50,000  Aventis $205 (0.41%), same day, vs wire $960 (1.92%): the
                comparison table on aventispay.com. The India calculator at
                calculator.aventispay.com quotes 1% and 1 business day instead; the home
                page's figures are used, as on the other two directions.
    USD -> MXN  $10,000  Aventis $52 (0.52%), about 15 minutes, vs wire $245 (2.45%):
                the comparison table on aventispay.com. The calculator does not cover Mexico.
  Everything derived from them on this page is an estimate and is labelled as one.
*/

export type Corridor = {
  id: 'us-in' | 'us-mx'
  toCountry: string
  toCurrency: string
  /** fee as a fraction of the amount sent */
  aventisRate: number
  wireRate: number
  aventisTime: string
  wireTime: string
}

export const corridors: Corridor[] = [
  {
    id: 'us-in',
    toCountry: 'India',
    toCurrency: 'INR',
    aventisRate: 0.0041,
    wireRate: 0.0192,
    aventisTime: 'Same day',
    wireTime: '1 to 5 business days',
  },
  {
    id: 'us-mx',
    toCountry: 'Mexico',
    toCurrency: 'MXN',
    aventisRate: 0.0052,
    wireRate: 0.0245,
    aventisTime: 'About 15 minutes',
    wireTime: '1 to 5 business days',
  },
]

export const corridorById = (id: Corridor['id']) =>
  corridors.find((c) => c.id === id) ?? corridors[0]

export type City = { name: string; lat: number; lon: number }

const cities = {
  newYork: { name: 'New York', lat: 40.71, lon: -74.01 },
  sanFrancisco: { name: 'San Francisco', lat: 37.77, lon: -122.42 },
  chicago: { name: 'Chicago', lat: 41.88, lon: -87.63 },
  mumbai: { name: 'Mumbai', lat: 19.08, lon: 72.88 },
  bengaluru: { name: 'Bengaluru', lat: 12.97, lon: 77.59 },
  mexicoCity: { name: 'Mexico City', lat: 19.43, lon: -99.13 },
  monterrey: { name: 'Monterrey', lat: 25.69, lon: -100.32 },
} satisfies Record<string, City>

/** The example payments the hero globe replays, as city pairs. Illustrative, not live data. */
export type ExamplePayment = { from: City; to: City }

export const examplePayments: ExamplePayment[] = [
  { from: cities.newYork, to: cities.mumbai },
  { from: cities.chicago, to: cities.monterrey },
  { from: cities.sanFrancisco, to: cities.bengaluru },
  { from: cities.newYork, to: cities.mexicoCity },
]
