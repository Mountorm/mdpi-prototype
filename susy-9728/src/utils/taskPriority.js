// 紧急度判定、排序、筛选和相对时间文案。纯函数，便于单独调整规则。

const HOUR = 60 * 60 * 1000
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

export function filterTasks(list, { role }) {
  if (!role || role === 'all') return list
  return list.filter((task) => task.role === role)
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
