<template>
  <div class="knowledge-panel">
    <div class="panel-hero">
      <div class="panel-art" aria-hidden="true"><img v-if="safeImage && !imageFailed" :src="safeImage" alt="" @error="imageFailed = true"><span v-else>✳</span></div>
      <p class="panel-kicker">A FAUXPEDIA SUBJECT</p>
      <h2>{{ knowledgePanel.title }}</h2>
      <NuxtLink :to="articleUrl" class="panel-link">{{ knowledgePanel.source || 'Fauxpedia' }} の項目を見る ↗</NuxtLink>
    </div>
    <div class="panel-body"><p class="summary">{{ knowledgePanel.summary }}</p><dl><div v-for="(fact, index) in knowledgePanel.facts || []" :key="`${fact.label}-${index}`"><dt>{{ fact.label }}</dt><dd>{{ fact.value }}</dd></div></dl></div>
  </div>
</template>

<script setup>
const props = defineProps({ knowledgePanel: { type: Object, required: true } })
const imageFailed = ref(false)
const safeImage = computed(() => {
  const value = props.knowledgePanel.image || ''
  if (typeof value !== 'string') return ''
  return /^https:\/\/fauxsearch-api\.raspi0124\.workers\.dev\/imgen\?/.test(value) || /^data:image\/(png|jpe?g|webp|svg\+xml)[;,]/.test(value) ? value : ''
})
const articleUrl = computed(() => `/fauxpedia/${encodeURIComponent(String(props.knowledgePanel.title || '').replace(/\s+/g, '_'))}`)
watch(() => props.knowledgePanel.image, () => { imageFailed.value = false })
</script>

<style scoped>
.knowledge-panel { overflow: hidden; border: 1px solid #d7e1d9; border-radius: 8px; background: white; box-shadow: 0 8px 22px rgba(35,60,51,.07); }.panel-hero { padding: 24px; background: #e5eee8; }.panel-art { display: grid; place-items: center; width: 100%; height: 145px; margin-bottom: 19px; border-radius: 4px; overflow: hidden; background: radial-gradient(circle at 35% 30%, #adcbb9, #5a9980 58%, #315f5c); }.panel-art img { width: 100%; height: 100%; object-fit: cover; }.panel-art span { color: rgba(255,255,255,.7); font: 84px Georgia,serif; }.panel-kicker { margin: 0 0 7px; color: #52816d; font: 700 9px Arial,sans-serif; letter-spacing: .14em; }.panel-hero h2 { margin: 0 0 9px; color: #1f3d3c; font: 700 25px/1.4 Georgia, "Noto Serif JP",serif; overflow-wrap: anywhere; }.panel-link { color: #2d6756; font-size: 12px; font-weight: 700; text-decoration-thickness: 1px; text-underline-offset: 3px; }.panel-body { padding: 21px 24px 25px; }.summary { margin: 0 0 18px; color: #506461; font-size: 13px; line-height: 1.8; }.panel-body dl { margin: 0; }.panel-body dl > div { display: grid; grid-template-columns: minmax(72px, 38%) 1fr; gap: 10px; padding: 9px 0; border-top: 1px solid #e4eae5; font-size: 12px; }.panel-body dt { color: #72827b; }.panel-body dd { margin: 0; color: #2e4543; font-weight: 600; overflow-wrap: anywhere; }
</style>
