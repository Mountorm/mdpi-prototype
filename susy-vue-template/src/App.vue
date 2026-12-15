<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import SusyHeader from '@/layout/SusyHeader.vue'
import SusySidebar from '@/layout/SusySidebar.vue'
import SusyFooter from '@/layout/SusyFooter.vue'
import { scrollToId } from '@/utils/scroll'

const STORAGE_KEY = 'susy-left-menu-collapsed'
const WIDTH_STORAGE_KEY = 'susy-left-menu-width'
// 侧栏默认 15.875rem（真实 SuSy 的 254px）；收起状态仍由原系统样式固定为 60px
const DEFAULT_SIDEBAR_WIDTH = 254
const MIN_SIDEBAR_WIDTH = 200
const MAX_SIDEBAR_WIDTH = 400
const collapsed = ref(false)
const sidebarWidth = ref(DEFAULT_SIDEBAR_WIDTH)
const resizing = ref(false)
let resizeStartX = 0
let resizeStartWidth = 0

function clampSidebarWidth(value) {
  return Math.min(MAX_SIDEBAR_WIDTH, Math.max(MIN_SIDEBAR_WIDTH, Math.round(value)))
}

function persistSidebarWidth() {
  try {
    localStorage.setItem(WIDTH_STORAGE_KEY, String(sidebarWidth.value))
  } catch {
    // 忽略写入失败
  }
}

function onResizeMove(event) {
  sidebarWidth.value = clampSidebarWidth(resizeStartWidth + event.clientX - resizeStartX)
}

function stopResize() {
  if (!resizing.value) return
  resizing.value = false
  document.body.classList.remove('susy-sidebar-resizing')
  window.removeEventListener('pointermove', onResizeMove)
  window.removeEventListener('pointerup', stopResize)
  window.removeEventListener('pointercancel', stopResize)
  persistSidebarWidth()
}

function startResize(event) {
  if (collapsed.value) return
  event.preventDefault()
  resizing.value = true
  resizeStartX = event.clientX
  resizeStartWidth = sidebarWidth.value
  document.body.classList.add('susy-sidebar-resizing')
  window.addEventListener('pointermove', onResizeMove)
  window.addEventListener('pointerup', stopResize)
  window.addEventListener('pointercancel', stopResize)
}

// 键盘可达：方向键微调 8px，Shift 加速到 40px，Home/End 直接到边界
function onResizeKey(event) {
  const step = event.shiftKey ? 40 : 8
  if (event.key === 'ArrowLeft') sidebarWidth.value = clampSidebarWidth(sidebarWidth.value - step)
  else if (event.key === 'ArrowRight') sidebarWidth.value = clampSidebarWidth(sidebarWidth.value + step)
  else if (event.key === 'Home') sidebarWidth.value = MIN_SIDEBAR_WIDTH
  else if (event.key === 'End') sidebarWidth.value = MAX_SIDEBAR_WIDTH
  else return
  event.preventDefault()
  persistSidebarWidth()
}

// 侧栏的吸附位置要跟着顶栏的真实高度走：顶栏内容换行或被字体撑高时，
// 固定写 4rem 会让侧栏顶部钻到顶栏下面
let headerEl = null
let headerObserver = null
let footerEl = null
let footerObserver = null
let overlapTicking = false

function syncHeaderHeight() {
  if (!headerEl) return
  const headerH = Math.round(headerEl.getBoundingClientRect().height)
  // 侧栏在文档流里位于 #container 的内边距之内，吸附时保留这段距离，
  // 否则一滚动就会比静止状态高 10px，像和顶栏贴住/重合
  const container = document.querySelector('#container')
  const containerPad = container ? parseFloat(getComputedStyle(container).paddingTop) || 0 : 0
  const style = document.documentElement.style
  style.setProperty('--susy-header-h', `${headerH}px`)
  style.setProperty('--susy-container-pad', `${containerPad}px`)
  style.setProperty('--susy-sidebar-top', `${headerH + containerPad}px`)
}

// 滚动到底部时 footer 会进入视口；侧栏贴在视口里，需要同步让出 footer 占的高度，
// 否则侧栏会被容器底边顶上去，顶部菜单项跑到可视区域外
function syncFooterOverlap() {
  if (!footerEl) return
  const overlap = Math.max(0, Math.round(window.innerHeight - footerEl.getBoundingClientRect().top))
  document.documentElement.style.setProperty('--susy-footer-overlap', `${overlap}px`)
}

function onWindowScroll() {
  if (overlapTicking) return
  overlapTicking = true
  requestAnimationFrame(() => {
    syncFooterOverlap()
    overlapTicking = false
  })
}

onMounted(() => {
  try {
    collapsed.value = localStorage.getItem(STORAGE_KEY) === '1'
    const savedWidth = Number(localStorage.getItem(WIDTH_STORAGE_KEY))
    if (Number.isFinite(savedWidth) && savedWidth > 0) {
      sidebarWidth.value = clampSidebarWidth(savedWidth)
    }
  } catch {
    // 无痕模式等场景下读取失败，保持默认展开和默认宽度
  }

  headerEl = document.querySelector('#susy-prototype-app > header')
  if (headerEl) {
    syncHeaderHeight()
    headerObserver = new ResizeObserver(syncHeaderHeight)
    headerObserver.observe(headerEl)
  }

  footerEl = document.querySelector('#susy-prototype-app #footer')
  if (footerEl) {
    syncFooterOverlap()
    window.addEventListener('scroll', onWindowScroll, { passive: true })
    window.addEventListener('resize', syncFooterOverlap, { passive: true })
    footerObserver = new ResizeObserver(syncFooterOverlap)
    footerObserver.observe(footerEl)
    const contentEl = document.querySelector('.susy-ds-content')
    if (contentEl) footerObserver.observe(contentEl)
  }
})

onBeforeUnmount(() => {
  headerObserver?.disconnect()
  footerObserver?.disconnect()
  window.removeEventListener('scroll', onWindowScroll)
  window.removeEventListener('resize', syncFooterOverlap)
  window.removeEventListener('pointermove', onResizeMove)
  window.removeEventListener('pointerup', stopResize)
  window.removeEventListener('pointercancel', stopResize)
  document.body.classList.remove('susy-sidebar-resizing')
})

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, collapsed.value ? '1' : '0')
  } catch {
    // 忽略写入失败
  }
}

function toggleMenu() {
  collapsed.value = !collapsed.value
  persist()
}

// 收起状态点击菜单图标：展开侧栏；带 key 时再定位到该分类
// （主页的组件入口不带 key，由侧栏自己跳转到组件页）
function expandAndGo(key) {
  if (collapsed.value) {
    collapsed.value = false
    persist()
  }
  if (key) nextTick(() => scrollToId(key))
}
</script>

<template>
  <div id="susy-prototype-app">
    <SusyHeader />

    <div class="off-canvas-wrapper">
      <div class="off-canvas-content" data-off-canvas-content>
        <div id="container">
          <div id="main" class="grid-x">
            <div
              id="left-menu-main-container"
              class="show-for-large"
              :class="{ 'left-menu-collapsed': collapsed, 'susy-sidebar-resizing': resizing }"
              :style="{ '--susy-sidebar-width': `${sidebarWidth}px` }"
            >
              <div class="left-menu-container">
                <SusySidebar @expand="expandAndGo" />
              </div>
              <div class="left-menu-footer">
                <span
                  class="left-toggle-button ms ms-filled !tw-text-color-default tw-mx-4"
                  role="button"
                  tabindex="0"
                  :aria-expanded="collapsed ? 'false' : 'true'"
                  :aria-label="collapsed ? 'Expand navigation' : 'Collapse navigation'"
                  :title="collapsed ? 'Expand navigation' : 'Collapse navigation'"
                  @click="toggleMenu"
                  @keydown.enter.prevent="toggleMenu"
                  @keydown.space.prevent="toggleMenu"
                >right_panel_open</span>
              </div>

              <!-- 右侧拖拽条：只在展开状态出现，宽度上下界见脚本常量 -->
              <span
                v-if="!collapsed"
                class="susy-sidebar-resizer"
                role="separator"
                aria-orientation="vertical"
                aria-label="Resize navigation"
                :aria-valuemin="MIN_SIDEBAR_WIDTH"
                :aria-valuemax="MAX_SIDEBAR_WIDTH"
                :aria-valuenow="sidebarWidth"
                title="Drag to resize navigation"
                tabindex="0"
                @pointerdown="startResize"
                @keydown="onResizeKey"
              ></span>
            </div>

            <!-- v-3：SuSy 线上样式中带 :not(.v-3) 守卫，放进该标记可让内容区不受旧框架样式影响 -->
            <div class="cell small-12 medium-12 large-auto susy-ds-content v-3">
              <router-view />
            </div>
          </div>
        </div>

        <SusyFooter />
      </div>
    </div>
  </div>
</template>
