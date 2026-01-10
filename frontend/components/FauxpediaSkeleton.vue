<template>
  <div class="fauxpedia-article-skeleton">
    <!-- Article Navigation -->
    <div class="nav-skeleton">
      <div class="skeleton skeleton-back-link"></div>
      <div class="tools-skeleton">
        <div class="skeleton skeleton-tool-btn"></div>
        <div class="skeleton skeleton-tool-btn"></div>
        <div class="skeleton skeleton-tool-btn"></div>
      </div>
    </div>

    <!-- Article Title -->
    <div class="skeleton skeleton-article-title"></div>
    
    <!-- Article Subtitle -->
    <div class="skeleton skeleton-article-subtitle"></div>

    <!-- Article Content -->
    <div class="content-skeleton">
      <!-- First paragraph -->
      <div class="paragraph-skeleton">
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line short"></div>
      </div>

      <!-- Section heading -->
      <div class="skeleton skeleton-section-heading"></div>

      <!-- Second paragraph -->
      <div class="paragraph-skeleton">
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line short"></div>
      </div>

      <!-- Image placeholder -->
      <div class="skeleton skeleton-image"></div>

      <!-- Third paragraph -->
      <div class="paragraph-skeleton">
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line short"></div>
      </div>

      <!-- Another section heading -->
      <div class="skeleton skeleton-section-heading"></div>

      <!-- Fourth paragraph -->
      <div class="paragraph-skeleton">
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line short"></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fauxpedia-article-skeleton {
  padding: 20px 0;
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

/* Navigation skeleton */
.nav-skeleton {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eaecf0;
}

.skeleton-back-link {
  width: 120px;
  height: 16px;
}

.tools-skeleton {
  display: flex;
  gap: 8px;
}

.skeleton-tool-btn {
  width: 50px;
  height: 24px;
  border-radius: 2px;
}

/* Article title */
.skeleton-article-title {
  height: 32px;
  width: 60%;
  margin-bottom: 12px;
  border-bottom: 3px solid #e0e0e0;
  padding-bottom: 4px;
}

.skeleton-article-subtitle {
  height: 18px;
  width: 45%;
  margin-bottom: 24px;
}

/* Content */
.content-skeleton {
  line-height: 1.6;
}

.paragraph-skeleton {
  margin-bottom: 24px;
}

.skeleton-line {
  height: 16px;
  width: 100%;
  margin-bottom: 12px;
}

.skeleton-line.short {
  width: 75%;
}

.skeleton-section-heading {
  height: 22px;
  width: 40%;
  margin: 24px 0 16px 0;
  border-bottom: 1px solid #e0e0e0;
  padding-bottom: 2px;
}

.skeleton-image {
  height: 180px;
  width: 100%;
  margin: 24px 0;
  border-radius: 8px;
}

/* Responsive */
@media (max-width: 768px) {
  .nav-skeleton {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .skeleton-article-title {
    width: 80%;
    height: 28px;
  }

  .skeleton-article-subtitle {
    width: 60%;
  }

  .skeleton-section-heading {
    width: 55%;
  }

  .skeleton-image {
    height: 140px;
  }
}
</style>
