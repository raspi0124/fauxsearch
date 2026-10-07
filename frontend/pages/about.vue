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
                FauxSearchは、複数のLLM等を組み合わせて動作しています。
                検索クエリに応じて適切な架空の結果を生成し、
                一貫性のある「架空のインターネット」を維持しています。
              </p>
              <ul class="feature-list">
                <li>動的な検索結果生成</li>
                <li>文脈を考慮した関連記事の生成</li>
                <li>検索結果・ページに応じた画像生成</li>
              </ul>
            </div>
          </section>

          <!-- Navigation -->
          <section class="navigation-section">
            <h2>FauxSearchを体験する</h2>
            <div class="nav-buttons">
              <NuxtLink to="/" class="nav-button primary">
                検索を始める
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
        content: "インターネットの、一つの未来 | あなたも試してみませんか?",
      },
    ],
  });
</script>

<style scoped>
  .about-page {
    min-height: 100vh;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    position: relative;
    /* Local design tokens (scoped to about page) */
    --brand: #1a73e8; /* accessible blue */
    --ink: #0f172a; /* high-contrast text */
    --surface: #ffffff; /* card surface */
    --surface-2: #f8fafc; /* subtle tint */
    --outline: #e5e7eb; /* neutral outline */
  }

  .about-page::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.95) 0%,
      rgba(248, 249, 250, 0.98) 100%
    );
  }

  .header {
    border-bottom: 1px solid rgba(218, 220, 224, 0.3);
    padding: 20px 0;
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(10px);
    position: relative;
    z-index: 2;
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
    position: relative;
    z-index: 2;
  }

  .content-wrapper {
    line-height: 1.6;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(15px);
    border-radius: 16px;
    padding: 40px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.3);
  }

  .hero-section {
    text-align: center;
    margin-bottom: 60px;
    padding: 60px 0 40px;
    position: relative;
    overflow: hidden;
  }

  .hero-section::before {
    content: "";
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(
      circle,
      rgba(66, 133, 244, 0.1) 0%,
      transparent 70%
    );
    animation: pulse 4s ease-in-out infinite;
  }

  @keyframes pulse {
    0%,
    100% {
      transform: scale(1) rotate(0deg);
      opacity: 0.3;
    }
    50% {
      transform: scale(1.1) rotate(180deg);
      opacity: 0.1;
    }
  }

  .main-title {
    font-size: 3rem;
    font-weight: 300;
    color: #202124;
    margin-bottom: 24px;
    line-height: 1.2;
    position: relative;
    z-index: 1;
  }

  .subtitle {
    font-size: 1.3rem;
    color: #5f6368;
    font-weight: 400;
    position: relative;
    z-index: 1;
    opacity: 0.9;
  }

  section {
    margin-bottom: 50px;
  }

  h2 {
    font-size: 1.8rem;
    font-weight: 500;
    color: #202124;
    margin-bottom: 24px;
    position: relative;
    padding-bottom: 12px;
  }

  h2::after {
    content: "";
    position: absolute;
    bottom: 0;
    left: 0;
    width: 60px;
    height: 3px;
    background: linear-gradient(90deg, #4285f4 0%, #667eea 100%);
    border-radius: 2px;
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
    padding: 32px 24px;
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.4);
    border-radius: 16px;
    text-align: center;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    overflow: hidden;
  }

  .feature-card::before {
    content: "";
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(66, 133, 244, 0.1),
      transparent
    );
    transition: left 0.5s;
  }

  .feature-card:hover {
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
    transform: translateY(-4px);
    border-color: rgba(66, 133, 244, 0.3);
  }

  .feature-card:hover::before {
    left: 100%;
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
    margin: 40px 0;
    display: flex;
    justify-content: center;
  }

  .quote blockquote {
    /* Typography */
    font-size: 1.25rem;
    line-height: 1.8;
    font-style: normal; /* Japanese text renders clearer without faux italics */
    font-weight: 600;
    letter-spacing: 0.005em;
    color: var(--ink);

    /* Layout */
    margin: 0;
    padding: 28px 32px;
    max-width: 60ch;
    width: 100%;
    text-align: left;
    text-wrap: balance;

    /* Visuals (contrast-safe) */
    background: linear-gradient(180deg, var(--surface) 0%, var(--surface-2) 100%);
    border: 1px solid var(--outline);
    border-left: 6px solid var(--brand);
    border-radius: 12px;
    box-shadow: 0 6px 18px rgba(2, 6, 23, 0.06);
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
    background: linear-gradient(
      135deg,
      rgba(66, 133, 244, 0.08) 0%,
      rgba(102, 126, 234, 0.05) 100%
    );
    padding: 40px;
    border-radius: 16px;
    border: 1px solid rgba(66, 133, 244, 0.2);
    position: relative;
    overflow: hidden;
  }

  .academic-section::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 4px;
    height: 100%;
    background: linear-gradient(180deg, #4285f4 0%, #667eea 100%);
  }

  .nav-buttons {
    display: flex;
    gap: 20px;
    justify-content: center;
    margin-top: 30px;
  }

  .nav-button {
    padding: 14px 28px;
    border-radius: 50px;
    text-decoration: none;
    font-weight: 500;
    font-size: 15px;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    display: inline-block;
    position: relative;
    overflow: hidden;
  }

  .nav-button::before {
    content: "";
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.2),
      transparent
    );
    transition: left 0.5s;
  }

  .nav-button:hover::before {
    left: 100%;
  }

  .nav-button.primary {
    background: linear-gradient(135deg, #4285f4 0%, #667eea 100%);
    color: white;
    border: none;
  }

  .nav-button.primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(66, 133, 244, 0.4);
  }

  .nav-button.secondary {
    background: rgba(255, 255, 255, 0.9);
    color: #4285f4;
    border: 2px solid transparent;
    background-image: linear-gradient(
        rgba(255, 255, 255, 0.9),
        rgba(255, 255, 255, 0.9)
      ),
      linear-gradient(135deg, #4285f4, #667eea);
    background-origin: border-box;
    background-clip: content-box, border-box;
  }

  .nav-button.secondary:hover {
    background-image: linear-gradient(135deg, #4285f4, #667eea),
      linear-gradient(135deg, #4285f4, #667eea);
    color: white;
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(66, 133, 244, 0.3);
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

    .content-wrapper {
      padding: 30px 20px;
      margin: 0 10px;
    }

    .main-title {
      font-size: 2.2rem;
    }

    .subtitle {
      font-size: 1.1rem;
    }

    .features-grid {
      grid-template-columns: 1fr;
      gap: 20px;
    }

    .feature-card {
      padding: 24px 20px;
    }

    .nav-buttons {
      flex-direction: column;
      align-items: center;
      gap: 15px;
    }

    .nav-button {
      width: 220px;
      text-align: center;
    }

    .quote blockquote {
      font-size: 1.1rem;
      padding: 24px;
      max-width: 100%;
    }

    .academic-section {
      padding: 30px 20px;
    }
  }

  @media (max-width: 480px) {
    .content {
      padding: 20px 0;
    }

    .content-wrapper {
      padding: 24px 16px;
      margin: 0 5px;
    }

    .hero-section {
      padding: 30px 0 20px;
      margin-bottom: 40px;
    }

    .main-title {
      font-size: 1.9rem;
    }

    .subtitle {
      font-size: 1rem;
    }

    .feature-card {
      padding: 20px 16px;
    }

    .feature-icon {
      font-size: 2.5rem;
    }

    .quote blockquote {
      font-size: 1rem;
      padding: 20px;
    }

    .academic-section {
      padding: 24px 16px;
    }

    .nav-button {
      width: 100%;
      max-width: 280px;
    }
  }

  /* Accessibility preferences */
  @media (prefers-reduced-motion: reduce) {
    .hero-section::before {
      animation: none;
    }
  }

  @media (prefers-contrast: more) {
    .quote blockquote {
      border-left-width: 8px;
      box-shadow: none;
      background: var(--surface);
    }
  }
</style>
