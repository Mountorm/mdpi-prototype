<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  items: { type: Array, required: true },
  variant: { type: String, default: 'top' },
  // 传入后进入受控模式（顶部 tab 切换），不滚动页面、不自动追踪滚动位置
  activeId: { type: String, default: null },
})

const emit = defineEmits(['select'])

const localActive = ref('')
const visible = ref(props.variant === 'top')
const displayActive = computed(() => props.activeId ?? localActive.value)

let ticking = false
let resizeObserver = null

function sectionTop(id) {
  const el = document.getElementById(`section-${id}`)
  if (!el) return null
  return el.getBoundingClientRect().top
}

function updateActive() {
  if (props.activeId !== null) return
  const offset = 120
  let current = props.items[0]?.id ?? ''
  for (const item of props.items) {
    const top = sectionTop(item.id)
    if (top !== null && top <= offset) current = item.id
  }
  localActive.value = current
}

// 右侧导航挂在 Dashboard 白底容器内，位置用容器自身的右留白计算（见 CSS），
// 这里只判断留白够不够，避免压住正文；侧栏收起或拖动后容器宽度变化会重新判断
function updateVisibility() {
  if (props.variant === 'top') {
    visible.value = true
    return
  }
  const shell = document.querySelector('.dashboard-shell')
  if (!shell) return
  const cs = window.getComputedStyle(shell)
  const padRight = parseFloat(cs.paddingRight) || 0
  visible.value = padRight >= 176 + 24
}

function onScroll() {
  if (ticking) return
  ticking = true
  requestAnimationFrame(() => {
    updateActive()
    ticking = false
  })
}

function onResize() {
  updateActive()
  updateVisibility()
}

function go(id) {
  if (props.activeId !== null) {
    emit('select', id)
    return
  }
  const el = document.getElementById(`section-${id}`)
  if (!el) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  localActive.value = id
}

onMounted(() => {
  if (props.activeId !== null) return
  updateActive()
  updateVisibility()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize, { passive: true })
  const shell = document.querySelector('.dashboard-shell')
  if (shell && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(onResize)
    resizeObserver.observe(shell)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onResize)
  resizeObserver?.disconnect()
})

watch(
  () => props.items.map((item) => item.id).join(','),
  () => nextTick(() => {
    updateActive()
    updateVisibility()
  }),
)

watch(
  () => props.variant,
  () => nextTick(() => {
    updateActive()
    updateVisibility()
  }),
)
</script>

<template>
  <nav
    :class="['anchor-nav', `anchor-nav--${variant}`, { 'is-visible': visible }]"
    aria-label="Dashboard sections"
  >
    <div class="anchor-nav__list">
      <a
        v-for="item in items"
        :key="item.id"
        :href="`#section-${item.id}`"
        :class="['anchor-link', { 'is-active': displayActive === item.id }]"
        :aria-current="displayActive === item.id ? (variant === 'top' ? 'page' : 'location') : undefined"
        :title="item.title"
        @click.prevent="go(item.id)"
      >
        {{ item.title }}
      </a>
    </div>
  </nav>
</template>

<style scoped>
.anchor-link {
  color: var(--color-text-subtle);
  text-decoration: none;
  transition: color 0.15s, border-color 0.15s, background-color 0.15s;
}

.anchor-link:hover,
.anchor-link:focus-visible {
  color: var(--color-text-default);
}

.anchor-link.is-active {
  color: var(--color-text-brand-bold);
}

.anchor-link:focus-visible {
  outline: 2px solid var(--color-border-brand);
  outline-offset: 2px;
}

/* 顶部：tab 切换栏，滚动时贴在顶栏下面 */
.anchor-nav--top {
  position: sticky;
  top: var(--susy-sidebar-top, calc(54px + 10px));
  z-index: 15;
  border-bottom: 1px solid var(--color-border-subtle);
  background: var(--color-bg-default);
}

.anchor-nav--top .anchor-nav__list {
  display: flex;
  gap: 20px;
  overflow-x: auto;
  padding: 0 2px;
  scrollbar-width: none;
}

.anchor-nav--top .anchor-nav__list::-webkit-scrollbar {
  display: none;
}

.anchor-nav--top .anchor-link {
  flex: none;
  padding: 8px 0;
  border-bottom: 2px solid transparent;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
}

.anchor-nav--top .anchor-link:hover {
  border-bottom-color: var(--color-border-subtle);
}

.anchor-nav--top .anchor-link.is-active {
  border-bottom-color: var(--color-border-brand);
}

/* 右侧目录绝对定位在 Dashboard 白底容器内，不依赖视口坐标：
   容器随侧栏收起 / 拖动自动重排，导航位置也跟着走 */
.anchor-nav--right {
  position: absolute;
  top: 0;
  bottom: 0;
  z-index: 20;
  display: none;
  width: 176px;
  right: calc((var(--shell-pad-right, 20px) - 176px) / 2);
  pointer-events: none;
}

.anchor-nav--right.is-visible {
  display: block;
}

.anchor-nav__list {
  pointer-events: auto;
}

/* 右侧纵向目录：左侧目录的镜像，描边和文字靠右 */
.anchor-nav--right .anchor-nav__list {
  position: sticky;
  top: 50vh;
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - var(--susy-sidebar-top, 64px) - 64px);
  overflow-y: auto;
  transform: translateY(-50%);
}

.anchor-nav--right .anchor-link {
  display: block;
  padding: 5px 12px 5px 0;
  border-right: 2px solid var(--color-border-subtle);
  font-size: 12px;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: right;
}

.anchor-nav--right .anchor-link:hover {
  border-right-color: var(--color-border-default);
}

.anchor-nav--right .anchor-link.is-active {
  border-right-color: var(--color-border-brand);
  font-weight: 500;
}

@media (prefers-reduced-motion: reduce) {
  .anchor-link {
    transition: none;
  }
}
</style>
