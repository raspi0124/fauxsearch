<template>
  <div>
    <!-- Header similar to Wikipedia -->
    <div class="fauxpedia-header">
      <div class="container">
        <div class="header-content">
          <NuxtLink to="/" class="logo-link">
            <h1 class="fauxpedia-logo">Fauxpedia</h1>
          </NuxtLink>
          <div class="header-subtitle">The Free Encyclopedia</div>

          <form @submit.prevent="searchFauxpedia" class="search-form">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Fauxpediaを検索..."
              class="search-input"
            />
            <button type="submit" class="search-button">検索</button>
          </form>
        </div>
      </div>
    </div>

    <!-- Main content -->
    <div class="fauxpedia-content">
      <div class="container">
        <div v-if="loading" class="loading-state">
          <div class="loading-spinner"></div>
          <p>記事を読み込み中...</p>
        </div>

        <div v-else-if="error" class="error-state">
          <h2>記事が見つかりませんでした</h2>
          <p>{{ error }}</p>
          <NuxtLink to="/search" class="back-link">← 検索画面に戻る</NuxtLink>
        </div>

        <div v-else-if="article" class="article-content">
          <!-- Article navigation -->
          <div class="article-nav">
            <NuxtLink to="/search" class="back-link">← 検索画面に戻る</NuxtLink>
            <div class="article-tools">
              <button class="tool-button">編集</button>
              <button class="tool-button">履歴</button>
              <button class="tool-button">共有</button>
            </div>
          </div>

          <!-- Article HTML content -->
          <div v-html="article.html" class="article-body"></div>

          <!-- Footer navigation -->
          <div class="article-footer">
            <div class="footer-note">
              ⚠️
              本ページに掲載されている情報には、事実と異なる内容が含まれている場合があります。
            </div>
            <div class="footer-links">
              <NuxtLink to="/">トップ</NuxtLink>
              <NuxtLink to="/search">検索</NuxtLink>
              <span>Fauxpediaについて</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
  const route = useRoute();
  const router = useRouter();
  const config = useRuntimeConfig();

  const articleSlug = computed(() => route.params.article);
  const articleTitle = computed(() =>
    decodeURIComponent(articleSlug.value).replace(/_/g, " ")
  );

  const article = ref(null);
  const loading = ref(false);
  const error = ref("");
  const searchQuery = ref("");

  const loadArticle = async () => {
    if (!articleTitle.value) return;

    loading.value = true;
    error.value = "";

    try {
      const response = await $fetch(
        `${config.public.apiBaseUrl}/fauxpedia/${encodeURIComponent(
          articleTitle.value
        )}`,
        {
          method: "GET",
        }
      );

      article.value = response;
    } catch (err) {
      error.value = `Could not find article "${articleTitle.value}". This article may not exist in Fauxpedia.`;
      console.error("Fauxpedia article error:", err);
    } finally {
      loading.value = false;
    }
  };

  const searchFauxpedia = () => {
    if (searchQuery.value.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.value.trim())}`);
    }
  };

  // Load article on mount and when route changes
  onMounted(() => {
    loadArticle();
  });

  watch(
    () => route.params.article,
    () => {
      loadArticle();
    }
  );

  // Set page title
  useHead({
    title: computed(() =>
      article.value ? `${articleTitle.value} - Fauxpedia` : "Fauxpedia"
    ),
    meta: [
      {
        name: "description",
        content: computed(() =>
          article.value
            ? `Learn about ${articleTitle.value} on Fauxpedia`
            : "Fauxpedia - The Free Fictional Encyclopedia"
        ),
      },
    ],
  });
</script>

<style scoped>
  .container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px;
  }

  .fauxpedia-header {
    background: #f8f9fa;
    border-bottom: 1px solid #a2a9b1;
    padding: 12px 0;
  }

  .header-content {
    display: flex;
    align-items: center;
    gap: 20px;
    flex-wrap: wrap;
  }

  .logo-link {
    text-decoration: none;
    color: inherit;
  }

  .fauxpedia-logo {
    font-size: 28px;
    font-weight: 400;
    color: #000;
    margin: 0;
  }

  .header-subtitle {
    font-size: 13px;
    color: #54595d;
    font-style: italic;
    margin-left: -15px;
  }

  .search-form {
    display: flex;
    gap: 8px;
    margin-left: auto;
  }

  .search-input {
    padding: 6px 12px;
    border: 1px solid #a2a9b1;
    border-radius: 2px;
    font-size: 14px;
    width: 300px;
  }

  .search-button {
    padding: 6px 12px;
    background: #0645ad;
    color: white;
    border: none;
    border-radius: 2px;
    font-size: 14px;
    cursor: pointer;
  }

  .search-button:hover {
    background: #0b0080;
  }

  .fauxpedia-content {
    min-height: calc(100vh - 80px);
    background: white;
  }

  .loading-state {
    text-align: center;
    padding: 60px 20px;
  }

  .loading-spinner {
    width: 32px;
    height: 32px;
    border: 3px solid #f3f3f3;
    border-top: 3px solid #0645ad;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto 20px;
  }

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  .error-state {
    text-align: center;
    padding: 60px 20px;
    color: #721c24;
  }

  .error-state h2 {
    color: #721c24;
    margin-bottom: 16px;
  }

  .back-link {
    color: #0645ad;
    text-decoration: none;
  }

  .back-link:hover {
    text-decoration: underline;
  }

  .article-content {
    padding: 20px 0;
  }

  .article-nav {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 10px;
    border-bottom: 1px solid #eaecf0;
  }

  .article-tools {
    display: flex;
    gap: 8px;
  }

  .tool-button {
    padding: 4px 8px;
    border: 1px solid #a2a9b1;
    background: #f8f9fa;
    color: #222;
    font-size: 12px;
    border-radius: 2px;
    cursor: pointer;
  }

  .tool-button:hover {
    background: #e8f2ff;
    border-color: #a8d8f7;
  }

  .article-body {
    line-height: 1.6;
    font-size: 14px;
  }

  /* Override some default styles for Wikipedia-like appearance */
  .article-body :deep(h1) {
    font-size: 28px;
    font-weight: normal;
    border-bottom: 3px solid #a2a9b1;
    padding-bottom: 4px;
    margin-bottom: 16px;
  }

  .article-body :deep(h2) {
    font-size: 20px;
    font-weight: bold;
    border-bottom: 1px solid #a2a9b1;
    padding-bottom: 2px;
    margin-top: 24px;
    margin-bottom: 12px;
  }

  .article-body :deep(p) {
    margin-bottom: 12px;
  }

  .article-body :deep(img) {
    max-width: 100%;
    height: auto;
    border: 1px solid #a2a9b1;
    border-radius: 2px;
  }

  .article-footer {
    margin-top: 40px;
    padding-top: 20px;
    border-top: 1px solid #a2a9b1;
    text-align: center;
  }

  .footer-note {
    background: #fef6e7;
    border: 1px solid #fc3;
    padding: 8px 12px;
    border-radius: 2px;
    font-size: 12px;
    margin-bottom: 16px;
    color: #ac6600;
  }

  .footer-links {
    display: flex;
    justify-content: center;
    gap: 20px;
    font-size: 12px;
  }

  .footer-links a {
    color: #0645ad;
    text-decoration: none;
  }

  .footer-links a:hover {
    text-decoration: underline;
  }

  .footer-links span {
    color: #222;
    cursor: pointer;
  }

  /* Responsive design */
  @media (max-width: 768px) {
    .header-content {
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
    }

    .search-form {
      margin-left: 0;
      width: 100%;
    }

    .search-input {
      flex: 1;
      width: auto;
    }

    .article-nav {
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
    }

    .footer-links {
      flex-direction: column;
      gap: 8px;
    }
  }
</style>
