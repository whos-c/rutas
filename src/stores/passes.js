import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useSupabase } from '../composables/useSupabase.js'

export const usePassesStore = defineStore('passes', () => {
  const passport = ref([])
  const loading = ref(false)

  async function fetchPassport() {
    loading.value = true
    const supabase = useSupabase()

    const { data, error } = await supabase
      .from('route_passes')
      .select(`
        pass_id,
        passes(*),
        routes(date, id)
      `)

    if (error || !data) {
      loading.value = false
      return
    }

    const map = {}
    for (const rp of data) {
      const id = rp.pass_id
      if (!map[id]) {
        map[id] = { pass: rp.passes, count: 0, last_date: null }
      }
      map[id].count++
      if (!map[id].last_date || rp.routes.date > map[id].last_date) {
        map[id].last_date = rp.routes.date
      }
    }

    passport.value = Object.values(map).sort((a, b) => b.count - a.count)
    loading.value = false
  }

  async function upsertPasses(detectedPasses, routeId) {
    const supabase = useSupabase()

    for (const p of detectedPasses) {
      const { data: passData, error } = await supabase
        .from('passes')
        .upsert(p, { onConflict: 'osm_id' })
        .select()
        .single()

      if (error || !passData) continue

      await supabase
        .from('route_passes')
        .upsert(
          { route_id: routeId, pass_id: passData.id },
          { onConflict: 'route_id,pass_id' }
        )
    }
  }

  return { passport, loading, fetchPassport, upsertPasses }
})
