<template>
  <div class="login-page">
    <div class="login-container">
      <!-- Logo -->
      <div class="login-header">
        <RouterLink to="/" class="logo">
          <svg viewBox="0 0 200 91" fill="currentColor">
            <path d="M53.29 80.03h7.08v-3.54h-7.08v3.54zm-7.14 10.3c-4.79 0-8.68-3.88-8.68-8.68V27.77c0-4.79 3.88-8.68 8.68-8.68h46.2c4.79 0 8.68 3.88 8.68 8.68v53.87c0 4.79-3.88 8.68-8.68 8.68h-46.2z"/>
          </svg>
          <span>知乎</span>
        </RouterLink>
      </div>

      <!-- 登录/注册卡片 -->
      <div class="login-card">
        <!-- 标签切换 -->
        <div class="tab-nav">
          <button
            class="tab-btn"
            :class="{ active: activeTab === 'login' }"
            @click="activeTab = 'login'"
          >
            登录
          </button>
          <button
            class="tab-btn"
            :class="{ active: activeTab === 'register' }"
            @click="activeTab = 'register'"
          >
            注册
          </button>
        </div>

        <!-- 登录表单 -->
        <div v-if="activeTab === 'login'" class="tab-content">
          <!-- 登录方式切换 -->
          <div class="login-type-nav">
            <button
              class="type-btn"
              :class="{ active: loginType === 'password' }"
              @click="loginType = 'password'"
            >
              密码登录
            </button>
            <button
              class="type-btn"
              :class="{ active: loginType === 'code' }"
              @click="loginType = 'code'"
            >
              验证码登录
            </button>
          </div>

          <!-- 密码登录表单 -->
          <form v-if="loginType === 'password'" class="login-form" @submit.prevent="handleLogin">
            <div class="form-group">
              <div class="input-wrapper">
                <input
                  v-model="loginForm.account"
                  type="text"
                  class="form-input"
                  :class="{ error: loginErrors.account }"
                  placeholder="手机号或邮箱"
                  @blur="validateAccount"
                />
                <span v-if="loginErrors.account" class="error-icon">!</span>
              </div>
              <div v-if="loginErrors.account" class="error-message">
                {{ loginErrors.account }}
              </div>
            </div>

            <div class="form-group">
              <div class="input-wrapper">
                <input
                  v-model="loginForm.password"
                  :type="showPassword ? 'text' : 'password'"
                  class="form-input"
                  :class="{ error: loginErrors.password }"
                  placeholder="密码"
                  @blur="validatePassword"
                />
                <button
                  type="button"
                  class="password-toggle"
                  @click="showPassword = !showPassword"
                >
                  {{ showPassword ? '隐藏' : '显示' }}
                </button>
              </div>
              <div v-if="loginErrors.password" class="error-message">
                {{ loginErrors.password }}
              </div>
            </div>

            <div class="form-options">
              <label class="remember-me">
                <input type="checkbox" v-model="loginForm.remember" />
                <span>记住我</span>
              </label>
              <a href="#" class="forgot-password" @click.prevent="showForgotPassword">
                忘记密码？
              </a>
            </div>

            <button type="submit" class="btn-submit" :disabled="!canSubmitLogin">
              登录
            </button>
          </form>

          <!-- 验证码登录表单 -->
          <form v-else class="login-form" @submit.prevent="handleSmsLogin">
            <div class="form-group">
              <div class="input-wrapper">
                <span class="country-code">+86</span>
                <input
                  v-model="smsForm.phone"
                  type="tel"
                  class="form-input with-prefix"
                  :class="{ error: smsErrors.phone }"
                  placeholder="手机号"
                  maxlength="11"
                  @blur="validatePhone"
                />
              </div>
              <div v-if="smsErrors.phone" class="error-message">
                {{ smsErrors.phone }}
              </div>
            </div>

            <div class="form-group">
              <div class="input-wrapper">
                <input
                  v-model="smsForm.code"
                  type="text"
                  class="form-input"
                  :class="{ error: smsErrors.code }"
                  placeholder="验证码"
                  maxlength="6"
                  @blur="validateCode"
                />
                <button
                  type="button"
                  class="send-code-btn"
                  :disabled="!canSendCode || countdown > 0"
                  @click="sendSmsCode"
                >
                  {{ countdown > 0 ? `${countdown}秒后重试` : '发送验证码' }}
                </button>
              </div>
              <div v-if="smsErrors.code" class="error-message">
                {{ smsErrors.code }}
              </div>
            </div>

            <button type="submit" class="btn-submit" :disabled="!canSubmitSms">
              登录
            </button>
          </form>

          <!-- 社交登录 -->
          <div class="social-login">
            <div class="divider">
              <span>社交账号登录</span>
            </div>
            <div class="social-buttons">
              <button class="social-btn wechat" @click="handleSocialLogin('wechat')">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8.5 13c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm7 0c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"/>
                </svg>
                微信
              </button>
              <button class="social-btn qq" @click="handleSocialLogin('qq')">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/>
                </svg>
                QQ
              </button>
              <button class="social-btn weibo" @click="handleSocialLogin('weibo')">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/>
                </svg>
                微博
              </button>
            </div>
          </div>
        </div>

        <!-- 注册表单 -->
        <div v-else class="tab-content">
          <form class="register-form" @submit.prevent="handleRegister">
            <div class="form-group">
              <div class="input-wrapper">
                <span class="country-code">+86</span>
                <input
                  v-model="registerForm.phone"
                  type="tel"
                  class="form-input with-prefix"
                  :class="{ error: registerErrors.phone }"
                  placeholder="手机号"
                  maxlength="11"
                  @blur="validateRegisterPhone"
                />
              </div>
              <div v-if="registerErrors.phone" class="error-message">
                {{ registerErrors.phone }}
              </div>
            </div>

            <div class="form-group">
              <div class="input-wrapper">
                <input
                  v-model="registerForm.code"
                  type="text"
                  class="form-input"
                  :class="{ error: registerErrors.code }"
                  placeholder="验证码"
                  maxlength="6"
                  @blur="validateRegisterCode"
                />
                <button
                  type="button"
                  class="send-code-btn"
                  :disabled="!canSendRegisterCode || registerCountdown > 0"
                  @click="sendRegisterCode"
                >
                  {{ registerCountdown > 0 ? `${registerCountdown}秒后重试` : '发送验证码' }}
                </button>
              </div>
              <div v-if="registerErrors.code" class="error-message">
                {{ registerErrors.code }}
              </div>
            </div>

            <div class="form-group">
              <div class="input-wrapper">
                <input
                  v-model="registerForm.password"
                  :type="showRegisterPassword ? 'text' : 'password'"
                  class="form-input"
                  :class="{ error: registerErrors.password }"
                  placeholder="设置密码（至少6位）"
                  @blur="validateRegisterPassword"
                />
                <button
                  type="button"
                  class="password-toggle"
                  @click="showRegisterPassword = !showRegisterPassword"
                >
                  {{ showRegisterPassword ? '隐藏' : '显示' }}
                </button>
              </div>
              <div v-if="registerErrors.password" class="error-message">
                {{ registerErrors.password }}
              </div>
            </div>

            <div class="form-group">
              <label class="agree-terms">
                <input type="checkbox" v-model="registerForm.agreedToTerms" />
                <span>
                  注册即代表同意
                  <a href="#" @click.prevent>《知乎协议》</a>
                  和
                  <a href="#" @click.prevent>《隐私保护指引》</a>
                </span>
              </label>
              <div v-if="registerErrors.agreedToTerms" class="error-message">
                {{ registerErrors.agreedToTerms }}
              </div>
            </div>

            <button type="submit" class="btn-submit" :disabled="!canSubmitRegister">
              注册
            </button>
          </form>
        </div>
      </div>

      <!-- 底部链接 -->
      <div class="login-footer">
        <a href="https://www.zhihu.com/terms" target="_blank">用户协议</a>
        <span>·</span>
        <a href="https://www.zhihu.com/privacy" target="_blank">隐私政策</a>
        <span>·</span>
        <a href="https://www.zhihu.com/contact" target="_blank">联系我们</a>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, inject } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const toast = inject('toast')

// 当前激活的标签
const activeTab = ref('login') // 'login' | 'register'

// 登录方式
const loginType = ref('password') // 'password' | 'code'

// 显示密码
const showPassword = ref(false)
const showRegisterPassword = ref(false)

// 登录表单
const loginForm = ref({
  account: '',
  password: '',
  remember: true
})

// 登录表单错误
const loginErrors = ref({
  account: '',
  password: ''
})

// 短信登录表单
const smsForm = ref({
  phone: '',
  code: ''
})

// 短信登录错误
const smsErrors = ref({
  phone: '',
  code: ''
})

// 注册表单
const registerForm = ref({
  phone: '',
  code: '',
  password: '',
  agreedToTerms: false
})

// 注册表单错误
const registerErrors = ref({
  phone: '',
  code: '',
  password: '',
  agreedToTerms: ''
})

// 验证码倒计时
const countdown = ref(0)
const registerCountdown = ref(0)

// 验证账号
const validateAccount = () => {
  loginErrors.value.account = ''
  const account = loginForm.value.account.trim()

  if (!account) {
    loginErrors.value.account = '请输入手机号或邮箱'
    return false
  }

  // 简单的邮箱或手机号验证
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  const phoneRegex = /^1[3-9]\d{9}$/

  if (!emailRegex.test(account) && !phoneRegex.test(account)) {
    loginErrors.value.account = '请输入正确的手机号或邮箱'
    return false
  }

  return true
}

// 验证密码
const validatePassword = () => {
  loginErrors.value.password = ''
  const password = loginForm.value.password

  if (!password) {
    loginErrors.value.password = '请输入密码'
    return false
  }

  if (password.length < 6) {
    loginErrors.value.password = '密码长度不能少于6位'
    return false
  }

  return true
}

// 验证手机号
const validatePhone = () => {
  smsErrors.value.phone = ''
  const phone = smsForm.value.phone

  if (!phone) {
    smsErrors.value.phone = '请输入手机号'
    return false
  }

  const phoneRegex = /^1[3-9]\d{9}$/
  if (!phoneRegex.test(phone)) {
    smsErrors.value.phone = '请输入正确的手机号'
    return false
  }

  return true
}

// 验证验证码
const validateCode = () => {
  smsErrors.value.code = ''
  const code = smsForm.value.code

  if (!code) {
    smsErrors.value.code = '请输入验证码'
    return false
  }

  if (code.length !== 6) {
    smsErrors.value.code = '请输入6位验证码'
    return false
  }

  return true
}

// 验证注册手机号
const validateRegisterPhone = () => {
  registerErrors.value.phone = ''
  const phone = registerForm.value.phone

  if (!phone) {
    registerErrors.value.phone = '请输入手机号'
    return false
  }

  const phoneRegex = /^1[3-9]\d{9}$/
  if (!phoneRegex.test(phone)) {
    registerErrors.value.phone = '请输入正确的手机号'
    return false
  }

  return true
}

// 验证注册验证码
const validateRegisterCode = () => {
  registerErrors.value.code = ''
  const code = registerForm.value.code

  if (!code) {
    registerErrors.value.code = '请输入验证码'
    return false
  }

  if (code.length !== 6) {
    registerErrors.value.code = '请输入6位验证码'
    return false
  }

  return true
}

// 验证注册密码
const validateRegisterPassword = () => {
  registerErrors.value.password = ''
  const password = registerForm.value.password

  if (!password) {
    registerErrors.value.password = '请设置密码'
    return false
  }

  if (password.length < 6) {
    registerErrors.value.password = '密码长度不能少于6位'
    return false
  }

  return true
}

// 是否可以提交登录
const canSubmitLogin = computed(() => {
  return loginForm.value.account && loginForm.value.password
})

// 是否可以提交短信登录
const canSubmitSms = computed(() => {
  return smsForm.value.phone && smsForm.value.code
})

// 是否可以发送验证码
const canSendCode = computed(() => {
  return validatePhone()
})

// 是否可以提交注册
const canSubmitRegister = computed(() => {
  return registerForm.value.phone &&
         registerForm.value.code &&
         registerForm.value.password &&
         registerForm.value.agreedToTerms
})

// 是否可以发送注册验证码
const canSendRegisterCode = computed(() => {
  return validateRegisterPhone()
})

// 发送短信验证码
const sendSmsCode = async () => {
  if (!validatePhone() || countdown.value > 0) return

  try {
    console.log('发送验证码到:', smsForm.value.phone)
    // TODO: 调用后端API /v1/auth/sms-code

    alert('验证码已发送，请注意查收')

    // 开始倒计时
    countdown.value = 60
    const timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(timer)
      }
    }, 1000)
  } catch (error) {
    console.error('发送验证码失败:', error)
    alert('发送验证码失败，请重试')
  }
}

// 发送注册验证码
const sendRegisterCode = async () => {
  if (!validateRegisterPhone() || registerCountdown.value > 0) return

  try {
    console.log('发送验证码到:', registerForm.value.phone)
    // TODO: 调用后端API /v1/auth/register-code

    alert('验证码已发送，请注意查收')

    // 开始倒计时
    registerCountdown.value = 60
    const timer = setInterval(() => {
      registerCountdown.value--
      if (registerCountdown.value <= 0) {
        clearInterval(timer)
      }
    }, 1000)
  } catch (error) {
    console.error('发送验证码失败:', error)
    alert('发送验证码失败，请重试')
  }
}

// 处理登录
const handleLogin = async () => {
  if (!validateAccount() || !validatePassword()) return

  try {
    // Call backend API - email is used for account field
    await userStore.login({
      email: loginForm.value.account,
      password: loginForm.value.password
    })

    toast.success('登录成功')

    // Redirect to return URL or home
    const redirect = route.query.redirect || '/'
    router.push(redirect)
  } catch (error) {
    console.error('登录失败:', error)
    toast.error(error.message || '账号或密码错误')
  }
}

// 处理短信登录
const handleSmsLogin = async () => {
  if (!validatePhone() || !validateCode()) return

  try {
    console.log('短信登录:', smsForm.value)
    // TODO: 调用后端API /v1/auth/sms-login

    await userStore.login({
      phone: smsForm.value.phone,
      code: smsForm.value.code
    })

    alert('登录成功！')
    router.push('/')
  } catch (error) {
    console.error('登录失败:', error)
    alert('验证码错误或已过期')
  }
}

// 处理注册
const handleRegister = async () => {
  if (!validateRegisterPhone() || !validateRegisterCode() || !validateRegisterPassword()) {
    return
  }

  if (!registerForm.value.agreedToTerms) {
    registerErrors.value.agreedToTerms = '请阅读并同意用户协议和隐私政策'
    return
  }

  try {
    // Call backend API
    await userStore.signup({
      email: `${registerForm.value.phone}@zhihu.temp`, // Backend requires email, use phone as email
      password: registerForm.value.password,
      displayName: `用户${registerForm.value.phone.slice(-4)}`
    })

    toast.success('注册成功！')

    // Redirect to home after successful registration
    const redirect = route.query.redirect || '/'
    router.push(redirect)
  } catch (error) {
    console.error('注册失败:', error)
    toast.error(error.message || '注册失败，请重试')
  }
}

// 社交登录
const handleSocialLogin = (platform) => {
  console.log('社交登录:', platform)
  // TODO: 实现第三方登录
  alert(`${platform}登录功能开发中`)
}

// 忘记密码
const showForgotPassword = () => {
  alert('忘记密码功能开发中')
  // TODO: 跳转到忘记密码页面
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-container {
  width: 100%;
  max-width: 400px;
}

/* Logo */
.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.logo {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  color: white;
  text-decoration: none;
  font-size: 32px;
  font-weight: 600;
}

.logo svg {
  width: 48px;
  height: 48px;
}

/* 登录卡片 */
.login-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  padding: 32px;
}

/* 标签导航 */
.tab-nav {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  border-bottom: 2px solid #f0f0f0;
}

.tab-btn {
  flex: 1;
  padding: 12px;
  background: none;
  border: none;
  font-size: 16px;
  font-weight: 500;
  color: #646464;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.tab-btn.active {
  color: #0066ff;
}

.tab-btn.active::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  right: 0;
  height: 2px;
  background: #0066ff;
}

/* 登录方式切换 */
.login-type-nav {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
}

.type-btn {
  padding: 8px 16px;
  background: #f6f6f6;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  color: #646464;
  cursor: pointer;
  transition: all 0.2s;
}

.type-btn.active {
  background: #e8f4ff;
  color: #0066ff;
}

/* 表单 */
.login-form,
.register-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  position: relative;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.form-input {
  width: 100%;
  padding: 14px 16px;
  font-size: 15px;
  border: 1px solid #e1e4e8;
  border-radius: 6px;
  transition: all 0.2s;
  background: white;
}

.form-input.with-prefix {
  padding-left: 56px;
}

.form-input:focus {
  outline: none;
  border-color: #0066ff;
  box-shadow: 0 0 0 3px rgba(0, 102, 255, 0.1);
}

.form-input.error {
  border-color: #ff6b6b;
}

.country-code {
  position: absolute;
  left: 16px;
  font-size: 15px;
  color: #1a1a1a;
  pointer-events: none;
}

.error-icon {
  position: absolute;
  right: 16px;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ff6b6b;
  color: white;
  border-radius: 50%;
  font-size: 12px;
  font-weight: 600;
}

.error-message {
  font-size: 13px;
  color: #ff6b6b;
  margin-top: 6px;
}

.password-toggle {
  position: absolute;
  right: 16px;
  padding: 4px 8px;
  background: none;
  border: none;
  color: #0066ff;
  font-size: 13px;
  cursor: pointer;
  transition: color 0.2s;
}

.password-toggle:hover {
  color: #0052cc;
}

.send-code-btn {
  position: absolute;
  right: 8px;
  padding: 6px 12px;
  background: #e8f4ff;
  border: none;
  border-radius: 4px;
  color: #0066ff;
  font-size: 13px;
  white-space: nowrap;
  cursor: pointer;
  transition: all 0.2s;
}

.send-code-btn:hover:not(:disabled) {
  background: #d4e8ff;
}

.send-code-btn:disabled {
  background: #f6f6f6;
  color: #c0c0c0;
  cursor: not-allowed;
}

/* 表单选项 */
.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  user-select: none;
}

.remember-me input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.forgot-password {
  color: #0066ff;
  text-decoration: none;
}

.forgot-password:hover {
  text-decoration: underline;
}

/* 同意条款 */
.agree-terms {
  display: flex;
  gap: 8px;
  font-size: 13px;
  color: #646464;
  cursor: pointer;
  user-select: none;
  line-height: 1.6;
}

.agree-terms input[type="checkbox"] {
  margin-top: 2px;
  flex-shrink: 0;
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.agree-terms a {
  color: #0066ff;
  text-decoration: none;
}

.agree-terms a:hover {
  text-decoration: underline;
}

/* 提交按钮 */
.btn-submit {
  width: 100%;
  padding: 14px;
  background: #0066ff;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-submit:hover:not(:disabled) {
  background: #0052cc;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 102, 255, 0.3);
}

.btn-submit:disabled {
  background: #e1e4e8;
  color: #8590a6;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

/* 社交登录 */
.social-login {
  margin-top: 24px;
}

.divider {
  position: relative;
  text-align: center;
  margin: 24px 0;
}

.divider::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 1px;
  background: #e1e4e8;
}

.divider span {
  position: relative;
  display: inline-block;
  padding: 0 16px;
  background: white;
  font-size: 13px;
  color: #8590a6;
}

.social-buttons {
  display: flex;
  gap: 12px;
}

.social-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background: white;
  border: 1px solid #e1e4e8;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.social-btn:hover {
  border-color: currentColor;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.social-btn svg {
  width: 24px;
  height: 24px;
}

.social-btn.wechat {
  color: #09bb07;
}

.social-btn.qq {
  color: #12b7f5;
}

.social-btn.weibo {
  color: #e6162d;
}

/* 底部链接 */
.login-footer {
  text-align: center;
  margin-top: 24px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
}

.login-footer a {
  color: rgba(255, 255, 255, 0.9);
  text-decoration: none;
}

.login-footer a:hover {
  text-decoration: underline;
}

.login-footer span {
  margin: 0 8px;
}

@media (max-width: 768px) {
  .login-page {
    padding: 12px;
  }

  .login-card {
    padding: 24px 20px;
  }

  .logo {
    font-size: 24px;
  }

  .logo svg {
    width: 36px;
    height: 36px;
  }

  .social-buttons {
    flex-direction: column;
  }
}
</style>
