import { ref, computed } from 'vue'

export function useFormValidation(rules) {
  const errors = ref({})
  const touched = ref({})

  // 验证单个字段
  const validateField = (field, value) => {
    const fieldRules = rules[field]
    if (!fieldRules) return true

    for (const rule of fieldRules) {
      const result = rule.validator(value)
      if (!result) {
        errors.value[field] = rule.message
        return false
      }
    }

    errors.value[field] = ''
    return true
  }

  // 验证所有字段
  const validateAll = (formData) => {
    let isValid = true

    for (const field in rules) {
      const valid = validateField(field, formData[field])
      if (!valid) {
        isValid = false
      }
      touched.value[field] = true
    }

    return isValid
  }

  // 标记字段为已触摸
  const touch = (field) => {
    touched.value[field] = true
  }

  // 重置验证
  const reset = () => {
    errors.value = {}
    touched.value = {}
  }

  // 获取字段错误
  const getError = (field) => {
    return touched.value[field] ? errors.value[field] : ''
  }

  // 检查字段是否有错误
  const hasError = (field) => {
    return touched.value[field] && !!errors.value[field]
  }

  // 检查表单是否有任何错误
  const hasAnyError = computed(() => {
    return Object.values(errors.value).some(error => error)
  })

  return {
    errors,
    touched,
    validateField,
    validateAll,
    touch,
    reset,
    getError,
    hasError,
    hasAnyError
  }
}

// 常用验证规则
export const validators = {
  required: (message = '此字段为必填项') => ({
    validator: (value) => {
      if (typeof value === 'string') {
        return value.trim().length > 0
      }
      if (Array.isArray(value)) {
        return value.length > 0
      }
      return value != null && value !== ''
    },
    message
  }),

  minLength: (min, message) => ({
    validator: (value) => {
      if (!value) return true
      return value.length >= min
    },
    message: message || `至少需要 ${min} 个字符`
  }),

  maxLength: (max, message) => ({
    validator: (value) => {
      if (!value) return true
      return value.length <= max
    },
    message: message || `最多 ${max} 个字符`
  }),

  email: (message = '请输入有效的邮箱地址') => ({
    validator: (value) => {
      if (!value) return true
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      return emailRegex.test(value)
    },
    message
  }),

  url: (message = '请输入有效的URL') => ({
    validator: (value) => {
      if (!value) return true
      try {
        new URL(value)
        return true
      } catch {
        return false
      }
    },
    message
  }),

  phone: (message = '请输入有效的手机号') => ({
    validator: (value) => {
      if (!value) return true
      const phoneRegex = /^1[3-9]\d{9}$/
      return phoneRegex.test(value)
    },
    message
  }),

  pattern: (regex, message) => ({
    validator: (value) => {
      if (!value) return true
      return regex.test(value)
    },
    message
  }),

  custom: (validator, message) => ({
    validator,
    message
  })
}
