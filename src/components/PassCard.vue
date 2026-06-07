<script setup>
import { useI18n } from 'vue-i18n'

const props = defineProps({
  entry: { type: Object, required: true }
})

const { t } = useI18n()

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('de-CH', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}
</script>

<template>
  <div class="pass-card card">
    <div class="pass-header">
      <span class="pass-icon">🏔</span>
      <span class="badge badge-count">{{ entry.count }}×</span>
    </div>
    <div class="pass-body">
      <h3 class="pass-name">{{ entry.pass.name }}</h3>
      <p v-if="entry.pass.elevation_m" class="pass-elevation text-sm text-muted">
        {{ t('passport.elevation', { m: entry.pass.elevation_m }) }}
      </p>
      <p v-if="entry.last_date" class="pass-date text-xs text-muted">
        {{ t('passport.lastRidden', { date: formatDate(entry.last_date) }) }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.pass-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px;
}

.pass-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.pass-icon { font-size: 1.75rem; }

.pass-body { display: flex; flex-direction: column; gap: 2px; }

.pass-name {
  font-size: 0.9375rem;
  font-weight: 700;
  line-height: 1.3;
}

.pass-elevation, .pass-date { margin-top: 2px; }
</style>
