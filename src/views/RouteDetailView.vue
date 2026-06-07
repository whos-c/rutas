<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useRoutesStore } from '../stores/routes.js'
import { useToast } from '../composables/useToast.js'
import MapDraw from '../components/MapDraw.vue'

const { t } = useI18n()
const vRoute = useRoute()
const router = useRouter()
const routesStore = useRoutesStore()
const toast = useToast()

const route = ref(null)
const loading = ref(true)
const confirmDelete = ref(false)

onMounted(async () => {
  try {
    route.value = await routesStore.getRoute(vRoute.params.id)
  } finally {
    loading.value = false
  }
})

const passes = computed(() => route.value?.route_passes?.map((rp) => rp.passes) ?? [])
const coords = computed(() => route.value?.coordinates ?? [])

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('de-CH', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  })
}

async function deleteRoute() {
  try {
    await routesStore.deleteRoute(vRoute.params.id)
    toast.success(t('routes.deleted'))
    router.replace('/routes')
  } catch {
    toast.error(t('errors.generic'))
  }
}
</script>

<template>
  <div class="page-content">
    <div class="page-header">
      <div class="header-row">
        <button class="btn btn-ghost" @click="router.back()">
          ← {{ t('routeDetail.back') }}
        </button>
      </div>
      <h1 v-if="route" class="route-title">{{ route.name }}</h1>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="spinner" />
    </div>

    <template v-else-if="route">
      <!-- Mini-map -->
      <div class="detail-map">
        <MapDraw
          :waypoints="coords"
          :fit-coords="coords"
          :readonly="true"
        />
      </div>

      <!-- Meta info -->
      <div class="detail-section">
        <div class="meta-row">
          <span class="meta-item">📅 {{ formatDate(route.date) }}</span>
          <span v-if="route.distance_km" class="meta-item">📍 {{ route.distance_km }} km</span>
        </div>
        <p v-if="route.notes" class="route-notes">{{ route.notes }}</p>
      </div>

      <!-- Passes -->
      <div class="detail-section">
        <h2>{{ t('routeDetail.passes') }}</h2>
        <div v-if="passes.length === 0" class="text-muted text-sm mt-8">
          {{ t('routeDetail.noPasses') }}
        </div>
        <div v-else class="passes-list">
          <div v-for="pass in passes" :key="pass.id" class="pass-row">
            <span>🏔</span>
            <div>
              <div class="font-bold">{{ pass.name }}</div>
              <div v-if="pass.elevation_m" class="text-sm text-muted">{{ pass.elevation_m }} m ü.M.</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Delete -->
      <div class="detail-section">
        <template v-if="!confirmDelete">
          <button class="btn btn-outline btn-danger-outline" @click="confirmDelete = true">
            🗑 {{ t('routeDetail.delete') }}
          </button>
        </template>
        <template v-else>
          <p class="text-sm text-muted">{{ t('routes.deleteConfirm') }}</p>
          <div class="flex gap-8 mt-8">
            <button class="btn btn-outline btn-sm" @click="confirmDelete = false">Abbrechen</button>
            <button class="btn btn-danger btn-sm" @click="deleteRoute">Löschen</button>
          </div>
        </template>
      </div>
    </template>
  </div>
</template>

<style scoped>
.header-row { margin-bottom: 4px; }

.route-title {
  font-size: 1.5rem;
  font-weight: 700;
  padding: 0 4px;
}

.loading-state { display: flex; justify-content: center; padding: 48px; }

.detail-map {
  height: 240px;
  margin: 0;
}

.detail-section {
  padding: 16px;
  border-bottom: 1px solid var(--color-border);
}

.detail-section:last-child { border-bottom: none; }

.meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 8px;
}

.meta-item { font-size: 0.9375rem; color: var(--color-muted); }

.route-notes {
  font-size: 0.9375rem;
  color: var(--color-text);
  line-height: 1.5;
  margin-top: 4px;
}

.passes-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 12px;
}

.pass-row {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 1.25rem;
}

.btn-danger-outline {
  color: var(--color-danger);
  border-color: var(--color-danger);
}

.btn-danger-outline:hover { background: rgba(220,53,69,0.08); }
</style>
