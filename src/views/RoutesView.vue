<script setup>
import { onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoutesStore } from '../stores/routes.js'
import RouteCard from '../components/RouteCard.vue'

const { t } = useI18n()
const routesStore = useRoutesStore()

onMounted(() => routesStore.fetchRoutes())
</script>

<template>
  <div class="page-content">
    <div class="page-header">
      <h1>{{ t('routes.title') }}</h1>
    </div>

    <div v-if="routesStore.loading" class="loading-state">
      <div class="spinner" />
    </div>

    <div v-else-if="routesStore.routes.length === 0" class="empty-state">
      <span class="icon">🛣</span>
      <p>{{ t('routes.empty') }}</p>
      <p class="text-sm">{{ t('routes.emptyHint') }}</p>
    </div>

    <div v-else class="routes-list">
      <RouteCard v-for="route in routesStore.routes" :key="route.id" :route="route" />
    </div>
  </div>
</template>

<style scoped>
.loading-state {
  display: flex;
  justify-content: center;
  padding: 48px 16px;
}

.routes-list {
  display: flex;
  flex-direction: column;
  gap: 1px;
  background: var(--color-border);
  margin-top: 1px;
}

.routes-list > :deep(.card) {
  border-radius: 0;
}

.routes-list > :deep(.card:first-child) {
  border-radius: var(--radius) var(--radius) 0 0;
}

.routes-list > :deep(.card:last-child) {
  border-radius: 0 0 var(--radius) var(--radius);
}

.routes-list > :deep(.card:only-child) {
  border-radius: var(--radius);
}
</style>
