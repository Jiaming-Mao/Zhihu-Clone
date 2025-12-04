<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="visible" class="share-modal-overlay" @click.self="handleClose">
        <div class="share-modal">
          <!-- 头部 -->
          <div class="modal-header">
            <h3 class="modal-title">分享到</h3>
            <button class="close-btn" @click="handleClose">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
              </svg>
            </button>
          </div>

          <!-- 内容 -->
          <div class="modal-body">
            <!-- 分享平台 -->
            <div class="share-platforms">
              <button class="platform-btn" @click="handleShareToWeChat">
                <div class="platform-icon wechat">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8.5 13c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm7 0c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"/>
                  </svg>
                </div>
                <span class="platform-name">微信</span>
              </button>

              <button class="platform-btn" @click="handleShareToPlatform('qq')">
                <div class="platform-icon qq">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/>
                  </svg>
                </div>
                <span class="platform-name">QQ</span>
              </button>

              <button class="platform-btn" @click="handleShareToPlatform('weibo')">
                <div class="platform-icon weibo">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/>
                  </svg>
                </div>
                <span class="platform-name">微博</span>
              </button>

              <button class="platform-btn" @click="handleCopyLink">
                <div class="platform-icon link">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/>
                  </svg>
                </div>
                <span class="platform-name">复制链接</span>
              </button>

              <button class="platform-btn" @click="handleGenerateQR">
                <div class="platform-icon qr">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3 11h8V3H3v8zm2-6h4v4H5V5zM3 21h8v-8H3v8zm2-6h4v4H5v-4zM13 3v8h8V3h-8zm6 6h-4V5h4v4zM13 13h2v2h-2zM15 15h2v2h-2zM13 17h2v2h-2zM17 13h2v2h-2zM19 15h2v2h-2zM17 17h2v2h-2zM19 19h2v2h-2z"/>
                  </svg>
                </div>
                <span class="platform-name">二维码</span>
              </button>
            </div>

            <!-- 链接显示 -->
            <div class="share-link-section">
              <label class="link-label">分享链接</label>
              <div class="link-input-group">
                <input
                  ref="linkInput"
                  :value="shareUrl"
                  type="text"
                  class="link-input"
                  readonly
                  @focus="selectAllText"
                />
                <button class="copy-btn" @click="handleCopyLink">
                  {{ copied ? '已复制' : '复制' }}
                </button>
              </div>
            </div>

            <!-- 二维码显示 -->
            <div v-if="showQRCode" class="qr-code-section">
              <div class="qr-code-container">
                <div class="qr-code-placeholder">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3 11h8V3H3v8zm2-6h4v4H5V5zM3 21h8v-8H3v8zm2-6h4v4H5v-4zM13 3v8h8V3h-8zm6 6h-4V5h4v4zM13 13h2v2h-2zM15 15h2v2h-2zM13 17h2v2h-2zM17 13h2v2h-2zM19 15h2v2h-2zM17 17h2v2h-2zM19 19h2v2h-2z"/>
                  </svg>
                  <p class="qr-hint">扫描二维码分享</p>
                  <!-- TODO: 使用 QRCode 库生成真实二维码 -->
                </div>
              </div>
            </div>

            <!-- 微信分享提示 -->
            <div v-if="showWeChatTip" class="wechat-tip">
              <div class="tip-icon">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                </svg>
              </div>
              <div class="tip-content">
                <p class="tip-title">微信分享步骤</p>
                <ol class="tip-steps">
                  <li>点击右上角「...」按钮</li>
                  <li>选择「复制链接」</li>
                  <li>在微信中粘贴发送</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  url: {
    type: String,
    default: ''
  },
  targetType: {
    type: String, // 'question' | 'answer' | 'article' | 'moment'
    default: 'question'
  },
  targetId: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:visible', 'shared'])

// 状态
const copied = ref(false)
const showQRCode = ref(false)
const showWeChatTip = ref(false)
const linkInput = ref(null)

// 分享链接
const shareUrl = computed(() => {
  if (props.url) return props.url

  // 根据类型生成链接
  const baseUrl = window.location.origin
  switch (props.targetType) {
    case 'question':
      return `${baseUrl}/question/${props.targetId}`
    case 'answer':
      return `${baseUrl}/question/${props.targetId}#answer-${props.targetId}`
    case 'article':
      return `${baseUrl}/p/${props.targetId}`
    case 'moment':
      return `${baseUrl}/pin/${props.targetId}`
    default:
      return window.location.href
  }
})

// 关闭弹窗
const handleClose = () => {
  emit('update:visible', false)
  // 重置状态
  setTimeout(() => {
    copied.value = false
    showQRCode.value = false
    showWeChatTip.value = false
  }, 300)
}

// 复制链接
const handleCopyLink = async () => {
  try {
    await navigator.clipboard.writeText(shareUrl.value)
    copied.value = true

    // 记录分享事件
    recordShare('link')

    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch (error) {
    console.error('复制失败:', error)
    // 降级方案：使用 execCommand
    linkInput.value?.select()
    document.execCommand('copy')
    copied.value = true

    setTimeout(() => {
      copied.value = false
    }, 2000)
  }
}

// 选中所有文本
const selectAllText = (e) => {
  e.target.select()
}

// 分享到平台
const handleShareToPlatform = (platform) => {
  console.log('分享到:', platform)

  // 记录分享事件
  recordShare(platform)

  // 根据平台生成分享链接
  let shareLink = ''
  const encodedUrl = encodeURIComponent(shareUrl.value)
  const encodedTitle = encodeURIComponent(props.title)
  const encodedDesc = encodeURIComponent(props.description)

  switch (platform) {
    case 'qq':
      shareLink = `https://connect.qq.com/widget/shareqq/index.html?url=${encodedUrl}&title=${encodedTitle}&desc=${encodedDesc}`
      break
    case 'weibo':
      shareLink = `https://service.weibo.com/share/share.php?url=${encodedUrl}&title=${encodedTitle}`
      break
    default:
      alert('该平台分享功能开发中')
      return
  }

  // 打开新窗口分享
  window.open(shareLink, '_blank', 'width=600,height=400')
}

// 分享到微信
const handleShareToWeChat = () => {
  showWeChatTip.value = !showWeChatTip.value
  showQRCode.value = false
  recordShare('wechat')
}

// 生成二维码
const handleGenerateQR = () => {
  showQRCode.value = !showQRCode.value
  showWeChatTip.value = false

  // TODO: 调用后端API生成二维码图片
  // const qrCodeUrl = await generateQRCode(shareUrl.value)
}

// 记录分享事件
const recordShare = (platform) => {
  console.log('记录分享:', {
    platform,
    targetType: props.targetType,
    targetId: props.targetId,
    url: shareUrl.value
  })

  // TODO: 调用后端API /v1/interactions/share
  // await recordShareEvent({
  //   targetType: props.targetType,
  //   targetId: props.targetId,
  //   platform
  // })

  emit('shared', {
    platform,
    targetType: props.targetType,
    targetId: props.targetId
  })
}

// 监听visible变化
watch(() => props.visible, (newVal) => {
  if (newVal) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
})
</script>

<style scoped>
.share-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 20px;
}

.share-modal {
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  width: 100%;
  max-width: 480px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

/* 头部 */
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
  color: #1a1a1a;
}

.close-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  border-radius: 50%;
  color: #646464;
  cursor: pointer;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #f6f6f6;
  color: #1a1a1a;
}

.close-btn svg {
  width: 20px;
  height: 20px;
}

/* 内容 */
.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

/* 分享平台 */
.share-platforms {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.platform-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px 8px;
  background: none;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.platform-btn:hover {
  background: #f6f6f6;
}

.platform-icon {
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: white;
}

.platform-icon svg {
  width: 28px;
  height: 28px;
}

.platform-icon.wechat {
  background: #09bb07;
}

.platform-icon.qq {
  background: #12b7f5;
}

.platform-icon.weibo {
  background: #e6162d;
}

.platform-icon.link {
  background: #0066ff;
}

.platform-icon.qr {
  background: #646464;
}

.platform-name {
  font-size: 13px;
  color: #646464;
}

/* 链接显示 */
.share-link-section {
  margin-bottom: 20px;
}

.link-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #1a1a1a;
  margin-bottom: 8px;
}

.link-input-group {
  display: flex;
  gap: 8px;
}

.link-input {
  flex: 1;
  padding: 10px 12px;
  font-size: 14px;
  border: 1px solid #e1e4e8;
  border-radius: 6px;
  background: #f6f6f6;
  color: #646464;
}

.link-input:focus {
  outline: none;
  border-color: #0066ff;
  background: white;
}

.copy-btn {
  padding: 10px 20px;
  background: #0066ff;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.copy-btn:hover {
  background: #0052cc;
}

.copy-btn:active {
  transform: scale(0.98);
}

/* 二维码 */
.qr-code-section {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

.qr-code-container {
  display: flex;
  justify-content: center;
  padding: 20px;
}

.qr-code-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 40px;
  border: 2px dashed #e1e4e8;
  border-radius: 8px;
  color: #8590a6;
}

.qr-code-placeholder svg {
  width: 80px;
  height: 80px;
}

.qr-hint {
  font-size: 14px;
  margin: 0;
}

/* 微信提示 */
.wechat-tip {
  margin-top: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
  display: flex;
  gap: 12px;
}

.tip-icon {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  color: #0066ff;
}

.tip-icon svg {
  width: 100%;
  height: 100%;
}

.tip-content {
  flex: 1;
}

.tip-title {
  font-size: 14px;
  font-weight: 500;
  color: #1a1a1a;
  margin: 0 0 8px 0;
}

.tip-steps {
  font-size: 13px;
  color: #646464;
  margin: 0;
  padding-left: 20px;
  line-height: 1.8;
}

/* 过渡动画 */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-active .share-modal,
.modal-leave-active .share-modal {
  transition: transform 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .share-modal,
.modal-leave-to .share-modal {
  transform: scale(0.95);
}

@media (max-width: 768px) {
  .share-platforms {
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
  }

  .platform-btn {
    padding: 8px 4px;
  }

  .platform-icon {
    width: 48px;
    height: 48px;
  }

  .platform-icon svg {
    width: 24px;
    height: 24px;
  }

  .platform-name {
    font-size: 12px;
  }

  .share-modal {
    max-width: 100%;
    border-radius: 12px 12px 0 0;
    max-height: 80vh;
  }
}
</style>
