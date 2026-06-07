<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '../stores/auth.js'
import { useAuth } from '../composables/useAuth.js'

const { t } = useI18n()
const router = useRouter()
const authStore = useAuthStore()
const { loginWithGoogle } = useAuth()
const loading = ref(false)
const error = ref('')

onMounted(() => {
  if (authStore.user) router.replace('/map')
})

async function handleLogin() {
  loading.value = true
  error.value = ''
  try {
    await loginWithGoogle()
  } catch (e) {
    error.value = t('errors.generic')
    loading.value = false
  }
}
</script>

<template>
  <div class="home">
    <div class="home-content">
      <div class="logo">
        <span class="logo-icon">🏍</span>
      </div>
      <h1 class="home-title">{{ t('app.name') }}</h1>
      <p class="home-subtitle">{{ t('app.tagline') }}</p>

      <div class="features">
        <div class="feature">
          <span>🗺</span>
          <span>Strecken auf der Karte einzeichnen</span>
        </div>
        <div class="feature">
          <span>🏔</span>
          <span>Pässe werden automatisch erkannt</span>
        </div>
        <div class="feature">
          <span>📖</span>
          <span>Deinen persönlichen Pässe-Pass aufbauen</span>
        </div>
      </div>

      <p v-if="error" class="error-msg">{{ error }}</p>

      <button class="btn btn-primary btn-full" @click="handleLogin" :disabled="loading">
        <svg class="google-icon" viewBox="0 0 24 24" width="20" height="20">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
        </svg>
        {{ loading ? t('home.loading') : t('home.login') }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.home {
  min-height: 100dvh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(160deg, #fff 60%, rgba(232,96,10,0.06) 100%);
  padding: 24px;
}

.home-content {
  width: 100%;
  max-width: 380px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  text-align: center;
}

.logo { margin-bottom: 8px; }
.logo-icon { font-size: 4rem; }

.home-title {
  font-size: 2.5rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--color-text);
}

.home-subtitle {
  color: var(--color-muted);
  font-size: 1.0625rem;
  line-height: 1.5;
  margin-bottom: 8px;
}

.features {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 8px 0 16px;
}

.feature {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--color-surface);
  padding: 12px 16px;
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow);
  text-align: left;
  font-size: 0.9375rem;
  color: var(--color-text);
}

.feature span:first-child { font-size: 1.25rem; flex-shrink: 0; }

.google-icon { flex-shrink: 0; }

.error-msg {
  color: var(--color-danger);
  font-size: 0.875rem;
}
</style>
