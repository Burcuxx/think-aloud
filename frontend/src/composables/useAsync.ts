import { ref, shallowRef, watch, type WatchSource } from 'vue'

/** Load data for a view; re-runs when any `sources` change (e.g. a route param). */
export function useAsync<T>(loader: () => Promise<T>, sources: WatchSource[] = []) {
  const data = shallowRef<T | null>(null)
  const loading = ref(true)
  const error = ref<string | null>(null)

  async function run() {
    loading.value = true
    error.value = null
    try {
      data.value = await loader()
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Something went wrong'
    } finally {
      loading.value = false
    }
  }

  watch(sources, run, { immediate: true })
  return { data, loading, error, reload: run }
}
