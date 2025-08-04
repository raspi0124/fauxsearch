<template>
  <div class="about-page">
    <!-- Header -->
    <div class="header">
      <div class="container">
        <NuxtLink to="/" class="logo-link">
          <div class="logo">FauxSearch</div>
        </NuxtLink>
        <div class="page-title">FauxSearchについて</div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="content">
      <div class="container">
        <div class="content-wrapper">
          <!-- Hero Section -->
          <section class="hero-section">
            <h1 class="main-title">インターネットの、一つの未来</h1>
            <p class="subtitle">
              LLMが織りなす、もう一つのデジタル世界へようこそ
            </p>
          </section>

          <!-- Main Description -->
          <section class="description-section">
            <h2>このプロジェクトについて</h2>
            <div class="description-content">
              <p>
                私たちが日常的に利用しているインターネット。しかし、そこに存在する情報は本当に「真実」なのでしょうか？
                近年、生成AIの発達により、機械的に生成されたコンテンツがウェブ上に溢れ始めています。
              </p>
              <p>
                <strong>FauxSearch</strong
                >は、そんな未来のインターネットを先取りした実験的な検索エンジンです。
                ここに存在するすべての情報は、LLM（大規模言語モデル）によって生成された完全に架空のものです。
                検索結果、ニュース記事、百科事典「<strong>Fauxpedia</strong>」の項目に至るまで、
                すべてが生成AIの「想像力」によって作り出されています。
              </p>
              <p>
                このプロジェクトを通して、私は「<strong>生成コンテンツによる検索汚染</strong>」という
                現実に起こりつつある問題に光を当てたいと考えています。
                AIが生成した情報と人間が作成した情報の境界が曖昧になる未来で、
                私たちはどのように情報と向き合うべきなのでしょうか？
              </p>
            </div>
          </section>

          <!-- Features Section -->
          <section class="features-section">
            <h2>FauxSearchの世界</h2>
            <div class="features-grid">
              <div class="feature-card">
                <div class="feature-icon">🔍</div>
                <h3>FauxSearch</h3>
                <p>
                  架空のウェブサイトを検索できる検索エンジン。
                  実在しないサイトの検索結果が、まるで現実のように表示されます。
                </p>
              </div>
              <div class="feature-card">
                <div class="feature-icon">📚</div>
                <h3>Fauxpedia</h3>
                <p>
                  AI生成の百科事典。存在しない人物、場所、概念について、
                  まるで事実のような詳細な記事を読むことができます。
                </p>
              </div>
              <div class="feature-card">
                <div class="feature-icon">📰</div>
                <h3>フェイクニュース</h3>
                <p>
                  完全に架空のニュース記事。現実と見分けがつかないほど
                  精巧に作られた「もう一つの現実」を体験できます。
                </p>
              </div>
            </div>
          </section>

          <!-- Reflection Section -->
          <section class="reflection-section">
            <h2>なぜこのプロジェクトを作ったのか</h2>
            <div class="reflection-content">
              <p>
                現在のインターネットは、AI生成コンテンツの急激な増加により大きな変化を迎えています。
                検索結果の質の低下、事実と虚構の境界線の曖昧化、情報の信頼性の問題など、
                多くの課題が浮上しています。
              </p>
              <p>
                FauxSearchは、これらの問題を「体験可能な形」で提示する試みです。
                完全に架空の世界を楽しみながらも、同時に現実世界で起こりつつある
                「情報の質の変化」について考えるきっかけを提供したいと思います。
              </p>
              <div class="quote">
                <blockquote>
                  「真実と虚構の境界が曖昧になる時代に、私たちはどのように情報と向き合うべきか」
                </blockquote>
              </div>
              <p>
                この問いに対する答えは一つではありません。しかし、問題を認識し、
                批判的に思考することから始まる対話こそが、より良い情報社会への第一歩だと信じています。
              </p>
            </div>
          </section>

          <!-- Technical Section -->
          <section class="technical-section">
            <h2>技術的な仕組み</h2>
            <div class="technical-content">
              <p>
                FauxSearchは、複数のLLMを組み合わせて動作しています。
                検索クエリに応じて適切な架空の結果を生成し、
                一貫性のある「架空のインターネット」を維持しています。
              </p>
              <ul class="feature-list">
                <li>動的な検索結果生成</li>
                <li>文脈を考慮した関連記事の生成</li>
                <li>一貫性のある架空の人物・場所・出来事の管理</li>
                <li>リアルタイムでの「架空ニュース」配信</li>
              </ul>
            </div>
          </section>

          <!-- Academic Section -->
          <section class="academic-section">
            <h2>制作背景</h2>
            <div class="academic-content">
              <p>
                本プロジェクトは、<strong>筑波大学情報学群知識情報・図書館学類</strong>の
                講義「<strong>メディアアート</strong>」の作品として制作されました。
              </p>
              <p>
                デジタル技術と芸術表現の融合、そして社会的な問題提起としてのアートの可能性を探求する
                - そんな
                「メディアアート」の理念に沿い、現代社会が直面する情報問題を
                インタラクティブな体験として表現することを目指しました。
              </p>
            </div>
          </section>

          <!-- Navigation -->
          <section class="navigation-section">
            <h2>FauxSearchを体験する</h2>
            <div class="nav-buttons">
              <NuxtLink to="/" class="nav-button primary">
                検索を始める
              </NuxtLink>
              <NuxtLink to="/search?q=人工知能" class="nav-button secondary">
                サンプル検索を試す
              </NuxtLink>
            </div>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
  // Set page meta
  useHead({
    title: "FauxSearchについて | FauxSearch",
    meta: [
      {
        name: "description",
        content:
          "FauxSearchは、LLMによって作り上げられた完全に架空なインターネットの世界です。生成コンテンツによる検索汚染問題にフォーカスを当てた実験的なプロジェクトです。",
      },
    ],
  });
</script>

<style scoped>
  .about-page {
    min-height: 100vh;
    background: #fff;
  }

  .header {
    border-bottom: 1px solid #dadce0;
    padding: 20px 0;
    background: #fff;
  }

  .container {
    max-width: 800px;
    margin: 0 auto;
    padding: 0 20px;
  }

  .header .container {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .logo-link {
    text-decoration: none;
  }

  .logo {
    font-size: 24px;
    font-weight: 400;
    color: #4285f4;
  }

  .page-title {
    font-size: 20px;
    color: #5f6368;
    font-weight: 400;
  }

  .content {
    padding: 40px 0;
  }

  .content-wrapper {
    line-height: 1.6;
  }

  .hero-section {
    text-align: center;
    margin-bottom: 60px;
    padding: 40px 0;
  }

  .main-title {
    font-size: 2.5rem;
    font-weight: 300;
    color: #202124;
    margin-bottom: 16px;
    line-height: 1.2;
  }

  .subtitle {
    font-size: 1.2rem;
    color: #5f6368;
    font-weight: 300;
  }

  section {
    margin-bottom: 50px;
  }

  h2 {
    font-size: 1.8rem;
    font-weight: 400;
    color: #202124;
    margin-bottom: 24px;
    border-bottom: 2px solid #4285f4;
    padding-bottom: 8px;
  }

  .description-content p,
  .reflection-content p,
  .technical-content p,
  .academic-content p {
    margin-bottom: 20px;
    color: #3c4043;
    font-size: 16px;
  }

  .features-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 30px;
    margin-top: 30px;
  }

  .feature-card {
    padding: 30px;
    border: 1px solid #dadce0;
    border-radius: 8px;
    text-align: center;
    transition: box-shadow 0.2s, transform 0.2s;
  }

  .feature-card:hover {
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
  }

  .feature-icon {
    font-size: 3rem;
    margin-bottom: 16px;
  }

  .feature-card h3 {
    font-size: 1.3rem;
    font-weight: 500;
    color: #202124;
    margin-bottom: 12px;
  }

  .feature-card p {
    color: #5f6368;
    font-size: 14px;
    line-height: 1.5;
  }

  .quote {
    margin: 30px 0;
    text-align: center;
  }

  .quote blockquote {
    font-size: 1.2rem;
    font-style: italic;
    color: #4285f4;
    padding: 20px;
    border-left: 4px solid #4285f4;
    background: #f8f9fa;
    margin: 0;
  }

  .feature-list {
    list-style: none;
    padding: 0;
    margin-top: 20px;
  }

  .feature-list li {
    padding: 8px 0;
    padding-left: 24px;
    position: relative;
    color: #3c4043;
  }

  .feature-list li:before {
    content: "✓";
    position: absolute;
    left: 0;
    color: #4285f4;
    font-weight: bold;
  }

  .academic-section {
    background: #f8f9fa;
    padding: 30px;
    border-radius: 8px;
    border-left: 4px solid #4285f4;
  }

  .nav-buttons {
    display: flex;
    gap: 20px;
    justify-content: center;
    margin-top: 30px;
  }

  .nav-button {
    padding: 12px 24px;
    border-radius: 24px;
    text-decoration: none;
    font-weight: 500;
    font-size: 14px;
    transition: all 0.2s;
    display: inline-block;
  }

  .nav-button.primary {
    background: #4285f4;
    color: white;
  }

  .nav-button.primary:hover {
    background: #3367d6;
    box-shadow: 0 2px 4px rgba(66, 133, 244, 0.3);
  }

  .nav-button.secondary {
    background: transparent;
    color: #4285f4;
    border: 1px solid #4285f4;
  }

  .nav-button.secondary:hover {
    background: #4285f4;
    color: white;
  }

  /* Responsive Design */
  @media (max-width: 768px) {
    .container {
      padding: 0 15px;
    }

    .header .container {
      flex-direction: column;
      gap: 10px;
      text-align: center;
    }

    .main-title {
      font-size: 2rem;
    }

    .subtitle {
      font-size: 1rem;
    }

    .features-grid {
      grid-template-columns: 1fr;
      gap: 20px;
    }

    .nav-buttons {
      flex-direction: column;
      align-items: center;
    }

    .nav-button {
      width: 200px;
      text-align: center;
    }

    .quote blockquote {
      font-size: 1rem;
      padding: 15px;
    }
  }

  @media (max-width: 480px) {
    .content {
      padding: 20px 0;
    }

    .hero-section {
      padding: 20px 0;
      margin-bottom: 40px;
    }

    .main-title {
      font-size: 1.8rem;
    }

    .feature-card {
      padding: 20px;
    }

    .academic-section {
      padding: 20px;
    }
  }
</style>
