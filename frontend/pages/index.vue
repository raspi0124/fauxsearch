<template>
  <div
    style="
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      background: #fff;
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
      "落合陽一",
      "デジタルネイチャー",
    ];
    const randomQuery =
      randomQueries[Math.floor(Math.random() * randomQueries.length)];
    router.push(`/search?q=${encodeURIComponent(randomQuery)}`);
  };
</script>
