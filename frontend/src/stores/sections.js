import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase } from '../lib/supabase'

export const useSectionsStore = defineStore('sections', () => {
  const sections = ref([])
  const loading = ref(false)

  async function fetchSections() {
    if (sections.value.length > 0) return
    loading.value = true
    const { data, error } = await supabase
      .from('sections')
      .select('section_name, year_level_name, strand_id')
      .order('year_level_name')
      .order('section_name')
    if (!error && data) sections.value = data
    loading.value = false
  }

  const sectionOptions = computed(() =>
    sections.value.map(s => ({ value: s.section_name, label: s.section_name }))
  )

  function getSectionByName(name) {
    return sections.value.find(s => s.section_name === name)
  }

  return { sections, loading, sectionOptions, fetchSections, getSectionByName }
})
