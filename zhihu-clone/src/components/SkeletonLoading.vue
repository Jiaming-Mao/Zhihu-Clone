<template>
  <div :class="['skeleton', `skeleton-${type}`]">
    <div v-if="type === 'feed'" class="skeleton-feed">
      <div class="skeleton-feed-header">
        <div class="skeleton-avatar skeleton-shimmer"></div>
        <div class="skeleton-feed-info">
          <div class="skeleton-text skeleton-shimmer" style="width: 120px; height: 16px;"></div>
          <div class="skeleton-text skeleton-shimmer" style="width: 200px; height: 14px; margin-top: 8px;"></div>
        </div>
      </div>
      <div class="skeleton-feed-title skeleton-text skeleton-shimmer" style="width: 80%; height: 20px; margin: 16px 0;"></div>
      <div class="skeleton-feed-content">
        <div class="skeleton-text skeleton-shimmer" style="width: 100%; height: 14px; margin-bottom: 8px;"></div>
        <div class="skeleton-text skeleton-shimmer" style="width: 95%; height: 14px; margin-bottom: 8px;"></div>
        <div class="skeleton-text skeleton-shimmer" style="width: 60%; height: 14px;"></div>
      </div>
      <div class="skeleton-feed-footer" style="margin-top: 16px;">
        <div class="skeleton-text skeleton-shimmer" style="width: 60px; height: 14px;"></div>
        <div class="skeleton-text skeleton-shimmer" style="width: 60px; height: 14px;"></div>
        <div class="skeleton-text skeleton-shimmer" style="width: 60px; height: 14px;"></div>
      </div>
    </div>

    <div v-else-if="type === 'list'" class="skeleton-list">
      <div v-for="i in count" :key="i" class="skeleton-list-item">
        <div class="skeleton-text skeleton-shimmer" style="width: 70%; height: 18px; margin-bottom: 8px;"></div>
        <div class="skeleton-text skeleton-shimmer" style="width: 100%; height: 14px; margin-bottom: 6px;"></div>
        <div class="skeleton-text skeleton-shimmer" style="width: 90%; height: 14px;"></div>
      </div>
    </div>

    <div v-else-if="type === 'card'" class="skeleton-card">
      <div class="skeleton-image skeleton-shimmer" style="width: 100%; height: 200px; margin-bottom: 12px;"></div>
      <div class="skeleton-text skeleton-shimmer" style="width: 80%; height: 18px; margin-bottom: 8px;"></div>
      <div class="skeleton-text skeleton-shimmer" style="width: 100%; height: 14px; margin-bottom: 6px;"></div>
      <div class="skeleton-text skeleton-shimmer" style="width: 60%; height: 14px;"></div>
    </div>

    <div v-else-if="type === 'article'" class="skeleton-article">
      <div class="skeleton-text skeleton-shimmer" style="width: 80%; height: 32px; margin-bottom: 24px;"></div>
      <div class="skeleton-feed-header">
        <div class="skeleton-avatar skeleton-shimmer"></div>
        <div class="skeleton-feed-info">
          <div class="skeleton-text skeleton-shimmer" style="width: 100px; height: 14px;"></div>
          <div class="skeleton-text skeleton-shimmer" style="width: 150px; height: 12px; margin-top: 6px;"></div>
        </div>
      </div>
      <div class="skeleton-article-content" style="margin-top: 24px;">
        <div v-for="i in 5" :key="i" class="skeleton-paragraph">
          <div class="skeleton-text skeleton-shimmer" style="width: 100%; height: 14px; margin-bottom: 8px;"></div>
          <div class="skeleton-text skeleton-shimmer" style="width: 100%; height: 14px; margin-bottom: 8px;"></div>
          <div class="skeleton-text skeleton-shimmer" style="width: 85%; height: 14px; margin-bottom: 20px;"></div>
        </div>
      </div>
    </div>

    <div v-else class="skeleton-default">
      <div class="skeleton-text skeleton-shimmer" style="width: 100%; height: 20px;"></div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  type: {
    type: String,
    default: 'feed', // 'feed' | 'list' | 'card' | 'article' | 'default'
    validator: (value) => ['feed', 'list', 'card', 'article', 'default'].includes(value)
  },
  count: {
    type: Number,
    default: 3
  }
})
</script>

<style scoped>
.skeleton {
  width: 100%;
}

.skeleton-feed,
.skeleton-card,
.skeleton-article {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 16px;
}

.skeleton-list-item {
  background: #fff;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 12px;
}

.skeleton-feed-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.skeleton-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #f0f0f0;
  flex-shrink: 0;
}

.skeleton-feed-info {
  flex: 1;
}

.skeleton-feed-footer {
  display: flex;
  gap: 24px;
}

.skeleton-text,
.skeleton-image {
  background: #f0f0f0;
  border-radius: 4px;
}

/* 闪烁动画 */
.skeleton-shimmer {
  background: linear-gradient(
    90deg,
    #f0f0f0 25%,
    #e0e0e0 50%,
    #f0f0f0 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

/* 移动端适配 */
@media (max-width: 768px) {
  .skeleton-feed,
  .skeleton-card,
  .skeleton-article {
    padding: 16px;
  }

  .skeleton-avatar {
    width: 32px;
    height: 32px;
  }
}
</style>
