<script setup>
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePassesStore } from '../stores/passes.js'
import PassCard from '../components/PassCard.vue'

const { t } = useI18n()
const passesStore = usePassesStore()

onMounted(() => passesStore.fetchPassport())

const count = computed(() => passesStore.passport.length)
</script>

<template>
  <div class="page-content">
    <div class="page-header">
      <h1>{{ t('passport.title') }}</h1>
      <p v-if="count > 0" class="text-sm text-muted mt-8">
        {{ t('passport.subtitle', count) }}
      </p>
    </div>

    <div v-if="passesStore.loading" class="loading-state">
      <div class="spinner" />
    </div>

    <div v-else-if="passesStore.passport.length === 0" class="empty-state">
      <span class="icon">🏔</span>
      <p>{{ t('passport.empty') }}</p>
      <p class="text-sm">{{ t('passport.emptyHint') }}</p>
    </div>

    <div v-else class="passport-grid">
      <PassCard
        v-for="entry in passesStore.passport"
        :key="entry.pass.id"
        :entry="entry"
      />
    </div>
  </div>
</template>

<style scoped>
.loading-state { display: flex; justify-content: center; padding: 48px; }

.passport-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  padding: 16px;
}

@media (min-width: 480px) {
  .passport-grid { grid-template-columns: repeat(3, 1fr); }
}

@media (min-width: 768px) {
  .passport-grid { grid-template-columns: repeat(4, 1fr); }
}
</style>
