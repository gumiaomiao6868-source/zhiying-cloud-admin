export function formatDate(date = new Date(), separator = '-') {
  const d = date instanceof Date ? date : new Date(date)
  const pad = (n) => String(n).padStart(2, '0')
  return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join(separator)
}

export function formatDateTime(value = new Date()) {
  const d = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  const pad = (n) => String(n).padStart(2, '0')
  return `${formatDate(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

export function formatCurrency(value, prefix = '¥') {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return '—'
  return `${prefix}${amount.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
}

export function getGreeting(date = new Date()) {
  const hour = date.getHours()
  if (hour < 6) return '凌晨好'
  if (hour < 9) return '早上好'
  if (hour < 12) return '上午好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']

export function getWeekdayLabel(date = new Date()) {
  return `星期${WEEKDAYS[date.getDay()]}`
}
