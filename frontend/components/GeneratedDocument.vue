<template>
  <iframe
    ref="frame"
    class="generated-document"
    :srcdoc="documentHtml"
    :title="title"
    sandbox="allow-same-origin allow-top-navigation-by-user-activation"
    referrerpolicy="no-referrer"
    @load="resizeFrame"
  />
</template>

<script setup>
const props = defineProps({ html: { type: String, required: true }, title: { type: String, required: true } })
const router = useRouter()
const frame = ref(null)
let observer
const documentHtml = computed(() => {
  const html = props.html || ''
  // Generated content is a complete document. Keep its CSS inside the sandboxed frame.
  if (/<head\b[^>]*>/i.test(html)) return html
  return `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>${html}</body></html>`
})
const resizeFrame = () => {
  observer?.disconnect()
  const element = frame.value
  const doc = element?.contentDocument
  if (!doc?.body) return
  const update = () => {
    const height = Math.max(600, doc.body.scrollHeight, doc.documentElement.scrollHeight)
    if (Math.abs(element.getBoundingClientRect().height - height) > 1) element.style.height = `${height}px`
  }
  update()
  doc.addEventListener('click', (event) => {
    const link = event.target.closest?.('a')
    const href = link?.getAttribute('href')
    if (href?.startsWith('#')) {
      event.preventDefault()
      if (href.length > 1) doc.getElementById(decodeURIComponent(href.slice(1)))?.scrollIntoView()
      return
    }
    if (href?.startsWith('/page/') || href?.startsWith('/fauxpedia/')) {
      event.preventDefault()
      router.push(href)
    }
  })
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(update)
    observer.observe(doc.body)
    observer.observe(doc.documentElement)
  }
  for (const image of doc.images) image.addEventListener('load', update, { once: true })
}
onBeforeUnmount(() => observer?.disconnect())
</script>

<style scoped>
.generated-document { display: block; width: 100%; min-height: 600px; border: 0; background: white; }
</style>
