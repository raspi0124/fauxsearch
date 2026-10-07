<template>
  <div>
    <slot />
    <div class="ethical-notice">
      ⚠️
      本ページに掲載されている情報には、事実と異なる内容が含まれている場合があります
    </div>
  </div>
</template>

<script setup>
  // Cloudflare Web Analytics - 全サイト統一で適用
  useHead({
    script: [
      {
        defer: true,
        src: "https://static.cloudflareinsights.com/beacon.min.js",
        "data-cf-beacon": '{"token": "80f58f76e53447adb70e884d2361713e"}',
      },
    ],
  });
</script>


