const OVERPASS_URL = 'https://overpass-api.de/api/interpreter'

// Haversine distance in meters between two lat/lng points
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371000
  const dLat = (lat2 - lat1) * (Math.PI / 180)
  const dLng = (lng2 - lng1) * (Math.PI / 180)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

// Minimum distance from point P to line segment AB (in meters)
function pointToSegmentDist(plat, plng, alat, alng, blat, blng) {
  const dx = blat - alat
  const dy = blng - alng
  if (dx === 0 && dy === 0) return haversine(plat, plng, alat, alng)
  const t = Math.max(
    0,
    Math.min(1, ((plat - alat) * dx + (plng - alng) * dy) / (dx * dx + dy * dy))
  )
  return haversine(plat, plng, alat + t * dx, alng + t * dy)
}

// Calculate total route distance in km
export function routeDistance(coords) {
  let total = 0
  for (let i = 0; i < coords.length - 1; i++) {
    total += haversine(coords[i][0], coords[i][1], coords[i + 1][0], coords[i + 1][1])
  }
  return Math.round(total / 100) / 10
}

export function useOverpass() {
  async function detectPasses(coords) {
    if (coords.length < 2) return []

    const lats = coords.map((c) => c[0])
    const lngs = coords.map((c) => c[1])
    const buf = 0.3

    // Clamp to CH + Nachbarländer bounding box
    const south = Math.max(Math.min(...lats) - buf, 43.5)
    const north = Math.min(Math.max(...lats) + buf, 48.5)
    const west = Math.max(Math.min(...lngs) - buf, 4.5)
    const east = Math.min(Math.max(...lngs) + buf, 17.5)

    const query = `[out:json][timeout:30];node["mountain_pass"="yes"]["name"](${south},${west},${north},${east});out body;`

    const res = await fetch(OVERPASS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `data=${encodeURIComponent(query)}`
    })

    if (!res.ok) throw new Error(`Overpass error: ${res.status}`)
    const data = await res.json()

    return data.elements
      .filter((node) => {
        for (let i = 0; i < coords.length - 1; i++) {
          const dist = pointToSegmentDist(
            node.lat,
            node.lon,
            coords[i][0],
            coords[i][1],
            coords[i + 1][0],
            coords[i + 1][1]
          )
          if (dist < 500) return true
        }
        return false
      })
      .map((node) => ({
        osm_id: node.id,
        name: node.tags.name,
        lat: node.lat,
        lng: node.lon,
        elevation_m: node.tags.ele ? parseInt(node.tags.ele) : null,
        country: node.tags['addr:country'] || node.tags['is_in:country_code'] || null
      }))
  }

  return { detectPasses }
}
