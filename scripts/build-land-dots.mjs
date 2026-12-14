// Builds src/directions/globe/data/land-dots.json: evenly spaced points that fall on land,
// used to draw the dotted globe. Run with: npm run build:dots
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { geoContains } from 'd3-geo'
import { feature } from 'topojson-client'

const require = createRequire(import.meta.url)
const topology = JSON.parse(readFileSync(require.resolve('world-atlas/land-110m.json'), 'utf8'))
const land = feature(topology, topology.objects.land)

const STEP = 1.55 // degrees between rings
const dots = []

for (let lat = -58; lat <= 84; lat += STEP) {
  const ringCount = Math.max(1, Math.round((360 / STEP) * Math.cos((lat * Math.PI) / 180)))
  // offset alternate rings so dots don't line up in columns
  const offset = (Math.round((lat + 58) / STEP) % 2) * (180 / ringCount)
  for (let i = 0; i < ringCount; i++) {
    const lon = -180 + offset + (i * 360) / ringCount
    if (geoContains(land, [lon, lat])) {
      dots.push(Math.round(lat * 100) / 100, Math.round(lon * 100) / 100)
    }
  }
}

const out = new URL('../src/directions/globe/data/land-dots.json', import.meta.url)
writeFileSync(out, JSON.stringify(dots))
console.log(`wrote ${dots.length / 2} dots`)
