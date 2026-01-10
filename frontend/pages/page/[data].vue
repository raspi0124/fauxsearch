<template>
  <div>
    <!-- Navigation Header -->
    <div style="border-bottom: 1px solid #dadce0; padding: 10px 0">
      <div class="container">
        <div style="display: flex; align-items: center; gap: 20px">
          <NuxtLink to="/" style="text-decoration: none">
            <div style="font-size: 24px; font-weight: 400; color: #4285f4">
              FauxSearch
            </div>
          </NuxtLink>

          <NuxtLink
            :to="searchReturnUrl"
            style="color: #1a0dab; font-size: 14px"
          >
            ← 検索結果に戻る
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- Page Content -->
    <div class="page-content">
      <ArticleSkeleton v-if="loading" />

      <div
        v-else-if="error"
        style="text-align: center; padding: 50px; color: #d93025"
      >
        {{ error }}
        <br /><br />
        <button @click="loadPage" class="search-button">再試行</button>
      </div>

      <div v-else v-html="pageContent" @click="handleLinkClick"></div>
    </div>
  </div>
</template>

<script setup>
  const route = useRoute();
  const router = useRouter();
  const config = useRuntimeConfig();

  const pageContent = ref("");
  const loading = ref(true);
  const error = ref("");
  const pageData = ref(null);

  // Compute search return URL based on decoded data
  const searchReturnUrl = computed(() => {
    if (pageData.value?.query) {
      return `/search?q=${encodeURIComponent(pageData.value.query)}`;
    }
    return "/search";
  });

  const handleLinkClick = (event) => {
    // Check if the clicked element is a link
    const link = event.target.closest('a');
    if (!link) return;
    
    const href = link.getAttribute('href');
    if (!href) return;
    
    // Only handle internal FauxSearch links (starting with /page/)
    if (href.startsWith('/page/')) {
      event.preventDefault();
      router.push(href);
    }
    // Let external links and other internal links work normally
  };

  const loadPage = async () => {
    console.log('🎯 loadPage function called');
    
    const encodedData = route.params.data;
    console.log('📂 Encoded data from route:', encodedData);

    if (!encodedData) {
      console.log('❌ No encoded data found');
      error.value = "無効なページリクエストです";
      loading.value = false;
      return;
    }

    // Decode the URL-encoded JSON data to get page information
    try {
      const decodedString = decodeURIComponent(encodedData);
      pageData.value = JSON.parse(decodedString);
      console.log('✅ Successfully decoded page data:', pageData.value);
    } catch (decodeError) {
      console.log('❌ Error decoding page data:', decodeError);
      error.value =
        "無効なページデータです。検索結果ページから再度アクセスしてください。";
      loading.value = false;
      return;
    }

    // Validate required fields
    if (
      !pageData.value.query ||
      !pageData.value.title ||
      !pageData.value.snippet
    ) {
      console.log('❌ Invalid page data fields');
      error.value =
        "不完全なページデータです。検索結果ページから再度アクセスしてください。";
      loading.value = false;
      return;
    }

    loading.value = true;
    error.value = "";
    console.log('🚀 Starting API call to backend');

    try {
      // Encode the data for the backend API call (URL-encoded)
      const encodedData = encodeURIComponent(JSON.stringify(pageData.value));
      const apiUrl = `${config.public.apiBaseUrl}/page?data=${encodedData}`;
      console.log('🌐 Making API call to:', apiUrl);

      const response = await $fetch(apiUrl, {
        method: "GET",
      });

      console.log('✅ API response received:', typeof response, Object.keys(response || {}));
      
      const html = response.html || "";
      console.log('📄 HTML received from API (already processed on backend):', html.substring(0, 500) + '...');
      console.log('📏 HTML length:', html.length);
      
      pageContent.value = html;
      console.log('✅ Page content loaded successfully');
    } catch (err) {
      console.log('❌ API call failed:', err);
      error.value = "エラーが発生しました。もう一度お試しください。";
      console.error("Page load error:", err);
    } finally {
      loading.value = false;
      console.log('🏁 loadPage function completed');
    }
  };

  // Set page title based on decoded data
  useHead({
    title: computed(() => {
      if (pageData.value?.title) {
        return `${pageData.value.title} - FauxSearch`;
      }
      return "FauxSearch";
    }),
  });

  // Note: Link processing is now done on the backend for better reliability

  // Load page on component mount
  onMounted(() => {
    console.log('🎯 Component mounted, loading page...');
    loadPage();
  });

  // Also try to run immediately in case onMounted isn't working
  console.log('📋 Vue script setup is running');
  
  // Check if we're on client side
  if (process.client) {
    console.log('🌐 Running on client side');
    // Try immediate execution as backup
    setTimeout(() => {
      if (loading.value && !pageContent.value) {
        console.log('⚡ Fallback: calling loadPage from setTimeout');
        loadPage();
      }
    }, 1000);
  }

</script>

<style scoped>
  .container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px;
  }

  .page-content {
    min-height: calc(100vh - 80px);
    width: 100%;
    margin: 0 auto;
    background: #fff;
    border-radius: 12px;
    box-shadow: 0 2px 12px rgba(0,0,0,0.08);
    margin-top: 20px;
    margin-bottom: 40px;
    overflow: hidden;
    border: 1px solid #e8eaed;
  }

  .search-button {
    background: #4285f4;
    color: white;
    border: none;
    padding: 12px 24px;
    border-radius: 6px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
    transition: all 0.2s ease;
    box-shadow: 0 1px 3px rgba(0,0,0,0.12);
  }

  .search-button:hover {
    background: #3367d6;
    box-shadow: 0 2px 6px rgba(0,0,0,0.18);
    transform: translateY(-1px);
  }

  /* Global styles for generated content */
  :deep(.page-content) {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    line-height: 1.7;
    color: #202124;
  }

  :deep(.page-content h1) {
    font-size: 2.25rem;
    font-weight: 700;
    color: #1a1a1a;
    margin: 0 0 1.5rem 0;
    line-height: 1.2;
    padding: 2rem 2rem 0 2rem;
  }

  :deep(.page-content h2) {
    font-size: 1.75rem;
    font-weight: 600;
    color: #1a1a1a;
    margin: 2rem 0 1rem 0;
    line-height: 1.3;
    padding: 0 2rem;
  }

  :deep(.page-content h3) {
    font-size: 1.375rem;
    font-weight: 600;
    color: #1a1a1a;
    margin: 1.5rem 0 0.75rem 0;
    line-height: 1.4;
    padding: 0 2rem;
  }

  :deep(.page-content p) {
    font-size: 1rem;
    margin: 0 0 1.25rem 0;
    color: #3c4043;
    padding: 0 2rem;
  }

  :deep(.page-content img) {
    max-width: 100%;
    height: auto;
    border-radius: 8px;
    margin: 1.5rem 0;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    display: block;
  }

  :deep(.page-content a) {
    color: #4285f4;
    text-decoration: none;
    font-weight: 500;
    transition: color 0.2s ease;
  }

  :deep(.page-content a:hover) {
    color: #3367d6;
    text-decoration: underline;
  }

  :deep(.page-content ul), 
  :deep(.page-content ol) {
    margin: 1rem 0;
    padding: 0 2rem 0 3rem;
  }

  :deep(.page-content li) {
    margin: 0.5rem 0;
    line-height: 1.6;
  }

  :deep(.page-content blockquote) {
    border-left: 4px solid #4285f4;
    margin: 1.5rem 0;
    padding: 1rem 0 1rem 1.5rem;
    background: #f8f9fa;
    font-style: italic;
    color: #5f6368;
  }

  :deep(.page-content code) {
    background: #f1f3f4;
    padding: 0.2rem 0.4rem;
    border-radius: 4px;
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    font-size: 0.875rem;
    color: #d73a49;
  }

  :deep(.page-content pre) {
    background: #f8f9fa;
    border: 1px solid #e8eaed;
    border-radius: 8px;
    padding: 1rem;
    margin: 1.5rem 0;
    overflow-x: auto;
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  }

  :deep(.page-content table) {
    width: 100%;
    border-collapse: collapse;
    margin: 1.5rem 0;
    background: #fff;
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  }

  :deep(.page-content th),
  :deep(.page-content td) {
    padding: 0.75rem 1rem;
    text-align: left;
    border-bottom: 1px solid #e8eaed;
  }

  :deep(.page-content th) {
    background: #f8f9fa;
    font-weight: 600;
    color: #1a1a1a;
  }

  /* Responsive design */
  @media (max-width: 768px) {
    .page-content {
      margin: 10px;
      border-radius: 8px;
    }

    :deep(.page-content h1) {
      font-size: 1.875rem;
      padding: 1.5rem 1.5rem 0 1.5rem;
    }

    :deep(.page-content h2) {
      font-size: 1.5rem;
      padding: 0 1.5rem;
    }

    :deep(.page-content h3) {
      font-size: 1.25rem;
      padding: 0 1.5rem;
    }

    :deep(.page-content p) {
      padding: 0 1.5rem;
    }

    :deep(.page-content ul), 
    :deep(.page-content ol) {
      padding: 0 1.5rem 0 2.5rem;
    }
  }
</style>
