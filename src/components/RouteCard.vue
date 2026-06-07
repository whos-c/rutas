<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

const props = defineProps({
  route: { type: Object, required: true }
})

const { t } = useI18n()
const router = useRouter()

const passCount = computed(() => props.route.route_passes?.length ?? 0)

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('de-CH', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

function open() {
  router.push(`/routes/${props.route.id}`)
}
</script>

<template>
  <div class="route-card card" @click="open" role="button" tabindex="0" @keydown.enter="open">
    <div class="route-body">
      <div class="route-meta">
        <span class="route-date text-sm text-muted">{{ formatDate(route.date) }}</span>
        <span v-if="route.distance_km" class="badge badge-primary">
          {{ route.distance_km }} km
        </span>
      </div>
      <h3 class="route-name">{{ route.name }}</h3>
      <div v-if="passCount > 0" class="route-passes text-sm text-muted">
        🏔 {{ t('routes.passes', passCount) }}
      </div>
    </div>
    <div class="route-arrow">›</div>
  </div>
</template>

<style scoped>
.route-card {
  display: flex;
  align-items: center;
  padding: 14px 16px;
  cursor: pointer;
  transition: background 0.1s;
  -webkit-tap-highlight-color: transparent;
}

.route-card:active { background: var(--color-bg); }

.route-body { flex: 1; display: flex; flex-direction: column; gap: 4px; }

.route-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.route-name { font-size: 1rem; font-weight: 600; }
.route-passes { margin-top: 2px; }

.route-arrow {
  color: var(--color-muted);
  font-size: 1.5rem;
  margin-left: 8px;
  line-height: 1;
}
</style>
