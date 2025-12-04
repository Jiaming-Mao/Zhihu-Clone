<template>
  <div class="empty-state">
    <div class="empty-icon">
      <svg v-if="type === 'no-data'" viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="30" stroke="#e8e8e8" stroke-width="2"/>
        <path d="M32 20v24M20 32h24" stroke="#ccc" stroke-width="2" stroke-linecap="round"/>
      </svg>
      <svg v-else-if="type === 'no-search'" viewBox="0 0 64 64" fill="none">
        <circle cx="26" cy="26" r="12" stroke="#e8e8e8" stroke-width="2"/>
        <path d="M35 35l8 8" stroke="#ccc" stroke-width="2" stroke-linecap="round"/>
        <line x1="26" y1="20" x2="26" y2="32" stroke="#ccc" stroke-width="2"/>
        <line x1="20" y1="26" x2="32" y2="26" stroke="#ccc" stroke-width="2"/>
      </svg>
      <svg v-else-if="type === 'error'" viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="30" stroke="#ffccc7" stroke-width="2"/>
        <path d="M22 22l20 20M42 22l-20 20" stroke="#ff4d4f" stroke-width="2" stroke-linecap="round"/>
      </svg>
      <svg v-else viewBox="0 0 64 64" fill="none">
        <rect x="12" y="16" width="40" height="32" rx="2" stroke="#e8e8e8" stroke-width="2"/>
        <line x1="22" y1="26" x2="42" y2="26" stroke="#ccc" stroke-width="2"/>
        <line x1="22" y1="32" x2="36" y2="32" stroke="#ccc" stroke-width="2"/>
        <line x1="22" y1="38" x2="38" y2="38" stroke="#ccc" stroke-width="2"/>
      </svg>
    </div>
    <div class="empty-title">{{ title || defaultTitle }}</div>
    <div v-if="description" class="empty-description">{{ description }}</div>
    <div v-if="showAction" class="empty-actions">
      <button v-if="actionText" class="empty-action-btn" @click="$emit('action')">
        {{ actionText }}
      </button>
      <slot name="actions"></slot>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  type: {
    type: String,
    default: 'no-data', // 'no-data' | 'no-search' | 'error' | 'custom'
    validator: (value) => ['no-data', 'no-search', 'error', 'custom'].includes(value)
  },
  title: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  actionText: {
    type: String,
    default: ''
  },
  showAction: {
    type: Boolean,
    default: true
  }
})

defineEmits(['action'])

const defaultTitle = computed(() => {
  switch (props.type) {
    case 'no-search':
      return '没有找到相关内容'
    case 'error':
      return '加载失败'
    case 'custom':
      return '暂无内容'
    default:
      return '暂无数据'
  }
})
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
}

.empty-icon {
  width: 120px;
  height: 120px;
  margin-bottom: 24px;
}

.empty-icon svg {
  width: 100%;
  height: 100%;
}

.empty-title {
  font-size: 16px;
  font-weight: 500;
  color: #666;
  margin-bottom: 8px;
}

.empty-description {
  font-size: 14px;
  color: #999;
  margin-bottom: 24px;
  max-width: 400px;
  line-height: 1.6;
}

.empty-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.empty-action-btn {
  padding: 8px 24px;
  border: 1px solid #0066ff;
  border-radius: 4px;
  background: #fff;
  color: #0066ff;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.empty-action-btn:hover {
  background: #0066ff;
  color: #fff;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .empty-state {
    padding: 40px 20px;
  }

  .empty-icon {
    width: 80px;
    height: 80px;
  }

  .empty-title {
    font-size: 14px;
  }

  .empty-description {
    font-size: 13px;
  }
}
</style>
