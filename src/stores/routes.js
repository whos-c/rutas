import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useSupabase } from '../composables/useSupabase.js'

export const useRoutesStore = defineStore('routes', () => {
  const routes = ref([])
  const loading = ref(false)

  async function fetchRoutes() {
    loading.value = true
    const supabase = useSupabase()
    const { data, error } = await supabase
      .from('routes')
      .select(`
        *,
        route_passes(
          passes(name)
        )
      `)
      .order('date', { ascending: false })
    if (!error) routes.value = data ?? []
    loading.value = false
  }

  async function getRoute(id) {
    const supabase = useSupabase()
    const { data, error } = await supabase
      .from('routes')
      .select(`
        *,
        route_passes(
          passes(*)
        )
      `)
      .eq('id', id)
      .single()
    if (error) throw error
    return data
  }

  async function saveRoute(payload) {
    const supabase = useSupabase()
    const { data, error } = await supabase
      .from('routes')
      .insert(payload)
      .select()
      .single()
    if (error) throw error
    return data
  }

  async function deleteRoute(id) {
    const supabase = useSupabase()
    const { error } = await supabase.from('routes').delete().eq('id', id)
    if (error) throw error
    routes.value = routes.value.filter((r) => r.id !== id)
  }

  return { routes, loading, fetchRoutes, getRoute, saveRoute, deleteRoute }
})
