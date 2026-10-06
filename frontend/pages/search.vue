<template>
  <div class="results-page">
    <header class="search-header">
      <div class="shell header-inner">
        <NuxtLink to="/" class="brand">F<span>✳</span>uxSearch</NuxtLink>
        <form class="header-search" role="search" @submit.prevent="performSearch">
          <label for="results-query" class="sr-only">検索キーワード</label>
          <input id="results-query" v-model="query" type="search" placeholder="次の世界を探す" autocomplete="off">
          <button type="submit" aria-label="検索する">⌕</button>
        </form>
        <NuxtLink to="/about" class="about-link">この作品について ↗</NuxtLink>
      </div>
    </header>

    <main class="shell results-main">
      <div class="page-intro"><p class="kicker">SEARCH / A DIFFERENT INTERNET</p><h1>「{{ searchedQuery || query }}」の向こう側</h1><p>ここに並ぶ情報は、検索した言葉からAIが描いた架空の世界です。</p></div>
      <div class="tabs" role="tablist" aria-label="検索結果の種類">
        <button id="all-tab" role="tab" :aria-selected="activeTab === 'all'" aria-controls="all-panel" :class="{ active: activeTab === 'all' }" @click="activeTab = 'all'">すべて <span v-if="results.length || fauxpediaResults.length">{{ results.length + fauxpediaResults.length }}</span></button>
        <button id="news-tab" role="tab" :aria-selected="activeTab === 'news'" aria-controls="news-panel" :class="{ active: activeTab === 'news' }" @click="switchToNewsTab">ニュース <span v-if="newsResults.length">{{ newsResults.length }}</span></button>
      </div>

      <section v-show="activeTab === 'all'" id="all-panel" role="tabpanel" aria-labelledby="all-tab">
        <div v-if="loading" class="loading-card"><SearchResultsSkeleton /></div>
        <div v-else-if="error" class="state-card"><h2>検索結果を読み込めませんでした</h2><p>{{ error }}</p><button @click="performSearch">再試行</button></div>
        <div v-else-if="!results.length && !fauxpediaResults.length" class="state-card"><h2>結果が見つかりませんでした</h2><p>別の言葉を入力して、もう一度探してみてください。</p></div>
        <div v-else class="results-layout">
          <div class="results-column">
            <section v-if="fauxpediaResults.length" class="pedia-block" aria-labelledby="pedia-heading">
              <div class="block-heading"><span class="block-mark">✳</span><div><p>AN ENCYCLOPEDIA OF ELSEWHERE</p><h2 id="pedia-heading">Fauxpediaから</h2></div></div>
              <NuxtLink v-for="(result, index) in fauxpediaResults" :key="`p-${index}`" :to="pediaUrl(result.title)" class="pedia-result">
                <div><h3>{{ result.title }}</h3><p>{{ result.snippet }}</p><div class="tags"><span v-for="category in result.categories || []" :key="category">{{ category }}</span></div></div><span aria-hidden="true" class="arrow">↗</span>
              </NuxtLink>
            </section>
            <section class="web-block" aria-labelledby="web-heading"><div class="list-heading"><p class="kicker">DISCOVERED PAGES</p><h2 id="web-heading">ウェブの探索結果 <span>{{ results.length }}</span></h2></div>
              <NuxtLink v-for="(result, index) in results" :key="`r-${index}`" :to="pageUrl(result, index)" class="web-result"><div class="web-result-top"><span class="result-index">{{ String(index + 1).padStart(2, '0') }}</span><span class="result-domain">{{ displayUrl(result.pseudoUrl) }}</span></div><h3>{{ result.title }}</h3><p>{{ result.snippet }}</p><span class="result-date">{{ formatDate(result.publishedAt) }}</span></NuxtLink>
            </section>
          </div>
          <aside v-if="knowledgePanel" class="aside-column"><div class="aside-label">SUBJECT / {{ searchedQuery }}</div><KnowledgePanel :knowledge-panel="knowledgePanel" /><p class="aside-note">この人物・場所・概念もAIが生成したフィクションです。</p></aside>
        </div>
      </section>
      <section v-show="activeTab === 'news'" id="news-panel" role="tabpanel" aria-labelledby="news-tab" class="news-panel">
        <div v-if="newsLoading" class="loading-card"><SearchResultsSkeleton /></div>
        <div v-else-if="newsError" class="state-card"><h2>ニュースを読み込めませんでした</h2><p>{{ newsError }}</p><button @click="performNewsSearch">再試行</button></div>
        <div v-else-if="newsLoaded && !newsResults.length" class="state-card"><h2>ニュースが見つかりませんでした</h2><p>別の話題を探してみてください。</p></div>
        <template v-else-if="newsResults.length"><div class="news-heading"><div><p class="kicker">THE FICTIONAL PRESS</p><h2>いま、架空の世界では。</h2></div><p>同じ言葉を、異なる媒体の視点から。</p></div><div class="news-grid"><NuxtLink v-for="(item, index) in newsResults" :key="`n-${index}`" :to="pageUrl(item, index, true)" class="news-card"><div class="news-card-top"><span>{{ item.category || 'ニュース' }}</span><span>{{ formatDate(item.publishedAt) }}</span></div><h3>{{ item.title }}</h3><p>{{ item.snippet }}</p><div class="news-card-bottom"><span>{{ item.source || displayUrl(item.pseudoUrl) }}</span><span aria-hidden="true">↗</span></div></NuxtLink></div></template>
      </section>
      <div class="results-bottom"><p>次はどんな言葉から、世界を広げますか。</p><NuxtLink to="/">トップに戻る ↗</NuxtLink></div>
    </main>
  </div>
</template>

<script setup>
const route = useRoute()
const router = useRouter()
const config = useRuntimeConfig()
const { setSearchResults } = useSearchResults()
const query = ref(typeof route.query.q === 'string' ? route.query.q : '')
const searchedQuery = ref(query.value)
const results = ref([])
const fauxpediaResults = ref([])
const knowledgePanel = ref(null)
const loading = ref(false)
const error = ref('')
const activeTab = ref('all')
const newsResults = ref([])
const newsLoading = ref(false)
const newsError = ref('')
const newsLoaded = ref(false)
let searchRequest = 0
let newsRequest = 0

const resetNews = () => { newsRequest++; newsResults.value = []; newsLoaded.value = false; newsError.value = ''; activeTab.value = 'all' }
const performSearch = async () => {
  const term = query.value.trim()
  if (!term) { await router.push('/'); return }
  const request = ++searchRequest
  resetNews()
  searchedQuery.value = term
  loading.value = true
  error.value = ''
  results.value = []
  fauxpediaResults.value = []
  knowledgePanel.value = null
  try {
    await router.replace({ query: { q: term } })
    const response = await $fetch(`${config.public.apiBaseUrl}/search`, { method: 'POST', body: { query: term, n: 10 } })
    if (request !== searchRequest) return
    results.value = response.results || []
    fauxpediaResults.value = response.fauxpediaResults || []
    knowledgePanel.value = response.knowledgePanel || null
    setSearchResults(results.value, term)
  } catch (err) {
    if (request === searchRequest) { error.value = '少し時間をおいて、もう一度お試しください。'; console.error('Search error:', err) }
  } finally { if (request === searchRequest) loading.value = false }
}
const performNewsSearch = async () => {
  const term = searchedQuery.value.trim()
  if (!term) return
  const request = ++newsRequest
  newsLoading.value = true
  newsError.value = ''
  try {
    const response = await $fetch(`${config.public.apiBaseUrl}/news`, { method: 'POST', body: { query: term, n: 10 } })
    if (request !== newsRequest) return
    newsResults.value = response.results || []
    newsLoaded.value = true
  } catch (err) {
    if (request === newsRequest) { newsError.value = '少し時間をおいて、もう一度お試しください。'; console.error('News search error:', err) }
  } finally { if (request === newsRequest) newsLoading.value = false }
}
const switchToNewsTab = () => { activeTab.value = 'news'; if (!newsLoaded.value && !newsLoading.value) performNewsSearch() }
const pageUrl = (item, index, isNews = false) => `/page/${encodeURIComponent(JSON.stringify({ query: searchedQuery.value, idx: index, title: item.title, snippet: item.snippet, pseudoUrl: item.pseudoUrl, publishedAt: item.publishedAt, type: isNews ? 'news' : 'web', source: isNews ? item.source : undefined, category: isNews ? item.category : undefined }))}`
const pediaUrl = (title) => `/fauxpedia/${encodeURIComponent(title.replace(/\s+/g, '_'))}`
const displayUrl = (url) => { try { return new URL(url).hostname.replace(/^www\./, '') } catch { return url || 'unknown' } }
const formatDate = (value) => { const date = new Date(value); return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' }) }
onMounted(() => { if (query.value.trim()) performSearch(); else router.replace('/') })
watch(() => route.query.q, (value) => { if (typeof value === 'string' && value.trim() && value !== searchedQuery.value) { query.value = value; performSearch() } })
useHead({ title: computed(() => `${searchedQuery.value || '検索'} - FauxSearch`) })
</script>

<style scoped>
.results-page { min-height: 100vh; background: #fafaf7; }.shell { width: min(1200px, calc(100% - 48px)); margin-inline: auto; }.search-header { background: white; border-bottom: 1px solid #e4e8e4; }.header-inner { min-height: 92px; display: flex; align-items: center; gap: 30px; }.brand { white-space: nowrap; font-size: 23px; font-weight: 800; letter-spacing: -.07em; text-decoration: none; color: #1d3443; }.brand span { font-size: .8em; color: #c77b51; }.header-search { flex: 1; max-width: 610px; display: flex; height: 46px; border: 1px solid #d7dfdc; border-radius: 8px; overflow: hidden; background: #f8faf8; }.header-search:focus-within { border-color: #558778; box-shadow: 0 0 0 3px #dcece5; }.header-search input { flex: 1; min-width: 0; padding: 0 16px; border: 0; outline: 0; background: transparent; font-size: 14px; }.header-search button { width: 50px; border: 0; background: #1f524a; color: white; font-size: 30px; line-height: 1; }.about-link { margin-left: auto; white-space: nowrap; font-size: 12px; font-weight: 700; text-decoration: none; }.about-link:hover { text-decoration: underline; }
.results-main { padding: 48px 0 100px; }.page-intro { margin-bottom: 28px; }.kicker { font: 700 10px Arial,sans-serif; letter-spacing: .18em; color: #a66642; }.page-intro h1 { margin: 8px 0; font: 700 clamp(28px, 3vw, 40px)/1.4 Georgia, "Noto Serif JP", serif; letter-spacing: -.04em; overflow-wrap: anywhere; }.page-intro > p:last-child { margin: 0; color: #6c797b; font-size: 13px; }.tabs { display: flex; gap: 8px; border-bottom: 1px solid #dce2de; margin-bottom: 30px; }.tabs button { padding: 14px 24px; border: 0; border-bottom: 3px solid transparent; background: transparent; color: #5a6a6d; font-weight: 700; }.tabs button.active { border-color: #286b5d; color: #1c5148; }.tabs span { margin-left: 5px; font-size: 11px; color: #84918e; }.results-layout { display: grid; grid-template-columns: minmax(0, 1fr) 318px; gap: 48px; align-items: start; }.results-column { min-width: 0; }.pedia-block { border: 1px solid #d8e2dc; background: #f0f5f0; border-radius: 8px; overflow: hidden; margin-bottom: 45px; }.block-heading { display: flex; align-items: center; gap: 15px; padding: 22px 24px; background: #e4eee6; }.block-mark { font-size: 34px; line-height: 1; color: #2d7863; }.block-heading p { margin: 0; font: 700 9px Arial,sans-serif; letter-spacing: .14em; color: #65847b; }.block-heading h2 { margin: 2px 0 0; font-size: 20px; }.pedia-result { display: flex; justify-content: space-between; gap: 15px; padding: 18px 24px; border-top: 1px solid #d8e2dc; color: inherit; text-decoration: none; }.pedia-result:hover { background: #fff; }.pedia-result h3 { color: #175a50; font-size: 17px; margin: 0 0 5px; }.pedia-result p { margin: 0 0 9px; color: #536461; line-height: 1.7; font-size: 13px; }.tags { display: flex; flex-wrap: wrap; gap: 6px; }.tags span { padding: 2px 7px; border-radius: 3px; background: #dce9df; font-size: 10px; color: #436453; }.arrow { color: #4a806a; }.list-heading { margin-bottom: 14px; }.list-heading .kicker { margin: 0 0 5px; }.list-heading h2 { margin: 0; font-size: 21px; }.list-heading h2 span { font-size: 12px; color: #788583; }.web-result { display: block; padding: 21px 0 24px; border-bottom: 1px solid #e2e6e2; text-decoration: none; }.web-result:hover h3 { text-decoration: underline; }.web-result-top { display: flex; align-items: center; gap: 12px; margin-bottom: 9px; font-size: 12px; }.result-index { display: grid; place-items: center; width: 27px; height: 27px; border-radius: 50%; background: #e7ece8; color: #467365; font-weight: 700; }.result-domain { color: #5c746e; }.web-result h3 { margin: 0 0 5px; color: #1a5d53; font-size: 20px; font-weight: 600; line-height: 1.5; }.web-result p { margin: 0 0 8px; color: #48575b; font-size: 13px; line-height: 1.8; }.result-date { color: #89928f; font-size: 11px; }.aside-column { position: sticky; top: 24px; }.aside-label { padding: 0 0 9px 3px; font: 700 10px Arial,sans-serif; letter-spacing: .14em; color: #78908a; overflow-wrap: anywhere; }.aside-note { font-size: 11px; color: #7b8985; line-height: 1.7; }.news-heading { display: flex; justify-content: space-between; gap: 25px; align-items: end; margin: 0 0 28px; }.news-heading h2 { margin: 5px 0 0; font: 700 clamp(26px, 3vw, 38px) Georgia, "Noto Serif JP", serif; }.news-heading > p { max-width: 240px; color: #77817f; font-size: 13px; }.news-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }.news-card { min-height: 255px; display: flex; flex-direction: column; padding: 25px; border: 1px solid #e5ded3; border-radius: 8px; background: #fffdf8; text-decoration: none; }.news-card:nth-child(3n + 1) { background: #edf3f0; border-color: #dce7e0; }.news-card:nth-child(4n + 2) { background: #f7eee9; border-color: #eddfd6; }.news-card:hover { transform: translateY(-2px); box-shadow: 0 10px 22px rgba(38,56,53,.08); }.news-card-top, .news-card-bottom { display: flex; justify-content: space-between; gap: 14px; font-size: 11px; color: #697d79; }.news-card-top span:first-child { color: #a76241; font-weight: 700; }.news-card h3 { font-size: 19px; line-height: 1.5; margin: 20px 0 10px; }.news-card p { margin: 0 0 18px; color: #50605f; font-size: 13px; line-height: 1.7; }.news-card-bottom { margin-top: auto; padding-top: 13px; border-top: 1px solid #d9ded9; font-weight: 700; }.loading-card, .state-card { max-width: 800px; padding: 30px; border: 1px solid #e1e6e2; border-radius: 8px; background: white; }.state-card { text-align: center; padding: 70px 30px; }.state-card h2 { margin: 0 0 10px; }.state-card p { color: #667775; }.state-card button { border: 0; border-radius: 6px; padding: 9px 18px; background: #225a4f; color: white; }.results-bottom { margin-top: 70px; padding-top: 25px; border-top: 1px solid #dce2de; display: flex; justify-content: space-between; gap: 20px; color: #798583; font-size: 13px; }.results-bottom p { margin: 0; }.results-bottom a { color: #2c6559; font-weight: 700; }.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (max-width: 900px) { .results-layout { grid-template-columns: 1fr; gap: 35px; }.aside-column { position: static; }.news-grid { grid-template-columns: 1fr; } }
@media (max-width: 600px) { .shell { width: min(100% - 32px, 1200px); }.header-inner { min-height: 72px; flex-wrap: wrap; gap: 0 16px; padding-block: 12px; }.header-search { order: 3; flex-basis: 100%; margin-top: 12px; }.about-link { font-size: 11px; }.results-main { padding-top: 35px; }.pedia-result { padding: 15px 17px; }.news-heading, .results-bottom { flex-direction: column; align-items: start; }.news-heading > p { margin: 0; } }
</style>
