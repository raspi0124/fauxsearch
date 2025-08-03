export default defineNuxtConfig({
  ssr: false,
  devtools: { enabled: false },
  experimental: {
    payloadExtraction: false,
    inlineSSRStyles: false
  },
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      title: 'FauxSearch',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'A Google-like search experience powered by AI - All content is generated and fictional' }
      ]
    }
  },
  runtimeConfig: {
    public: {
      apiBaseUrl: process.env.API_BASE_URL || 'http://localhost:8787'
    }
  }
})