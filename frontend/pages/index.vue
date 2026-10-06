<template>
  <div class="home">
    <header class="topbar shell">
      <NuxtLink to="/" class="brand" aria-label="FauxSearch ホーム">F<span class="brand-star">✳</span>uxSearch</NuxtLink>
      <nav aria-label="メインナビゲーション">
        <a href="#explore">この世界を探る</a>
        <NuxtLink to="/about">この作品について <span aria-hidden="true">↗</span></NuxtLink>
      </nav>
    </header>

    <main>
      <section class="hero shell" aria-labelledby="hero-title">
        <div class="hero-copy">
          <p class="eyebrow"><span class="live-dot"></span> AN EXPERIMENTAL SEARCH ENGINE</p>
          <h1 id="hero-title">まだ存在しない<br><em>世界</em>を、検索する。</h1>
          <p class="lead">ひとつの言葉から、架空のサイト、ニュース、百科事典が広がります。AIが描く「もうひとつのインターネット」を旅してみてください。</p>
          <form class="hero-search" role="search" @submit.prevent="performSearch">
            <label class="sr-only" for="home-query">検索キーワード</label>
            <span aria-hidden="true" class="search-icon">⌕</span>
            <input id="home-query" v-model="query" type="search" placeholder="気になる言葉を入力" autocomplete="off" autofocus>
            <button type="submit" :disabled="!query.trim()">探索する <span aria-hidden="true">↗</span></button>
          </form>
          <div class="suggestions">
            <span>たとえば</span>
            <button v-for="topic in suggestions" :key="topic" type="button" @click="searchFor(topic)">{{ topic }} <span aria-hidden="true">↗</span></button>
          </div>
        </div>
        <div class="hero-art" aria-hidden="true">
          <div class="orbit orbit-one"></div><div class="orbit orbit-two"></div>
          <div class="planet"><span>?</span></div>
          <div class="art-label label-one">PAGE 001 / UNKNOWN</div>
          <div class="art-label label-two">A WORLD YET TO BE FOUND</div>
          <div class="art-cross">✳</div>
        </div>
      </section>

      <section id="explore" class="explore shell" aria-labelledby="explore-title">
        <div class="section-heading"><div><p class="eyebrow">THREE WAYS TO WANDER</p><h2 id="explore-title">検索の、その先へ。</h2></div><p>同じ言葉から、違う種類の「もっともらしさ」が生まれます。</p></div>
        <div class="explore-grid">
          <article class="feature feature-search"><span class="feature-number">01 / SEARCH</span><span class="feature-symbol" aria-hidden="true">⌕</span><h3>検索結果</h3><p>見慣れた結果一覧に、聞いたことのない団体や出来事が並びます。気になった先へ進んでみましょう。</p><button type="button" @click="searchFor('存在しない都市')">検索してみる <span aria-hidden="true">↗</span></button></article>
          <article class="feature feature-news"><span class="feature-number">02 / NEWS</span><span class="feature-symbol" aria-hidden="true">▤</span><h3>ニュース</h3><p>ひとつの話題が、異なる媒体の見出しになります。ニュースタブで語り口の違いを比べられます。</p><button type="button" @click="searchFor('未来の交通')">話題を探す <span aria-hidden="true">↗</span></button></article>
          <article class="feature feature-pedia"><span class="feature-number">03 / FAUXPEDIA</span><span class="feature-symbol" aria-hidden="true">✳</span><h3>Fauxpedia</h3><p>架空の人物、場所、概念が百科事典の項目になります。細部まで整った説明ほど、立ち止まって読みたくなります。</p><button type="button" @click="searchFor('架空の発明')">項目を探す <span aria-hidden="true">↗</span></button></article>
        </div>
      </section>
      <section class="closing"><div class="shell closing-inner"><p class="eyebrow">A QUESTION TO TAKE WITH YOU</p><h2>「本当らしい」は、<br>「本当」だろうか。</h2><p>この作品が作るのはフィクションです。その違和感を、普段の検索にも持ち帰ってみてください。</p><NuxtLink to="/about">プロジェクトの背景を読む <span aria-hidden="true">↗</span></NuxtLink></div></section>
    </main>
    <footer class="footer shell"><span>© FauxSearch / An imagined internet</span><a href="https://github.com/raspi0124/fauxsearch" target="_blank" rel="noopener noreferrer">GitHub ↗</a></footer>
  </div>
</template>

<script setup>
const query = ref('')
const router = useRouter()
const suggestions = ['月の図書館', '記憶を売る市場', '水中都市']
const searchFor = (value) => router.push(`/search?q=${encodeURIComponent(value)}`)
const performSearch = () => { if (query.value.trim()) searchFor(query.value.trim()) }
useHead({ title: 'FauxSearch | まだ存在しない世界を、検索する', meta: [{ name: 'description', content: 'AIが描く架空の検索結果、ニュース、百科事典を探索する実験的な検索エンジン。' }] })
</script>

<style scoped>
.home { background: #f6f4ed; overflow: hidden; }
.shell { width: min(1240px, calc(100% - 64px)); margin-inline: auto; }
.topbar { display: flex; justify-content: space-between; align-items: center; min-height: 86px; gap: 20px; }
.brand { font-weight: 800; font-size: 23px; letter-spacing: -.07em; text-decoration: none; color: #172a3c; }
.brand-star { color: #d17a37; font-size: .8em; margin-inline: 1px; }
.topbar nav { display: flex; gap: 34px; align-items: center; }
.topbar nav a, .footer a { font-size: 13px; font-weight: 700; text-decoration: none; }
.topbar nav a:hover, .footer a:hover { text-decoration: underline; }
.hero { min-height: 670px; display: grid; grid-template-columns: 1.03fr .97fr; align-items: center; gap: 30px; padding-block: 54px 86px; }
.hero-copy { position: relative; z-index: 1; }
.eyebrow { margin: 0 0 24px; font: 700 11px/1.4 Arial, sans-serif; letter-spacing: .17em; color: #ad6030; }
.live-dot { display: inline-block; width: 7px; height: 7px; margin-right: 9px; border-radius: 50%; background: #d78041; }
h1, h2, h3, p { margin-top: 0; }
h1, h2 { font-family: Georgia, "Noto Serif JP", serif; letter-spacing: -.05em; }
h1 { color: #172a3c; font-size: clamp(49px, 5.5vw, 82px); line-height: 1.22; font-weight: 700; margin-bottom: 28px; white-space: nowrap; }
h1 em { color: #bc7044; font-style: normal; }
.lead { max-width: 590px; color: #52616a; font-size: 16px; line-height: 2; margin-bottom: 34px; }
.hero-search { max-width: 650px; min-height: 70px; display: flex; align-items: center; gap: 14px; padding: 8px; border: 1px solid #d8d6cc; border-radius: 12px; background: #fff; box-shadow: 0 14px 35px rgba(34, 45, 51, .1); }
.search-icon { font-size: 32px; line-height: 1; color: #a87252; padding-left: 15px; }
.hero-search input { flex: 1; min-width: 0; border: 0; outline: 0; font-size: 16px; color: #172a3c; }
.hero-search button { min-width: 132px; align-self: stretch; border: 0; border-radius: 8px; background: #182e40; color: white; font-weight: 700; }
.hero-search button:hover:not(:disabled) { background: #294a60; }
.hero-search button:disabled { opacity: .55; cursor: not-allowed; }
.suggestions { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-top: 18px; color: #747e7d; font-size: 12px; }
.suggestions button { border: 1px solid #d9d9d1; border-radius: 20px; padding: 6px 12px; background: transparent; color: #365168; font-size: 12px; }
.suggestions button:hover { background: white; }
.hero-art { height: 535px; position: relative; display: grid; place-items: center; }
.orbit { position: absolute; border: 1px solid rgba(34, 61, 75, .2); border-radius: 50%; transform: rotate(-23deg); }
.orbit-one { width: 95%; height: 53%; }.orbit-two { width: 72%; height: 90%; transform: rotate(29deg); }
.planet { width: min(390px, 75%); aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center; background: radial-gradient(circle at 35% 25%, #e9c4a3, #c78557 39%, #975439 70%, #533b3b); box-shadow: inset -24px -30px 65px rgba(46, 29, 36, .28), 35px 45px 80px rgba(63, 54, 45, .22); transform: rotate(-12deg); }
.planet::after { content: ''; width: 83%; height: 18%; position: absolute; border-top: 2px solid rgba(255,255,255,.34); border-bottom: 2px solid rgba(255,255,255,.22); border-radius: 50%; transform: rotate(-25deg); }
.planet span { font: 160px Georgia, serif; color: rgba(255, 245, 226, .8); text-shadow: 8px 9px 20px rgba(72, 33, 26, .23); }
.art-label { position: absolute; font: 700 10px Arial,sans-serif; letter-spacing: .19em; color: #6c797c; }.label-one { top: 9%; left: 4%; }.label-two { bottom: 5%; right: 0; }.art-cross { position: absolute; top: 12%; right: 11%; color: #bd754c; font-size: 48px; }
.explore { padding-block: 84px 110px; border-top: 1px solid #dcded7; }
.section-heading { display: flex; justify-content: space-between; gap: 30px; align-items: end; margin-bottom: 36px; }.section-heading .eyebrow { margin-bottom: 12px; }.section-heading h2 { margin: 0; font-size: clamp(35px, 4vw, 52px); }.section-heading > p { max-width: 310px; color: #687575; line-height: 1.8; }
.explore-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }.feature { min-height: 320px; padding: 28px; display: flex; flex-direction: column; border-radius: 8px; }.feature-search { background: #e5ebe7; }.feature-news { background: #e8e4dc; }.feature-pedia { background: #ece4df; }.feature-number { font: 700 11px Arial,sans-serif; letter-spacing: .12em; }.feature-symbol { margin: 25px 0 7px; font: 60px Georgia,serif; line-height: 1; }.feature h3 { font-size: 22px; margin-bottom: 8px; }.feature p { font-size: 13px; line-height: 1.8; color: #4f5e63; }.feature button { align-self: flex-start; margin-top: auto; border: 0; border-bottom: 1px solid currentColor; padding: 0 0 4px; background: transparent; font-weight: 700; font-size: 13px; color: #213c4d; }
.closing { background: #193044; color: #f5f1e8; }.closing-inner { padding-block: 85px 90px; }.closing .eyebrow { color: #e4a777; }.closing h2 { font-size: clamp(38px, 5vw, 62px); line-height: 1.4; margin-bottom: 20px; }.closing p:not(.eyebrow) { color: #c8d4d6; max-width: 520px; line-height: 1.9; }.closing a { display: inline-block; color: #f3d2ae; margin-top: 12px; font-weight: 700; text-decoration-thickness: 1px; text-underline-offset: 5px; }.footer { display: flex; justify-content: space-between; gap: 15px; padding-block: 30px 95px; font-size: 12px; color: #647274; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (max-width: 900px) { .hero { grid-template-columns: 1fr; padding-top: 70px; }.hero-art { height: 310px; grid-row: 1; opacity: .8; }.planet { width: 250px; }.planet span { font-size: 105px; }.explore-grid { grid-template-columns: 1fr; }.feature { min-height: 230px; }.section-heading { align-items: start; flex-direction: column; } }
@media (max-width: 600px) { .shell { width: min(100% - 32px, 1240px); }.topbar { min-height: 70px; }.topbar nav { gap: 12px; }.topbar nav a:first-child { display: none; }.hero { padding-top: 28px; gap: 0; }.hero-art { height: 230px; }.planet { width: 190px; }.planet span { font-size: 80px; } h1 { white-space: normal; font-size: clamp(30px, 9vw, 44px); }.lead { font-size: 14px; }.hero-search { min-height: 60px; }.hero-search button { min-width: 92px; font-size: 12px; }.search-icon { padding-left: 7px; }.explore { padding-block: 60px; }.footer { padding-bottom: 35px; } }
</style>
