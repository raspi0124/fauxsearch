<template>
  <div>
    <slot />
    <aside class="ethical-notice" aria-label="作品についての注意">
      <strong>これは架空のインターネットです</strong>
      検索結果・記事・百科事典の内容はAIが生成します。実在の情報として扱わないでください。
    </aside>
  </div>
</template>

<script setup>
useHead({
  script: [{
    defer: true,
    src: 'https://static.cloudflareinsights.com/beacon.min.js',
    'data-cf-beacon': '{"token": "80f58f76e53447adb70e884d2361713e"}',
  }],
})
</script>
