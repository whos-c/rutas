<script setup>
import { ref, onMounted, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '../stores/auth.js'
import { useRoutesStore } from '../stores/routes.js'
import { usePassesStore } from '../stores/passes.js'
import { useAuth } from '../composables/useAuth.js'

const { t } = useI18n()
const authStore = useAuthStore()
const routesStore = useRoutesStore()
const passesStore = usePassesStore()
const { logout } = useAuth()

const confirmLogout = ref(false)

onMounted(async () => {
  await Promise.all([
    routesStore.routes.length === 0 ? routesStore.fetchRoutes() : null,
    passesStore.passport.length === 0 ? passesStore.fetchPassport() : null
  ])
})

const totalKm = computed(() =>
  Math.round(routesStore.routes.reduce((s, r) => s + (r.distance_km ?? 0), 0))
)

const avatar = computed(() => authStore.user?.user_metadata?.avatar_url)
const displayName = computed(
  () =>
    authStore.user?.user_metadata?.full_name ||
    authStore.user?.email?.split('@')[0] ||
    'Fahrer'
)
</script>

<template>
  <div class="page-content">
    <div class="page-header">
      <h1>{{ t('profile.title') }}</h1>
    </div>

    <!-- User info -->
    <div class="profile-user">
      <img v-if="avatar" :src="avatar" class="avatar" :alt="displayName" />
      <div v-else class="avatar-placeholder">{{ displayName[0].toUpperCase() }}</div>
      <div>
        <div class="font-bold">{{ displayName }}</div>
        <div class="text-sm text-muted">{{ authStore.user?.email }}</div>
      </div>
    </div>

    <!-- Stats -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-value">{{ routesStore.routes.length }}</div>
        <div class="stat-label">{{ t('profile.totalRoutes') }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ passesStore.passport.length }}</div>
        <div class="stat-label">{{ t('profile.totalPasses') }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ totalKm }}</div>
        <div class="stat-label">{{ t('profile.totalKm') }}</div>
      </div>
    </div>

    <!-- Logout -->
    <div class="profile-section">
      <template v-if="!confirmLogout">
        <button class="btn btn-outline btn-full" @click="confirmLogout = true">
          {{ t('profile.logout') }}
        </button>
      </template>
      <template v-else>
        <p class="text-sm text-muted text-center">{{ t('profile.logoutConfirm') }}</p>
        <div class="flex gap-8 mt-8">
          <button class="btn btn-outline w-full" @click="confirmLogout = false">Abbrechen</button>
          <button class="btn btn-danger w-full" @click="logout">Abmelden</button>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.profile-user {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px 16px;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}

.avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--color-primary);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: 700;
  flex-shrink: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1px;
  background: var(--color-border);
  margin: 16px;
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: var(--shadow);
}

.stat-card {
  background: var(--color-surface);
  padding: 20px 8px;
  text-align: center;
}

.stat-value {
  font-size: 1.75rem;
  font-weight: 800;
  color: var(--color-primary);
  line-height: 1;
}

.stat-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-top: 4px;
}

.profile-section {
  padding: 16px;
}
</style>
