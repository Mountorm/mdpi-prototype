// 紧急度判定、排序、筛选和相对时间文案。纯函数，便于单独调整规则。

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR
const SHOW_WITHIN_HOURS = 48

export const PRIORITY = {
  overdue: 'overdue',
  soon: 'soon',
  normal: 'normal',
}

const GROUP_ORDER = [PRIORITY.overdue, PRIORITY.soon, PRIORITY.normal]

export function priorityOf(task, now) {
  const due = task.dueAt ? new Date(task.dueAt).getTime() : null
  const current = now.getTime()

  if (due !== null && due <= current) return PRIORITY.overdue
  if (due !== null && due - current <= SHOW_WITHIN_HOURS * HOUR) return PRIORITY.soon
  return PRIORITY.normal
}

function timeValue(iso) {
  return iso ? new Date(iso).getTime() : null
}

export function sortTasks(list, now) {
  return [...list].sort((a, b) => {
    const pa = GROUP_ORDER.indexOf(priorityOf(a, now))
    const pb = GROUP_ORDER.indexOf(priorityOf(b, now))
    if (pa !== pb) return pa - pb

    const dueA = timeValue(a.dueAt)
    const dueB = timeValue(b.dueAt)

    if (dueA !== null && dueB !== null) return dueA - dueB
    if (dueA !== null) return -1
    if (dueB !== null) return 1

    // 都没有截止日期时，进入队列越久越靠前
    const ageA = timeValue(a.sinceAt) ?? Number.POSITIVE_INFINITY
    const ageB = timeValue(b.sinceAt) ?? Number.POSITIVE_INFINITY
    return ageA - ageB
  })
}

// 只搜用户看得到的字段：编号（稿件 hash，SI/Topic 为空）和标题
function normalizedId(value) {
  return value.toLowerCase()
}

function matchesQuery(task, query) {
  const keyword = query.trim().toLowerCase()
  if (!keyword) return true

  const compactKeyword = keyword.replace(/-/g, '')
  const fields = [task.code, task.title].filter(Boolean)

  return fields.some((field) => {
    const value = normalizedId(field)
    if (value.includes(keyword)) return true
    // 输入 2412 也能命中 animals-2412
    return value.replace(/-/g, '').includes(compactKeyword)
  })
}

function matchesTime(task, timeFilter, now) {
  if (timeFilter === 'all') return true
  if (!task.dueAt) return false

  const due = new Date(task.dueAt).getTime()
  const current = now.getTime()

  if (timeFilter === 'overdue') return due <= current
  if (timeFilter === 'next_7_days') {
    return due > current && due <= current + 7 * DAY
  }
  return true
}

export function filterTasks(list, { role, type, time, query }, now) {
  return list.filter((task) => {
    if (role !== 'all' && task.role !== role) return false
    if (type !== 'all' && task.type !== type) return false
    if (!matchesTime(task, time, now)) return false
    return matchesQuery(task, query)
  })
}

// 最近动作 / 更新时间的短日期，例如 18 Nov
export function shortDate(iso) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(new Date(iso))
}

// 待办卡片的截止日期：带 Due 前缀和年份，避免跨年时把 2 Jan 误读成过去
export function dueDateLabel(iso) {
  const date = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso))
  return `Due ${date}`
}

export function fullDateTime(iso) {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

export function todayText(date) {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}
