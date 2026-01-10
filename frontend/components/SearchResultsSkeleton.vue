<template>
  <div class="search-skeleton">
    <!-- Fauxpedia Section Skeleton -->
    <div class="fauxpedia-skeleton">
      <div class="fauxpedia-header-skeleton">
        <div class="skeleton skeleton-icon"></div>
        <div class="skeleton skeleton-brand"></div>
      </div>
      <div class="fauxpedia-result-skeleton">
        <div class="skeleton skeleton-fauxpedia-title"></div>
        <div class="skeleton skeleton-fauxpedia-url"></div>
        <div class="skeleton skeleton-fauxpedia-snippet"></div>
        <div class="skeleton skeleton-fauxpedia-snippet short"></div>
      </div>
    </div>

    <!-- Regular Search Results Skeleton -->
    <div v-for="i in 5" :key="i" class="result-skeleton">
      <div class="skeleton skeleton-title"></div>
      <div class="skeleton skeleton-url"></div>
      <div class="skeleton skeleton-snippet"></div>
      <div class="skeleton skeleton-snippet short"></div>
      <div class="skeleton skeleton-date"></div>
    </div>
  </div>
</template>

<style scoped>
.search-skeleton {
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

/* Fauxpedia section */
.fauxpedia-skeleton {
  margin-bottom: 40px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  background: #f8f9fa;
}

.fauxpedia-header-skeleton {
  background: #eaecf0;
  padding: 12px 16px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.skeleton-icon {
  width: 20px;
  height: 20px;
  border-radius: 50%;
}

.skeleton-brand {
  width: 80px;
  height: 16px;
}

.fauxpedia-result-skeleton {
  padding: 16px;
  background: white;
}

.skeleton-fauxpedia-title {
  height: 22px;
  width: 60%;
  margin-bottom: 8px;
}

.skeleton-fauxpedia-url {
  height: 14px;
  width: 40%;
  margin-bottom: 8px;
}

.skeleton-fauxpedia-snippet {
  height: 14px;
  width: 100%;
  margin-bottom: 8px;
}

.skeleton-fauxpedia-snippet.short {
  width: 70%;
}

/* Regular search results */
.result-skeleton {
  margin-bottom: 30px;
}

.skeleton-title {
  height: 22px;
  width: 65%;
  margin-bottom: 8px;
}

.skeleton-url {
  height: 14px;
  width: 35%;
  margin-bottom: 8px;
}

.skeleton-snippet {
  height: 14px;
  width: 100%;
  margin-bottom: 6px;
}

.skeleton-snippet.short {
  width: 85%;
}

.skeleton-date {
  height: 12px;
  width: 20%;
  margin-top: 4px;
}

/* Responsive */
@media (max-width: 768px) {
  .skeleton-title {
    width: 80%;
  }

  .skeleton-url {
    width: 50%;
  }

  .skeleton-fauxpedia-title {
    width: 75%;
  }
}
</style>
