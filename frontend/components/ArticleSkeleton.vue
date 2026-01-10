<template>
  <div class="article-skeleton">
    <!-- Article header skeleton -->
    <div class="skeleton-header">
      <div class="skeleton skeleton-title"></div>
      <div class="skeleton skeleton-subtitle"></div>
    </div>
    
    <!-- Article content skeleton -->
    <div class="skeleton-content">
      <!-- First paragraph -->
      <div class="skeleton-paragraph">
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line skeleton-line-short"></div>
      </div>
      
      <!-- Image placeholder -->
      <div class="skeleton skeleton-image"></div>
      
      <!-- Second paragraph -->
      <div class="skeleton-paragraph">
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line skeleton-line-short"></div>
      </div>
      
      <!-- Another image placeholder -->
      <div class="skeleton skeleton-image skeleton-image-small"></div>
      
      <!-- Third paragraph -->
      <div class="skeleton-paragraph">
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line skeleton-line-short"></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.article-skeleton {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  animation: fade-in 0.3s ease-in-out;
}

.skeleton {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 4px;
}

@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.skeleton-header {
  margin-bottom: 32px;
}

.skeleton-title {
  height: 32px;
  width: 70%;
  margin-bottom: 12px;
}

.skeleton-subtitle {
  height: 20px;
  width: 50%;
}

.skeleton-content {
  line-height: 1.6;
}

.skeleton-paragraph {
  margin-bottom: 24px;
}

.skeleton-line {
  height: 16px;
  margin-bottom: 12px;
  width: 100%;
}

.skeleton-line-short {
  width: 75%;
}

.skeleton-image {
  height: 200px;
  width: 100%;
  margin: 24px 0;
  border-radius: 8px;
}

.skeleton-image-small {
  height: 150px;
  width: 60%;
}

/* Responsive design */
@media (max-width: 768px) {
  .article-skeleton {
    padding: 15px;
  }
  
  .skeleton-title {
    height: 28px;
    width: 85%;
  }
  
  .skeleton-subtitle {
    width: 65%;
  }
  
  .skeleton-image {
    height: 150px;
  }
  
  .skeleton-image-small {
    height: 120px;
    width: 80%;
  }
}
</style>