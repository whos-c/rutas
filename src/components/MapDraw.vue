<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import L from 'leaflet'

const props = defineProps({
  waypoints: { type: Array, default: () => [] },
  readonly: { type: Boolean, default: false },
  fitCoords: { type: Array, default: null }
})

const emit = defineEmits(['update:waypoints'])

const mapEl = ref(null)
let map = null
let polyline = null
const markers = []

onMounted(() => {
  map = L.map(mapEl.value, {
    center: [46.8, 8.2],
    zoom: 8,
    zoomControl: true,
    attributionControl: true
  })

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://openstreetmap.org">OpenStreetMap</a>',
    maxZoom: 19
  }).addTo(map)

  if (!props.readonly) {
    map.on('click', onMapClick)
  }

  if (props.waypoints.length > 0) {
    drawFromProps()
  }

  if (props.fitCoords && props.fitCoords.length > 1) {
    map.fitBounds(props.fitCoords, { padding: [40, 40] })
  }
})

onUnmounted(() => {
  if (map) {
    map.remove()
    map = null
  }
})

watch(() => props.fitCoords, (coords) => {
  if (map && coords && coords.length > 1) {
    map.fitBounds(coords, { padding: [40, 40] })
  }
})

function onMapClick(e) {
  const latlng = [e.latlng.lat, e.latlng.lng]
  const newWaypoints = [...props.waypoints, latlng]
  addMarker(latlng, newWaypoints.length - 1)
  updatePolyline(newWaypoints)
  emit('update:waypoints', newWaypoints)
}

function addMarker(latlng, index) {
  const isFirst = index === 0
  const marker = L.circleMarker(latlng, {
    radius: isFirst ? 8 : 6,
    fillColor: isFirst ? '#E8600A' : '#ffffff',
    color: '#E8600A',
    weight: 2.5,
    fillOpacity: 1
  }).addTo(map)
  markers.push(marker)
}

function updatePolyline(wps) {
  if (polyline) {
    polyline.setLatLngs(wps)
  } else if (wps.length > 1) {
    polyline = L.polyline(wps, {
      color: '#E8600A',
      weight: 4,
      opacity: 0.85
    }).addTo(map)
  }
}

function drawFromProps() {
  markers.forEach((m) => m.remove())
  markers.length = 0
  if (polyline) { polyline.remove(); polyline = null }

  props.waypoints.forEach((wp, i) => addMarker(wp, i))
  if (props.waypoints.length > 1) {
    updatePolyline(props.waypoints)
  }
}

function undo() {
  if (props.waypoints.length === 0) return
  const last = markers.pop()
  if (last) last.remove()
  const newWaypoints = props.waypoints.slice(0, -1)
  if (polyline) {
    if (newWaypoints.length < 2) { polyline.remove(); polyline = null }
    else polyline.setLatLngs(newWaypoints)
  }
  emit('update:waypoints', newWaypoints)
}

function clear() {
  markers.forEach((m) => m.remove())
  markers.length = 0
  if (polyline) { polyline.remove(); polyline = null }
  emit('update:waypoints', [])
}

defineExpose({ undo, clear })
</script>

<template>
  <div ref="mapEl" class="map-container" />
</template>

<style scoped>
.map-container {
  width: 100%;
  height: 100%;
  background: #e8e0d8;
}
</style>
