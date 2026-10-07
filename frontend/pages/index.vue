<template>
  <div
    style="
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background: #fff;
      position: relative;
    "
  >
    <!-- Navigation Header -->
    <div class="nav-header">
      <div class="nav-links">
        <NuxtLink to="/about" class="about-link"> FauxSearchについて </NuxtLink>
      </div>
    </div>

    <!-- Main Content -->
    <div
      style="
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
      "
    >
      <div style="margin-bottom: 35px">
        <div class="google-logo">FauxSearch</div>
      </div>

      <div
        style="
          width: 100%;
          max-width: 584px;
          margin-bottom: 30px;
          padding: 0 20px;
        "
      >
        <form @submit.prevent="performSearch">
          <input
            v-model="query"
            type="text"
            class="search-box"
            placeholder="何でも検索してみてください..."
            autofocus
          />
        </form>
      </div>

      <div style="text-align: center; padding: 0 20px">
        <button
          @click="performSearch"
          class="search-button"
          :disabled="!query.trim()"
        >
          検索
        </button>
        <button @click="feelingLucky" class="search-button">
          I'm Feeling Lucky
        </button>
      </div>
    </div>

    <!-- Footer -->
    <div class="footer">
      <div class="footer-content">
        <NuxtLink to="/about" class="footer-link">
          FauxSearchについて
        </NuxtLink>
        <span class="footer-separator">|</span>
        <a
          href="https://github.com/raspi0124/fauxsearch"
          target="_blank"
          rel="noopener noreferrer"
          class="footer-link"
        >
          GitHub
        </a>
      </div>
    </div>
  </div>
</template>

<script setup>
  const query = ref("");
  const router = useRouter();

  const performSearch = () => {
    if (query.value.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.value.trim())}`);
    }
  };

  const feelingLucky = () => {
    // ランダムな検索クエリで直接検索結果へ
    const randomQueries = [
      "宇宙の謎",
      "未来の技術",
      "人工知能の進歩",
      "量子コンピューター",
      "気候変動対策",
      "世界の歴史",
    ];
    const randomQuery =
      randomQueries[Math.floor(Math.random() * randomQueries.length)];
    router.push(`/search?q=${encodeURIComponent(randomQuery)}`);
  };
</script>

<style scoped>
  .nav-header {
    position: absolute;
    top: 0;
    right: 0;
    padding: 15px 20px;
  }

  .about-link {
    color: #5f6368;
    text-decoration: none;
    font-size: 13px;
    padding: 8px 16px;
    border-radius: 4px;
    transition: background-color 0.2s;
  }

  .about-link:hover {
    background-color: rgba(60, 64, 67, 0.08);
    color: #202124;
  }

  .footer {
    padding: 20px;
    background: #f2f2f2;
    border-top: 1px solid #dadce0;
  }

  .footer-content {
    text-align: center;
    font-size: 13px;
    color: #70757a;
  }

  .footer-link {
    color: #70757a;
    text-decoration: none;
    margin-right: 8px;
  }

  .footer-link:hover {
    text-decoration: underline;
    color: #202124;
  }

  .footer-separator {
    margin: 0 8px;
    color: #dadce0;
  }

  .footer-note {
    margin-left: 8px;
  }

  .google-logo {
    font-size: 90px;
    font-weight: 400;
    color: #4285f4;
    text-align: center;
  }

  .search-box {
    width: 100%;
    padding: 12px 16px;
    border: 1px solid #dadce0;
    border-radius: 24px;
    font-size: 16px;
    outline: none;
    box-shadow: 0 2px 5px 1px rgba(64, 60, 67, 0.16);
  }

  .search-box:hover {
    box-shadow: 0 2px 8px 1px rgba(64, 60, 67, 0.24);
  }

  .search-box:focus {
    box-shadow: 0 2px 8px 1px rgba(64, 60, 67, 0.24);
    border-color: #4285f4;
  }

  .search-button {
    background: #f8f9fa;
    border: 1px solid #f8f9fa;
    border-radius: 4px;
    color: #3c4043;
    font-size: 14px;
    margin: 11px 4px;
    padding: 0 16px;
    line-height: 27px;
    height: 36px;
    min-width: 54px;
    cursor: pointer;
    transition: all 0.2s;
  }

  .search-button:hover {
    box-shadow: 0 1px 1px rgba(0, 0, 0, 0.1);
    background-color: #f1f3f4;
    border: 1px solid #dadce0;
    color: #202124;
  }

  .search-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* Responsive Design */
  @media (max-width: 768px) {
    .nav-header {
      position: static;
      text-align: center;
      padding: 10px;
      border-bottom: 1px solid #dadce0;
    }

    .google-logo {
      font-size: 60px;
    }

    .footer-content {
      font-size: 12px;
    }

    .footer-link,
    .footer-note {
      display: block;
      margin: 5px 0;
    }

    .footer-separator {
      display: none;
    }
  }

  @media (max-width: 480px) {
    .google-logo {
      font-size: 48px;
    }

    .search-button {
      font-size: 13px;
      margin: 8px 2px;
      padding: 0 12px;
    }
  }
</style>
