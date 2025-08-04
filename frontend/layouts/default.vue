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

<style scoped>
  .ethical-notice {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: rgba(255, 235, 59, 0.9);
    color: #333;
    text-align: center;
    padding: 8px;
    font-size: 12px;
    z-index: 1000;
    backdrop-filter: blur(8px);
    border-top: 1px solid rgba(0, 0, 0, 0.1);
  }

  @media (max-width: 768px) {
    .ethical-notice {
      font-size: 11px;
      padding: 6px;
    }
  }
</style>
