<template>
  <div>
    <!-- Search Header -->
    <div style="border-bottom: 1px solid #dadce0; padding: 20px 0;">
      <div class="container">
        <div style="display: flex; align-items: center; gap: 20px;">
          <NuxtLink to="/" style="text-decoration: none;">
            <div style="font-size: 24px; font-weight: 400; color: #4285f4;">FauxSearch</div>
          </NuxtLink>
          
          <form @submit.prevent="performSearch" style="flex: 1; max-width: 584px;">
            <input 
              v-model="query"
              type="text" 
              class="search-box"
              :placeholder="route.query.q || '検索...'"
            />
          </form>
        </div>
      </div>
    </div>

    <!-- Search Results -->
    <div class="search-results">
      <!-- Search Tabs -->
      <div class="search-tabs">
        <button 
          @click="activeTab = 'all'"
          :class="['tab-button', { 'active': activeTab === 'all' }]"
        >
          すべて
        </button>
        <button 
          @click="switchToNewsTab"
          :class="['tab-button', { 'active': activeTab === 'news' }]"
        >
          ニュース
        </button>
      </div>

      <!-- Loading State -->
      <div v-if="loading || newsLoading" class="main-results">
        <SearchResultsSkeleton />
      </div>
      
      <!-- Error State -->
      <div v-else-if="error || newsError" style="text-align: center; padding: 50px; color: #d93025;">
        {{ activeTab === 'news' ? newsError : error }}
        <br><br>
        <button @click="activeTab === 'news' ? performNewsSearch() : performSearch()" class="search-button">再試行</button>
      </div>
      
      <!-- Empty Results -->
      <div v-else-if="(activeTab === 'all' && results.length === 0 && fauxpediaResults.length === 0) || (activeTab === 'news' && newsResults.length === 0)" style="text-align: center; padding: 50px; color: #70757a;">
        検索結果が見つかりませんでした
      </div>
      
      <!-- All Tab Results -->
      <div v-else-if="activeTab === 'all'">
        <div style="margin-bottom: 10px; color: #70757a; font-size: 14px;">
          約 {{ results.length + fauxpediaResults.length }} 件の結果
        </div>
        
        <div class="search-results-layout">
          <!-- Main search results column -->
          <div class="main-results">
            <!-- Fauxpedia Results -->
            <div v-if="fauxpediaResults.length > 0" class="fauxpedia-section">
              <div class="fauxpedia-header">
                <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEyIDJMMTMuMDkgOC4yNkwyMCA5TDEzLjA5IDE1Ljc0TDEyIDIyTDEwLjkxIDE1Ljc0TDQgOUwxMC45MSA4LjI2TDEyIDJaIiBmaWxsPSIjNDI4NWY0Ii8+Cjwvc3ZnPgo=" alt="Fauxpedia" class="fauxpedia-icon" />
                <span class="fauxpedia-title">Fauxpedia</span>
              </div>
              
              <div 
                v-for="(result, index) in fauxpediaResults" 
                :key="`fauxpedia-${index}`" 
                class="fauxpedia-result"
                @click="openFauxpediaArticle(result)"
              >
                <div class="fauxpedia-result-title">
                  {{ result.title }}
                </div>
                <div class="fauxpedia-result-url">{{ result.url }}</div>
                <div class="fauxpedia-result-snippet">{{ result.snippet }}</div>
                <div class="fauxpedia-result-meta">
                  <span class="fauxpedia-date">{{ formatDate(result.lastModified) }}</span>
                  <span class="fauxpedia-categories">
                    <span v-for="(category, catIndex) in result.categories" :key="catIndex" class="category-tag">
                      {{ category }}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <!-- Regular search results -->
            <div 
              v-for="(result, index) in results" 
              :key="index" 
              class="result-item"
              @click="openPage(index)"
            >
              <div class="result-title">
                {{ result.title }}
              </div>
              <div class="result-url">{{ result.pseudoUrl }}</div>
              <div class="result-snippet">{{ result.snippet }}</div>
              <div class="result-date">{{ formatDate(result.publishedAt) }}</div>
            </div>
          </div>
          
          <!-- Knowledge Panel sidebar -->
          <div v-if="knowledgePanel" class="knowledge-panel-container">
            <KnowledgePanel :knowledge-panel="knowledgePanel" />
          </div>
        </div>
      </div>
      
      <!-- News Tab Results -->
      <div v-else-if="activeTab === 'news'">
        <div style="margin-bottom: 10px; color: #70757a; font-size: 14px;">
          約 {{ newsResults.length }} 件のニュース
        </div>
        
        <div class="main-results">
          <div 
            v-for="(newsItem, index) in newsResults" 
            :key="index" 
            class="result-item"
            @click="openNewsPage(index)"
          >
            <div class="result-title">
              {{ newsItem.title }}
            </div>
            <div class="result-url">{{ newsItem.pseudoUrl }}</div>
            <div class="result-snippet">{{ newsItem.snippet }}</div>
            <div class="news-meta">
              <span class="result-date">{{ formatDate(newsItem.publishedAt) }}</span>
              <span class="news-source">{{ newsItem.source }}</span>
              <span class="news-category">{{ newsItem.category }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const route = useRoute()
const router = useRouter()
const config = useRuntimeConfig()
const { setSearchResults } = useSearchResults()

const query = ref(route.query.q || '')
const results = ref([])
const fauxpediaResults = ref([])
const knowledgePanel = ref(null)
const loading = ref(false)
const error = ref('')

// News-related state
const activeTab = ref('all')
const newsResults = ref([])
const newsLoading = ref(false)
const newsError = ref('')
const newsLoaded = ref(false)

// Track if initial search has been performed to prevent duplicate calls
const initialSearchDone = ref(false)

const performSearch = async () => {
  if (!query.value.trim()) {
    // Redirect to home page if search query is empty
    await router.push('/')
    return
  }
  
  loading.value = true
  error.value = ''
  
  try {
    const response = await $fetch(`${config.public.apiBaseUrl}/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: {
        query: query.value.trim(),
        n: 8
      }
    })
    
    results.value = response.results || []
    fauxpediaResults.value = response.fauxpediaResults || []
    knowledgePanel.value = response.knowledgePanel || null
    
    // Store results in composable for page component access
    setSearchResults(response.results || [], query.value.trim())
    
    // Update URL without page reload
    await router.replace({ query: { q: query.value.trim() } })
  } catch (err) {
    error.value = 'エラーが発生しました。もう一度お試しください。'
    console.error('Search error:', err)
  } finally {
    loading.value = false
  }
}

const performNewsSearch = async () => {
  if (!query.value.trim()) return
  
  newsLoading.value = true
  newsError.value = ''
  
  try {
    const response = await $fetch(`${config.public.apiBaseUrl}/news`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: {
        query: query.value.trim(),
        n: 10
      }
    })
    
    newsResults.value = response.results || []
    newsLoaded.value = true
  } catch (err) {
    newsError.value = 'ニュースの取得中にエラーが発生しました。もう一度お試しください。'
    console.error('News search error:', err)
  } finally {
    newsLoading.value = false
  }
}

const switchToNewsTab = () => {
  activeTab.value = 'news'
  // Lazy load news results only when tab is clicked for the first time
  if (!newsLoaded.value && query.value.trim()) {
    performNewsSearch()
  }
}

const openNewsPage = (index) => {
  const newsItem = newsResults.value[index]
  if (!newsItem) return
  
  // Prepare data to be base64 encoded for URL
  const pageData = {
    query: query.value,
    idx: index,
    title: newsItem.title,
    snippet: newsItem.snippet,
    pseudoUrl: newsItem.pseudoUrl,
    publishedAt: newsItem.publishedAt,
    type: 'news',
    source: newsItem.source,
    category: newsItem.category
  }
  
  // URL encode the JSON data directly (simpler and Unicode-safe)
  const jsonString = JSON.stringify(pageData)
  const urlEncodedData = encodeURIComponent(jsonString)
  
  router.push(`/page/${urlEncodedData}`)
}

const openPage = (index) => {
  const searchResult = results.value[index]
  if (!searchResult) return
  
  // Prepare data to be base64 encoded for URL
  const pageData = {
    query: query.value,
    idx: index,
    title: searchResult.title,
    snippet: searchResult.snippet,
    pseudoUrl: searchResult.pseudoUrl,
    publishedAt: searchResult.publishedAt
  }
  
  // URL encode the JSON data directly (simpler and Unicode-safe)
  const jsonString = JSON.stringify(pageData)
  const urlEncodedData = encodeURIComponent(jsonString)
  
  router.push(`/page/${urlEncodedData}`)
}

const openFauxpediaArticle = (fauxpediaResult) => {
  if (!fauxpediaResult) return
  
  // Convert title to URL format (spaces to underscores)
  const articleSlug = fauxpediaResult.title.replace(/\s+/g, '_')
  router.push(`/fauxpedia/${encodeURIComponent(articleSlug)}`)
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

// Perform search on component mount if query exists
onMounted(() => {
  if (query.value && query.value.trim()) {
    performSearch()
    initialSearchDone.value = true
  } else if (!query.value || !query.value.trim()) {
    // Redirect to home page if no valid query on initial load
    router.push('/')
  }
})

// Watch for query parameter changes (skip if initial search already handled the same query)
watch(() => route.query.q, (newQuery, oldQuery) => {
  // Skip if this is triggered by the initial mount (oldQuery is undefined and we already did initial search)
  if (oldQuery === undefined && initialSearchDone.value) {
    return
  }
  
  if (newQuery && newQuery.trim() && newQuery !== query.value) {
    query.value = newQuery
    // Reset news state when query changes
    newsResults.value = []
    newsLoaded.value = false
    newsError.value = ''
    activeTab.value = 'all'
    performSearch()
  } else if (!newQuery || !newQuery.trim()) {
    // Redirect to home page if query becomes empty
    router.push('/')
  }
})
</script>

<style scoped>
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.search-box {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #dadce0;
  border-radius: 24px;
  font-size: 16px;
  outline: none;
  box-shadow: 0 2px 5px 1px rgba(64,60,67,.16);
}

.search-box:hover {
  box-shadow: 0 2px 8px 1px rgba(64,60,67,.24);
}

.search-box:focus {
  box-shadow: 0 2px 8px 1px rgba(64,60,67,.24);
  border-color: #4285f4;
}

.search-results {
  max-width: 1200px;
  margin: 20px auto;
  padding: 0 20px;
}

.search-results-layout {
  display: flex;
  gap: 40px;
  align-items: flex-start;
}

.main-results {
  flex: 1;
  min-width: 0;
}

.knowledge-panel-container {
  flex-shrink: 0;
  width: 350px;
}

.result-item {
  margin-bottom: 30px;
  cursor: pointer;
}

.result-title {
  color: #1a0dab;
  font-size: 20px;
  line-height: 1.3;
  margin-bottom: 5px;
  text-decoration: none;
}

.result-title:hover {
  text-decoration: underline;
}

.result-url {
  color: #006621;
  font-size: 14px;
  margin-bottom: 5px;
}

.result-snippet {
  color: #4d5156;
  font-size: 14px;
  line-height: 1.4;
  margin-bottom: 5px;
}

.result-date {
  color: #70757a;
  font-size: 12px;
}

.search-button {
  background: #4285f4;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.search-button:hover {
  background: #3367d6;
}

/* Fauxpedia results styling */
.fauxpedia-section {
  margin-bottom: 40px;
  border: 1px solid #a2a9b1;
  border-radius: 8px;
  overflow: hidden;
  background: #f8f9fa;
}

.fauxpedia-header {
  background: #eaecf0;
  padding: 12px 16px;
  border-bottom: 1px solid #a2a9b1;
  display: flex;
  align-items: center;
  gap: 8px;
}

.fauxpedia-icon {
  width: 20px;
  height: 20px;
}

.fauxpedia-title {
  font-weight: 600;
  font-size: 16px;
  color: #202122;
}

.fauxpedia-result {
  padding: 16px;
  border-bottom: 1px solid #eaecf0;
  cursor: pointer;
  background: white;
  transition: background-color 0.2s;
}

.fauxpedia-result:last-child {
  border-bottom: none;
}

.fauxpedia-result:hover {
  background: #f8f9fa;
}

.fauxpedia-result-title {
  color: #0645ad;
  font-size: 18px;
  line-height: 1.3;
  margin-bottom: 4px;
  text-decoration: none;
  font-weight: normal;
}

.fauxpedia-result-title:hover {
  text-decoration: underline;
}

.fauxpedia-result-url {
  color: #006621;
  font-size: 14px;
  margin-bottom: 4px;
}

.fauxpedia-result-snippet {
  color: #202122;
  font-size: 14px;
  line-height: 1.4;
  margin-bottom: 8px;
}

.fauxpedia-result-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.fauxpedia-date {
  color: #54595d;
  font-size: 12px;
}

.fauxpedia-categories {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.category-tag {
  background: #0645ad;
  color: white;
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 11px;
  font-weight: 500;
}

/* Responsive design */
@media (max-width: 968px) {
  .search-results-layout {
    flex-direction: column;
    gap: 20px;
  }
  
  .knowledge-panel-container {
    width: 100%;
    order: -1; /* Show knowledge panel first on mobile */
  }
  
  .fauxpedia-result-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}

@media (max-width: 768px) {
  .container {
    padding: 0 15px;
  }
  
  .search-results {
    padding: 0 15px;
  }
  
  .search-results-layout {
    gap: 15px;
  }
  
  .fauxpedia-header {
    padding: 10px 12px;
  }
  
  .fauxpedia-result {
    padding: 12px;
  }
}

/* Tab Navigation Styles */
.search-tabs {
  display: flex;
  margin-bottom: 16px;
  border-bottom: 1px solid #dadce0;
}

.tab-button {
  background: none;
  border: none;
  padding: 12px 16px;
  cursor: pointer;
  font-size: 14px;
  color: #5f6368;
  border-bottom: 3px solid transparent;
  transition: all 0.2s;
}

.tab-button:hover {
  color: #1a73e8;
}

.tab-button.active {
  color: #1a73e8;
  border-bottom-color: #1a73e8;
  font-weight: 500;
}

/* News Meta Styles */
.news-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.news-source {
  color: #70757a;
  font-size: 12px;
  font-weight: 500;
}

.news-category {
  color: #1a73e8;
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
  background: #e8f0fe;
  padding: 2px 6px;
  border-radius: 12px;
}

@media (max-width: 480px) {
  .search-tabs {
    margin-bottom: 12px;
  }
  
  .tab-button {
    padding: 10px 12px;
    font-size: 13px;
  }
  
  .news-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
}
</style>
