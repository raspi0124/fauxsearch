// Composable to manage search results state
const searchResults = ref([])
const currentQuery = ref('')

export const useSearchResults = () => {
  const setSearchResults = (results, query) => {
    searchResults.value = results
    currentQuery.value = query
  }
  
  const getSearchResult = (index) => {
    return searchResults.value[index] || null
  }
  
  const getCurrentQuery = () => {
    return currentQuery.value
  }
  
  const clearSearchResults = () => {
    searchResults.value = []
    currentQuery.value = ''
  }
  
  return {
    searchResults: readonly(searchResults),
    currentQuery: readonly(currentQuery),
    setSearchResults,
    getSearchResult,
    getCurrentQuery,
    clearSearchResults
  }
}