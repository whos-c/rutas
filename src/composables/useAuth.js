import { useSupabase } from './useSupabase.js'
import { useAuthStore } from '../stores/auth.js'

export function useAuth() {
  const supabase = useSupabase()

  async function loginWithGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/map`
      }
    })
    if (error) throw error
  }

  async function logout() {
    const authStore = useAuthStore()
    await supabase.auth.signOut()
    authStore.user = null
    // Router navigation happens in the component via onAuthStateChange listener
    window.location.href = '/'
  }

  return { loginWithGoogle, logout }
}
