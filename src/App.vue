<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth.js'
import BottomNav from './components/BottomNav.vue'
import ToastContainer from './components/ToastContainer.vue'

const authStore = useAuthStore()
const router = useRouter()

onMounted(async () => {
  await authStore.init()
  if (!authStore.user) {
    router.replace('/')
  }
})
</script>

<template>
  <ToastContainer />
  <router-view />
  <BottomNav v-if="authStore.user" />
</template>
