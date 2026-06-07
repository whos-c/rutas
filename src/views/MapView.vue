<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import MapDraw from '../components/MapDraw.vue'
import { useRoutesStore } from '../stores/routes.js'
import { usePassesStore } from '../stores/passes.js'
import { useAuthStore } from '../stores/auth.js'
import { useOverpass } from '../composables/useOverpass.js'
import { useToast } from '../composables/useToast.js'
import { routeDistance } from '../composables/useOverpass.js'

const { t } = useI18n()
const router = useRouter()
const routesStore = useRoutesStore()
const passesStore = usePassesStore()
const authStore = useAuthStore()
const { detectPasses } = useOverpass()
const toast = useToast()

const mapRef = ref(null)
const waypoints = ref([])
const showForm = ref(false)
const saving = ref(false)
const detecting = ref(false)
const foundPasses = ref(null)

const form = ref({
  name: '',
  date: new Date().toISOString().split('T')[0],
  notes: ''
})

const distance = computed(() => routeDistance(waypoints.value))

function undo() { mapRef.value?.undo() }
function clear() { mapRef.value?.clear() }

function openForm() {
  if (waypoints.value.length < 2) {
    toast.error(t('map.needPoints'))
    return
  }
  showForm.value = true
}

async function save() {
  if (!form.value.name.trim()) return
  saving.value = true
  foundPasses.value = null

  try {
    // 1. Save route
    const route = await routesStore.saveRoute({
      user_id: authStore.user.id,
      name: form.value.name.trim(),
      date: form.value.date,
      coordinates: waypoints.value,
      distance_km: distance.value || null,
      notes: form.value.notes.trim() || null
    })

    showForm.value = false

    // 2. Detect passes
    detecting.value = true
    toast.info(t('map.detectingPasses'))

    try {
      const passes = await detectPasses(waypoints.value)
      foundPasses.value = passes

      if (passes.length > 0) {
        await passesStore.upsertPasses(passes, route.id)
        const names = passes.map((p) => p.name).join(', ')
        toast.success(
          passes.length === 1
            ? `🏔 ${passes[0].name} erkannt!`
            : `🏔 ${passes.length} Pässe erkannt: ${names}`
        )
      } else {
        toast.info(t('map.noPasses'))
      }
    } catch {
      toast.error(t('errors.network'))
    } finally {
      detecting.value = false
    }

    // 3. Reset and navigate
    waypoints.value = []
    form.value = { name: '', date: new Date().toISOString().split('T')[0], notes: '' }
    router.push('/routes')
  } catch {
    toast.error(t('map.saveError'))
    saving.value = false
  }
}
</script>

<template>
  <div class="map-view">
    <!-- Map (full screen) -->
    <div class="map-wrapper">
      <MapDraw
        ref="mapRef"
        v-model:waypoints="waypoints"
        class="map"
      />

      <!-- Top info bar -->
      <div class="map-topbar">
        <div class="map-info">
          <span v-if="waypoints.length === 0" class="hint">{{ t('map.hint') }}</span>
          <template v-else>
            <span>{{ waypoints.length }} Pkt.</span>
            <span v-if="distance > 0"> · {{ distance }} km</span>
          </template>
        </div>
      </div>

      <!-- Map action buttons -->
      <div class="map-actions">
        <button
          class="map-btn"
          @click="undo"
          :disabled="waypoints.length === 0"
          :title="t('map.undo')"
        >
          ↩
        </button>
        <button
          class="map-btn"
          @click="clear"
          :disabled="waypoints.length === 0"
          :title="t('map.clear')"
        >
          ✕
        </button>
        <button
          class="map-btn map-btn-save"
          @click="openForm"
          :disabled="waypoints.length < 2 || detecting"
        >
          {{ t('map.save') }}
        </button>
      </div>
    </div>

    <!-- Save form modal -->
    <Teleport to="body">
      <div v-if="showForm" class="modal-overlay" @click.self="showForm = false">
        <div class="modal">
          <div class="modal-handle" />
          <h2>{{ t('map.formTitle') }}</h2>

          <div class="form-group">
            <label class="form-label">{{ t('map.routeName') }}</label>
            <input
              v-model="form.name"
              class="form-input"
              :placeholder="t('map.routeNamePlaceholder')"
              autofocus
            />
          </div>

          <div class="form-group">
            <label class="form-label">{{ t('map.routeDate') }}</label>
            <input v-model="form.date" type="date" class="form-input" />
          </div>

          <div class="form-group">
            <label class="form-label">{{ t('map.routeNotes') }}</label>
            <textarea
              v-model="form.notes"
              class="form-input"
              :placeholder="t('map.routeNotesPlaceholder')"
            />
          </div>

          <div class="modal-actions">
            <button class="btn btn-outline" @click="showForm = false">
              {{ t('map.cancel') }}
            </button>
            <button
              class="btn btn-primary"
              @click="save"
              :disabled="!form.name.trim() || saving"
            >
              {{ saving ? t('map.saving') : t('map.save') }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.map-view {
  position: fixed;
  inset: 0;
  bottom: var(--nav-height);
}

.map-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
}

.map {
  width: 100%;
  height: 100%;
}

/* Top info bar */
.map-topbar {
  position: absolute;
  top: 12px;
  left: 12px;
  right: 12px;
  z-index: 10;
  pointer-events: none;
}

.map-info {
  background: rgba(255,255,255,0.92);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border-radius: var(--radius);
  padding: 8px 14px;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-text);
  box-shadow: var(--shadow);
  display: inline-block;
  max-width: 100%;
}

.hint { color: var(--color-muted); }

/* Action buttons */
.map-actions {
  position: absolute;
  bottom: 16px;
  left: 12px;
  right: 12px;
  z-index: 10;
  display: flex;
  gap: 8px;
  align-items: center;
}

.map-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(255,255,255,0.92);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: none;
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow);
  font-size: 1.1rem;
  font-family: var(--font);
  font-weight: 600;
  cursor: pointer;
  padding: 10px 14px;
  min-height: 44px;
  color: var(--color-text);
  transition: background 0.1s, transform 0.1s;
  -webkit-tap-highlight-color: transparent;
}

.map-btn:active { transform: scale(0.96); }
.map-btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

.map-btn-save {
  flex: 1;
  background: var(--color-primary);
  color: #fff;
  font-size: 1rem;
}

.map-btn-save:not(:disabled):hover { background: var(--color-primary-dark); }

/* Modal actions */
.modal-actions {
  display: flex;
  gap: 10px;
}

.modal-actions .btn { flex: 1; }
</style>
