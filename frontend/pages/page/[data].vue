<template>
  <div class="article-page" :class="{ 'news-mode': pageData?.type === 'news' }">
    <header class="site-header"><div class="shell header-inner"><NuxtLink to="/" class="brand">F<span>✳</span>uxSearch</NuxtLink><NuxtLink :to="searchReturnUrl" class="back-link">← 検索結果に戻る</NuxtLink></div></header>
    <main class="shell">
      <div class="article-intro"><p class="kicker">{{ pageData?.type === 'news' ? 'FROM THE FICTIONAL PRESS' : 'A PAGE FROM ELSEWHERE' }}</p><div class="intro-row"><div><h1>{{ pageData?.title || 'ページを読み込み中' }}</h1><p class="summary">{{ pageData?.snippet }}</p></div><span class="intro-symbol" aria-hidden="true">{{ pageData?.type === 'news' ? '▤' : '↗' }}</span></div><div class="meta"><span v-if="pageData?.source">{{ pageData.source }}</span><span v-if="pageData?.pseudoUrl">{{ displayUrl(pageData.pseudoUrl) }}</span><span v-if="pageData?.publishedAt">{{ formatDate(pageData.publishedAt) }}</span></div></div>
      <div class="fiction-note"><strong>架空の記事</strong><span>このページはAIが生成したフィクションです。記載された出来事や出典は実在しない場合があります。</span></div>
      <div class="document-wrap">
        <ArticleSkeleton v-if="loading" />
        <div v-else-if="error" class="state"><h2>記事を開けませんでした</h2><p>{{ error }}</p><button @click="loadPage">再試行</button></div>
        <GeneratedDocument v-else-if="pageContent" :html="pageContent" :title="pageData?.title || '生成記事'" />
      </div>
      <div class="article-outro"><p>このページも、検索した言葉から生まれたひとつの可能性です。</p><NuxtLink :to="searchReturnUrl">ほかの結果を見る ↗</NuxtLink></div>
    </main>
  </div>
</template>

<script setup>
const route = useRoute()
const config = useRuntimeConfig()
const pageContent = ref('')
const loading = ref(true)
const error = ref('')
const pageData = ref(null)
let requestId = 0
const searchReturnUrl = computed(() => pageData.value?.query ? `/search?q=${encodeURIComponent(pageData.value.query)}` : '/')
const displayUrl = (url) => { try { return new URL(url).hostname.replace(/^www\./, '') } catch { return url || '' } }
const formatDate = (value) => { const date = new Date(value); return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' }) }
const loadPage = async () => {
  const id = ++requestId
  loading.value = true
  error.value = ''
  pageContent.value = ''
  try {
    const data = JSON.parse(decodeURIComponent(String(route.params.data || '')))
    if (!data.query || !data.title || !data.snippet || !data.pseudoUrl || !Number.isInteger(data.idx) || data.idx < 0 || data.idx > 9) throw new Error('Invalid page data')
    pageData.value = data
    const response = await $fetch(`${config.public.apiBaseUrl}/page`, { query: { data: encodeURIComponent(JSON.stringify(data)) } })
    if (id === requestId) {
      if (!response.html) throw new Error('Empty generated page')
      pageContent.value = response.html
    }
  } catch (err) {
    if (id === requestId) { error.value = '検索結果からもう一度開くか、少し時間をおいて再試行してください。'; console.error('Page load error:', err) }
  } finally { if (id === requestId) loading.value = false }
}
onMounted(loadPage)
watch(() => route.params.data, () => { if (import.meta.client) loadPage() })
useHead({ title: computed(() => pageData.value?.title ? `${pageData.value.title} - FauxSearch` : 'FauxSearch') })
</script>

<style scoped>
.article-page { min-height: 100vh; padding-bottom: 90px; background: #f1f3ef; }.article-page.news-mode { background: #f4f0e9; }.shell { width: min(1180px, calc(100% - 48px)); margin-inline: auto; }.site-header { background: #fff; border-bottom: 1px solid #e1e4dc; }.header-inner { min-height: 72px; display: flex; align-items: center; justify-content: space-between; gap: 20px; }.brand { font-size: 23px; font-weight: 800; letter-spacing: -.07em; color: #1d3443; text-decoration: none; }.brand span { color: #c77b51; font-size: .8em; }.back-link { color: #395e58; font-size: 13px; font-weight: 700; text-decoration: none; }.back-link:hover { text-decoration: underline; }.article-intro { padding: 55px 0 30px; }.kicker { margin: 0 0 18px; font: 700 10px Arial,sans-serif; letter-spacing: .17em; color: #9d6848; }.intro-row { display: flex; justify-content: space-between; gap: 25px; }.intro-row > div { max-width: 820px; }.article-intro h1 { margin: 0 0 16px; font: 700 clamp(30px, 4vw, 51px)/1.4 Georgia, "Noto Serif JP", serif; letter-spacing: -.04em; overflow-wrap: anywhere; }.summary { margin: 0; color: #5d6b6b; font-size: 15px; line-height: 1.9; }.intro-symbol { font: 74px Georgia,serif; line-height: 1; color: #a8bdb1; }.news-mode .intro-symbol { color: #c9a790; }.meta { display: flex; flex-wrap: wrap; gap: 9px 20px; margin-top: 22px; color: #788683; font-size: 12px; }.meta span + span::before { content: '•'; margin-right: 20px; }.fiction-note { display: flex; align-items: center; gap: 16px; margin: 0 0 20px; padding: 15px 19px; border-left: 3px solid #c98152; background: #fff9ef; color: #735d47; font-size: 12px; }.fiction-note strong { flex: none; color: #925636; }.document-wrap { min-height: 600px; overflow: hidden; border: 1px solid #d8e0d9; border-radius: 8px; background: white; box-shadow: 0 20px 50px rgba(37, 54, 52, .08); }.state { padding: 80px 20px; text-align: center; }.state h2 { margin: 0 0 8px; }.state p { color: #667674; }.state button { padding: 10px 18px; border: 0; border-radius: 5px; background: #24594d; color: white; }.article-outro { display: flex; justify-content: space-between; gap: 20px; padding: 25px 0; color: #6c7a78; font-size: 13px; }.article-outro p { margin: 0; }.article-outro a { color: #285e52; font-weight: 700; }
@media (max-width: 650px) { .shell { width: min(100% - 32px, 1180px); }.article-intro { padding-top: 34px; }.intro-symbol { display: none; }.fiction-note, .article-outro { align-items: start; flex-direction: column; gap: 7px; }.meta span + span::before { margin-right: 8px; } }
</style>
