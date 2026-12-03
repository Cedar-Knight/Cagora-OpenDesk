export const subjects = ['数学', '物理', '英语', '计算机', '其他']
export const statuses = { recruiting: '招募中', active: '进行中', completed: '已完成' }

export async function request(path, { method = 'GET', body } = {}) {
  const response = await fetch('/api' + path, {
    method,
    credentials: 'same-origin',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => { throw new Error('无法连接到 OpenDesk，请检查网络后重试。') })
  const result = await response.json().catch(() => null)
  if (!response.ok) {
    const messages = {
      INVALID_EMAIL_OR_PASSWORD: '邮箱或密码不正确。',
      USER_ALREADY_EXISTS: '这个邮箱已经注册。',
      USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: '这个邮箱已经注册。',
      PASSWORD_TOO_SHORT: '密码至少需要 8 个字符。',
      SIGN_UP_DISABLED: '当前线上演示使用预置账号。',
    }
    const error = new Error(messages[result?.code] || result?.message || '请求失败，请重试。')
    error.status = response.status
    throw error
  }
  return path.startsWith('/auth/') ? result : result.data
}

export function formatDate(value) {
  if (!value) return ''
  return new Intl.DateTimeFormat('zh-CN', { month: 'short', day: 'numeric' }).format(new Date(value))
}
