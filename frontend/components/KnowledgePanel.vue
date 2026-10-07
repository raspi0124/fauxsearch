<template>
  <div class="knowledge-panel">
    <div class="knowledge-panel-header">
      <img 
        :src="knowledgePanel.image" 
        :alt="knowledgePanel.title"
        class="knowledge-panel-image"
      />
      <div class="knowledge-panel-title-section">
        <h2 class="knowledge-panel-title">{{ knowledgePanel.title }}</h2>
        <NuxtLink 
          :to="`/fauxpedia/${encodeURIComponent(knowledgePanel.title.toLowerCase().replace(/\s+/g, '_'))}`"
          class="knowledge-panel-source"
        >
          {{ knowledgePanel.source }}
        </NuxtLink>
      </div>
    </div>
    
    <div class="knowledge-panel-summary">
      {{ knowledgePanel.summary }}
    </div>
    
    <div class="knowledge-panel-facts">
      <div 
        v-for="fact in knowledgePanel.facts" 
        :key="fact.label"
        class="knowledge-panel-fact"
      >
        <span class="fact-label">{{ fact.label }}</span>
        <span class="fact-value">{{ fact.value }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  knowledgePanel: {
    type: Object,
    required: true
  }
})
</script>

<style scoped>
.knowledge-panel {
  background: #fff;
  border: 1px solid #dadce0;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
  box-shadow: 0 1px 6px rgba(32,33,36,.28);
  max-width: 350px;
}

.knowledge-panel-header {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.knowledge-panel-image {
  width: 64px;
  height: 64px;
  border-radius: 4px;
  object-fit: cover;
  flex-shrink: 0;
}

.knowledge-panel-title-section {
  flex: 1;
  min-width: 0;
}

.knowledge-panel-title {
  font-size: 18px;
  font-weight: 400;
  margin: 0 0 4px 0;
  line-height: 1.3;
  color: #202124;
}

.knowledge-panel-source {
  font-size: 12px;
  color: #70757a;
  text-decoration: underline;
  cursor: pointer;
}

.knowledge-panel-summary {
  font-size: 14px;
  line-height: 1.4;
  color: #202124;
  margin-bottom: 12px;
}

.knowledge-panel-facts {
  border-top: 1px solid #dadce0;
  padding-top: 12px;
}

.knowledge-panel-fact {
  display: flex;
  margin-bottom: 8px;
  font-size: 14px;
}

.knowledge-panel-fact:last-child {
  margin-bottom: 0;
}

.fact-label {
  font-weight: 500;
  color: #70757a;
  min-width: 80px;
  margin-right: 12px;
}

.fact-value {
  color: #202124;
  flex: 1;
}

/* Responsive design */
@media (max-width: 768px) {
  .knowledge-panel {
    max-width: 100%;
    margin-bottom: 16px;
  }
  
  .knowledge-panel-header {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  
  .knowledge-panel-image {
    width: 80px;
    height: 80px;
  }
}
</style>