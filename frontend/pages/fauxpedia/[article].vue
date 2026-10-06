<template>
  <div class="pedia-page">
    <header class="pedia-header"><div class="shell header-inner"><NuxtLink to="/" class="pedia-brand"><span class="brand-mark">✳</span><span>Fauxpedia<small>THE FICTIONAL ENCYCLOPEDIA</small></span></NuxtLink><form class="pedia-search" role="search" @submit.prevent="searchFauxpedia"><label for="pedia-query" class="sr-only">百科事典を検索</label><input id="pedia-query" v-model="searchQuery" type="search" placeholder="別の項目を探す"><button type="submit">検索</button></form><NuxtLink to="/" class="home-link">FauxSearch ↗</NuxtLink></div></header>
    <main class="shell">
      <div class="breadcrumbs"><NuxtLink to="/">ホーム</NuxtLink><span>/</span><NuxtLink :to="searchReturnUrl">検索結果</NuxtLink><span>/</span><span>{{ articleTitle }}</span></div>
      <div class="article-heading"><p class="eyebrow">FAUXPEDIA / ENTRY</p><h1>{{ articleTitle }}</h1><p>架空の世界を記録する百科事典。その項目を読んでいます。</p><div class="heading-rule"></div></div>
      <div class="reading-layout"><aside class="reading-rail"><div class="rail-box"><p class="rail-label">この項目について</p><p>本文、年表、出典まで、AIが生成したフィクションです。</p><button type="button" @click="copyLink">{{ copied ? 'リンクをコピーしました' : 'ページのリンクをコピー ↗' }}</button></div><div class="rail-index"><span>01</span> 概要と背景<br><span>02</span> 詳細と関連事項<br><span>03</span> 参考情報</div></aside>
        <div class="article-column"><div class="fiction-note"><strong>フィクションの項目</strong><span>記載された人物・場所・出典が実在するとは限りません。内容を現実の調査に利用しないでください。</span></div><div class="document-wrap"><FauxpediaSkeleton v-if="loading" /><div v-else-if="error" class="state"><h2>項目を読み込めませんでした</h2><p>{{ error }}</p><button @click="loadArticle">再試行</button></div><GeneratedDocument v-else-if="article?.html" :html="article.html" :title="`${articleTitle} - Fauxpedia`" /></div></div>
      </div>
      <div class="footer-explore"><div><p class="eyebrow">KEEP EXPLORING</p><h2>この言葉から、別の景色へ。</h2></div><NuxtLink :to="searchReturnUrl">「{{ articleTitle }}」を検索する ↗</NuxtLink></div>
    </main>
  </div>
</template>

<script setup>
const route = useRoute()
const router = useRouter()
const config = useRuntimeConfig()
const articleTitle = computed(() => String(route.params.article || '').replace(/_/g, ' '))
const searchReturnUrl = computed(() => `/search?q=${encodeURIComponent(articleTitle.value)}`)
const article = ref(null)
const loading = ref(true)
const error = ref('')
const searchQuery = ref('')
const copied = ref(false)
let requestId = 0
const loadArticle = async () => {
  const id = ++requestId
  loading.value = true
  error.value = ''
  article.value = null
  try {
    const response = await $fetch(`${config.public.apiBaseUrl}/fauxpedia/${encodeURIComponent(articleTitle.value)}`)
    if (id === requestId) {
      if (!response.html) throw new Error('Empty article')
      article.value = response
    }
  } catch (err) {
    if (id === requestId) { error.value = '少し時間をおいて再試行してください。'; console.error('Fauxpedia article error:', err) }
  } finally { if (id === requestId) loading.value = false }
}
const searchFauxpedia = () => { if (searchQuery.value.trim()) router.push(`/search?q=${encodeURIComponent(searchQuery.value.trim())}`) }
const copyLink = async () => { try { await navigator.clipboard.writeText(window.location.href); copied.value = true; setTimeout(() => { copied.value = false }, 2500) } catch { copied.value = false } }
onMounted(loadArticle)
watch(() => route.params.article, () => { if (import.meta.client) loadArticle() })
useHead({ title: computed(() => `${articleTitle.value} - Fauxpedia`), meta: [{ name: 'description', content: computed(() => `${articleTitle.value}の架空の百科事典項目。AIが生成したフィクションです。`) }] })
</script>

<style scoped>
.pedia-page { min-height: 100vh; padding-bottom: 80px; background: #f8f6ef; color: #24313a; }.shell { width: min(1240px, calc(100% - 48px)); margin-inline: auto; }.pedia-header { background: #fffdfa; border-bottom: 1px solid #d8d8ce; }.header-inner { min-height: 92px; display: flex; align-items: center; gap: 30px; }.pedia-brand { display: flex; align-items: center; gap: 9px; color: #253c50; text-decoration: none; font: 700 29px Georgia,serif; }.brand-mark { font: 39px Georgia,serif; line-height: 1; color: #9b694c; }.pedia-brand small { display: block; font: 700 8px Arial,sans-serif; letter-spacing: .16em; color: #85908b; margin-top: -4px; }.pedia-search { display: flex; width: min(420px, 38vw); height: 41px; margin-left: auto; border: 1px solid #cbd3ce; background: white; }.pedia-search input { min-width: 0; flex: 1; border: 0; outline: 0; padding: 0 13px; font-size: 13px; }.pedia-search button { border: 0; padding: 0 19px; background: #244b58; color: white; font-size: 12px; font-weight: 700; }.home-link { color: #45616b; font-size: 12px; font-weight: 700; white-space: nowrap; }.breadcrumbs { display: flex; flex-wrap: wrap; gap: 11px; padding-top: 27px; color: #82908b; font-size: 11px; }.breadcrumbs a { color: #56736d; }.article-heading { padding: 35px 0 26px; }.eyebrow { color: #9d7155; letter-spacing: .16em; font: 700 10px Arial,sans-serif; }.article-heading h1 { margin: 10px 0 8px; font: 700 clamp(35px, 4.4vw, 58px)/1.3 Georgia, "Noto Serif JP", serif; letter-spacing: -.04em; }.article-heading > p:not(.eyebrow) { margin: 0; color: #72817c; font-size: 13px; }.heading-rule { width: 100%; height: 5px; margin-top: 29px; border-top: 1px solid #9cae9f; border-bottom: 1px solid #d0d8cc; }.reading-layout { display: grid; grid-template-columns: 210px minmax(0, 1fr); gap: 45px; align-items: start; }.reading-rail { position: sticky; top: 22px; padding-top: 18px; }.rail-box { padding: 22px; border: 1px solid #d7ddd3; background: #edf0e7; }.rail-label { margin: 0 0 12px; font-weight: 700; font-size: 13px; }.rail-box p:not(.rail-label) { margin: 0 0 17px; color: #68796b; font-size: 12px; line-height: 1.8; }.rail-box button { border: 0; border-bottom: 1px solid #3c665d; padding: 0 0 3px; background: transparent; color: #3c665d; font-size: 11px; font-weight: 700; text-align: left; }.rail-index { padding: 23px 6px; color: #7c8981; font-size: 11px; line-height: 3; }.rail-index span { margin-right: 6px; color: #bd8d68; }.fiction-note { display: flex; gap: 13px; padding: 13px 16px; margin-bottom: 16px; border-left: 3px solid #be8659; background: #fff5e8; color: #735c48; font-size: 12px; }.fiction-note strong { flex: none; }.document-wrap { min-height: 600px; border: 1px solid #d6ddd4; background: white; box-shadow: 0 18px 38px rgba(50,59,47,.06); overflow: hidden; }.state { text-align: center; padding: 80px 20px; }.state h2 { margin: 0 0 8px; }.state p { color: #788681; }.state button { border: 0; padding: 10px 18px; background: #245463; color: white; }.footer-explore { display: flex; justify-content: space-between; align-items: end; gap: 25px; margin-top: 70px; padding-top: 25px; border-top: 1px solid #ccd6cb; }.footer-explore h2 { margin: 8px 0 0; font: 700 27px Georgia, "Noto Serif JP", serif; }.footer-explore a { color: #37695b; font-size: 13px; font-weight: 700; }.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (max-width: 850px) { .reading-layout { grid-template-columns: 1fr; gap: 15px; }.reading-rail { position: static; padding: 0; }.rail-box { display: flex; align-items: center; gap: 15px; }.rail-box p:not(.rail-label) { margin: 0; }.rail-box button { flex: none; }.rail-index { display: none; } }
@media (max-width: 650px) { .shell { width: min(100% - 32px, 1240px); }.header-inner { flex-wrap: wrap; gap: 10px; padding: 13px 0; }.pedia-brand { font-size: 25px; }.pedia-search { order: 3; width: 100%; }.home-link { margin-left: auto; }.article-heading { padding-top: 25px; }.rail-box, .fiction-note, .footer-explore { align-items: start; flex-direction: column; }.rail-box p:not(.rail-label) { margin: 0; } }
</style>
