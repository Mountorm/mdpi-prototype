<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { MButton, MIconButton, MToast } from '@mdpi-ui/design-system'
import ActivitySummary from '@/components/dashboard/ActivitySummary.vue'
import AnchorNav from '@/components/dashboard/AnchorNav.vue'
import CertificatesPanel from '@/components/dashboard/CertificatesPanel.vue'
import CollectionPanel from '@/components/dashboard/CollectionPanel.vue'
import TopicPanel from '@/components/dashboard/TopicPanel.vue'
import DashboardCustomizeModal from '@/components/dashboard/DashboardCustomizeModal.vue'
import ProfileCard from '@/components/dashboard/ProfileCard.vue'
import TaskQueue from '@/components/dashboard/TaskQueue.vue'
import StatusOverviewSection from '@/components/dashboard/StatusOverviewSection.vue'
import LegacyInternalEditorSection from '@/components/dashboard/LegacyInternalEditorSection.vue'
import RailPanel from '@/components/dashboard/RailPanel.vue'
import ResourcesPanel from '@/components/dashboard/ResourcesPanel.vue'
import {
  CERTIFICATE_ENTRIES,
  CURRENT_USER,
  CURRENT_USER_ROLES,
  JOURNAL_MANAGEMENT,
  MANAGEMENT_PANELS,
  REVIEW_OVERVIEW,
  RESOURCE_GROUPS,
  SPECIAL_ISSUE_ITEMS,
  SPECIAL_ISSUE_OVERVIEW,
  SUBMISSION_OVERVIEW,
  TOPIC_ITEMS,
  TOPIC_OVERVIEW,
  mockNow,
  recentReviews,
  recentSubmissions,
  tasks,
} from '@/data/dashboard'
import { filterTasks, sortTasks } from '@/utils/taskPriority'

const roleFilter = ref('all')

const toastOpen = ref(false)

const sortedTasks = computed(() => sortTasks(tasks, mockNow))
const filteredTasks = computed(() =>
  filterTasks(sortedTasks.value, { role: roleFilter.value }),
)

// 演示用户有 Author 角色；没有 Author 角色时应隐藏进行中
const hasAuthorRole = computed(() => CURRENT_USER_ROLES.includes('author'))

// 管理入口按角色逐块出现：主编 / 栏目主编共用一个入口，客编单独一块
const managementPanels = computed(() =>
  MANAGEMENT_PANELS.filter((panel) =>
    panel.roles.some((role) => CURRENT_USER_ROLES.includes(role)),
  ),
)

// Resources 按账号角色显示分组；没有可用资源时整块不渲染
const resourceGroups = computed(() =>
  RESOURCE_GROUPS.filter(
    (group) =>
      group.items.length > 0 &&
      group.roles.some((role) => CURRENT_USER_ROLES.includes(role)),
  ),
)

// 证书入口按当前账号的角色 / 资格过滤；没有可下载证书时整块不渲染
const certificateEntries = computed(() =>
  CERTIFICATE_ENTRIES.filter((entry) =>
    entry.roles.some((role) => CURRENT_USER_ROLES.includes(role)),
  ),
)

// 编委角色按期刊分别授予，同一账号可以管理多本期刊；模块内切换，状态数字和编委人数随期刊变化
const selectedJournal = ref(JOURNAL_MANAGEMENT[0])

const journalPanel = computed(() => {
  const panel = managementPanel('journals-sections')
  if (!panel) return null
  return {
    ...panel,
    items: selectedJournal.value?.items ?? [],
  }
})

const hasReviewerRole = computed(() => CURRENT_USER_ROLES.includes('reviewer'))

// 特刊卡片只展示 Online，或 Closed 且已发表不少于 5 篇的条目；
// 未达标的 Closed 只出现在顶部计数里
const specialIssueItems = computed(() =>
  SPECIAL_ISSUE_ITEMS.filter(
    (item) =>
      item.status === 'Online' ||
      (item.status === 'Closed' && (item.published ?? 0) >= 5),
  ),
)

// 可自定义的只有右栏模块；待办队列是分诊入口，固定不动，也不允许隐藏
const MODULE_STORAGE_KEY = 'susy-dashboard-modules-v2'

const dashboardModules = computed(() => {
  const modules = []
  if (hasAuthorRole.value) modules.push({ id: 'in-progress', title: 'My submissions' })
  for (const panel of managementPanels.value) modules.push({ id: panel.id, title: panel.title })
  if (hasReviewerRole.value) modules.push({ id: 'peer-review', title: 'Review' })
  modules.push({ id: 'activity', title: 'Activity' })
  // Certificates 和 Resources 只展示入口，按当前账号可用内容决定是否出现
  if (certificateEntries.value.length) modules.push({ id: 'certificates', title: 'Certificates' })
  if (resourceGroups.value.length) modules.push({ id: 'resources', title: 'Resources' })
  return modules
})

function defaultModuleLayout(modules) {
  return modules.map((module) => ({ id: module.id, visible: true }))
}

// 保存的是顺序和显隐；角色变化后，已不存在的模块自动丢弃，新模块补在末尾
function readModuleLayout(modules) {
  const defaults = defaultModuleLayout(modules)
  let saved = null
  try {
    saved = JSON.parse(localStorage.getItem(MODULE_STORAGE_KEY) ?? 'null')
  } catch {
    return defaults
  }
  if (!Array.isArray(saved)) return defaults

  const remaining = new Map(defaults.map((module) => [module.id, module]))
  const ordered = []
  for (const entry of saved) {
    const base = remaining.get(entry?.id)
    if (!base) continue
    ordered.push({ id: base.id, visible: entry.visible !== false })
    remaining.delete(base.id)
  }
  return [...ordered, ...remaining.values()]
}

const moduleLayout = ref(readModuleLayout(dashboardModules.value))
const customizeOpen = ref(false)

const customizeModules = computed(() =>
  moduleLayout.value.map((module) => ({
    ...module,
    title: dashboardModules.value.find((item) => item.id === module.id)?.title ?? module.id,
  })),
)

const visibleModules = computed(() =>
  moduleLayout.value
    .filter((module) => module.visible)
    .map((module) => dashboardModules.value.find((item) => item.id === module.id))
    .filter(Boolean),
)

// 左右锚点导航列出全部可见区域；顶部 tab 只放模块，Profile 和队列始终显示在上面
const anchorItems = computed(() => [
  { id: 'profile', title: 'Profile' },
  { id: 'tasks', title: 'Needs attention' },
  ...visibleModules.value.map((module) => ({ id: module.id, title: module.title })),
])

const tabItems = computed(() =>
  visibleModules.value.map((module) => ({ id: module.id, title: module.title })),
)

// 原型里可切换两种导航形态，默认使用右侧锚点导航
const ANCHOR_STORAGE_KEY = 'susy-dashboard-anchor-style-v2'
function readAnchorStyle() {
  try {
    const saved = localStorage.getItem(ANCHOR_STORAGE_KEY)
    if (saved === 'top' || saved === 'right') return saved
  } catch {
    // 隐私模式下读取失败，使用默认值
  }
  return 'right'
}
const anchorStyle = ref(readAnchorStyle())
const activeTab = ref(tabItems.value[0]?.id ?? 'activity')

watch(anchorStyle, (value) => {
  try {
    localStorage.setItem(ANCHOR_STORAGE_KEY, value)
  } catch {
    // 隐私模式下 localStorage 不可写，原型按当前会话生效即可
  }
})

// 模块被隐藏或自定义顺序变化后，当前 tab 失效就回到第一个
watch(
  () => tabItems.value.map((item) => item.id).join(','),
  () => {
    if (!tabItems.value.some((item) => item.id === activeTab.value)) {
      activeTab.value = tabItems.value[0]?.id ?? ''
    }
  },
)

function selectTab(id) {
  activeTab.value = id
  nextTick(() => {
    const el = document.getElementById(`section-${id}`)
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  })
}

watch(
  moduleLayout,
  (layout) => {
    try {
      localStorage.setItem(MODULE_STORAGE_KEY, JSON.stringify(layout))
    } catch {
      // 隐私模式下 localStorage 不可写，原型按当前会话生效即可
    }
  },
  { deep: true },
)

function toggleModule(id, visible) {
  const module = moduleLayout.value.find((item) => item.id === id)
  if (module) module.visible = visible
}

function reorderModules(ids) {
  const byId = new Map(moduleLayout.value.map((module) => [module.id, module]))
  const next = []
  for (const id of ids) {
    const module = byId.get(id)
    if (!module) continue
    next.push(module)
    byId.delete(id)
  }
  // 防御异常顺序：未被列出的模块按原顺序补回
  for (const module of moduleLayout.value) {
    if (byId.has(module.id)) next.push(module)
  }
  moduleLayout.value = next
}

function resetModuleLayout() {
  moduleLayout.value = defaultModuleLayout(dashboardModules.value)
}

function managementPanel(id) {
  return managementPanels.value.find((panel) => panel.id === id)
}

function showPrototypeToast() {
  toastOpen.value = true
}
</script>

<template>
  <!-- 主体白底，四周保留外框的灰色边距；左右再按容器宽度留出白边 -->
  <div class="dashboard-shell flex flex-col gap-6 rounded bg-default py-5 lg:py-6">
    <AnchorNav
      v-if="anchorStyle !== 'top'"
      :items="anchorItems"
      :variant="anchorStyle"
    />

    <!-- 身份与角色放在最上方，替代原来的问候语：姓名本身就是页面标题 -->
    <div id="section-profile" class="anchor-section">
      <ProfileCard :user="CURRENT_USER">
        <template #actions>
          <MButton variant="tertiary" size="sm" class="profile-edit-action" @click="showPrototypeToast">
            Edit profile
          </MButton>
          <MIconButton
            icon="tune"
            size="sm"
            a11y-text="Customize dashboard"
            title="Customize dashboard"
            @click="customizeOpen = true"
          />
        </template>
      </ProfileCard>
    </div>

    <div id="section-tasks" class="anchor-section">
      <!-- 队列占满整行，右侧统计改为下方整宽横列，避免窄栏挤压队列 -->
      <TaskQueue
        v-model:role-filter="roleFilter"
        :tasks="sortedTasks"
        :filtered="filteredTasks"
        :now="mockNow"
        @open="showPrototypeToast"
      />
    </div>

    <AnchorNav
      v-if="anchorStyle === 'top' && tabItems.length"
      :items="tabItems"
      :active-id="activeTab"
      variant="top"
      @select="selectTab"
    />

    <aside aria-label="Your activity, manuscripts and management" class="flex flex-col gap-6">
      <div
        v-for="module in visibleModules"
        v-show="anchorStyle !== 'top' || activeTab === module.id"
        :key="module.id"
        :id="`section-${module.id}`"
        class="anchor-section"
      >
        <ActivitySummary v-if="module.id === 'activity'" @select="showPrototypeToast" />
        <StatusOverviewSection
          v-else-if="module.id === 'in-progress'"
          heading="My submissions"
          heading-id="my-submissions-heading"
          action-label="Show all"
          :overview="SUBMISSION_OVERVIEW"
          recent-title="Recent submissions"
          :items="recentSubmissions"
          @open="showPrototypeToast"
          @view-all="showPrototypeToast"
          @select="showPrototypeToast"
        />
        <!-- 审稿模块：只对 Reviewer 出现，结构同 My submissions，列出近期审过的稿件 -->
        <StatusOverviewSection
          v-else-if="module.id === 'peer-review'"
          heading="Review"
          heading-id="review-heading"
          action-label="Show all reviews"
          :overview="REVIEW_OVERVIEW"
          recent-title="Recently reviewed"
          :items="recentReviews"
          @open="showPrototypeToast"
          @view-all="showPrototypeToast"
          @select="showPrototypeToast"
        />
        <!-- 期刊管理入口（主编、栏目主编等有期刊后台权限的角色）：可管理多本期刊时在标题行切换 -->
        <RailPanel
          v-else-if="module.id === 'journals-sections'"
          :panel="journalPanel"
          :boards="selectedJournal.boards"
          @open="showPrototypeToast"
          @select="showPrototypeToast"
        >
          <template #controls>
            <div class="-ml-1 flex flex-wrap items-end gap-6" role="group" aria-label="Journal">
              <button
                v-for="journal in JOURNAL_MANAGEMENT"
                :key="journal.id"
                type="button"
                class="journal-tab"
                :class="{ 'is-active': selectedJournal.id === journal.id }"
                :aria-pressed="selectedJournal.id === journal.id"
                @click="selectedJournal = journal"
              >
                <img class="journal-tab-logo" :src="journal.logo" alt="" aria-hidden="true" />
                {{ journal.label }}
              </button>
            </div>
          </template>
        </RailPanel>
        <!-- 特刊和 Topical Collection 是同一张表，一个模块展示；Topic 用另一套状态 -->
        <CollectionPanel
          v-else-if="module.id === 'special-issues'"
          :panel="managementPanel(module.id)"
          :overview="SPECIAL_ISSUE_OVERVIEW"
          :items="specialIssueItems"
          @open="showPrototypeToast"
          @view-all="showPrototypeToast"
          @select="showPrototypeToast"
        />
        <TopicPanel
          v-else-if="module.id === 'topics'"
          :panel="managementPanel(module.id)"
          :overview="TOPIC_OVERVIEW"
          :items="TOPIC_ITEMS"
          @open="showPrototypeToast"
          @view-all="showPrototypeToast"
          @select="showPrototypeToast"
        />
        <ResourcesPanel
          v-else-if="module.id === 'resources'"
          :groups="resourceGroups"
          @select="showPrototypeToast"
        />
        <CertificatesPanel
          v-else-if="module.id === 'certificates'"
          :items="certificateEntries"
          @select="showPrototypeToast"
        />
        <!-- 其余管理入口的兜底，当前没有角色命中 -->
        <RailPanel
          v-else
          :panel="managementPanel(module.id)"
          @open="showPrototypeToast"
        />
      </div>

      <div
        v-if="visibleModules.length === 0"
        class="rounded border border-dashed border-color-default bg-default p-4 text-center"
      >
        <p class="text-[13px] text-color-subtle">All modules are hidden.</p>
        <MButton variant="tertiary" size="sm" class="mt-2" @click="customizeOpen = true">
          Customize
        </MButton>
      </div>
    </aside>

    <LegacyInternalEditorSection v-if="anchorStyle !== 'top'" />

    <DashboardCustomizeModal
      v-model="customizeOpen"
      :modules="customizeModules"
      v-model:anchor-style="anchorStyle"
      @toggle="toggleModule"
      @reorder="reorderModules"
      @reset="resetModuleLayout"
    />

    <MToast v-model="toastOpen" variant="info" position="top-right" :timeout="4000">
      This is a prototype. The business page is not connected yet.
    </MToast>
  </div>
</template>

<style scoped>
/* 内容不贴白底边缘：左右留白按容器宽度自适应，窄屏保底 20px。
   实际内容最大宽 1160px，并整体左移 48px（右侧白边更宽，给右侧锚点导航留位置）；
   用内边距而不是外边距，留出来的是白底，不会露出外框灰底 */
.dashboard-shell {
  --content-max: 1160px;
  --content-shift: 48px;
  --shell-pad-base: max(clamp(20px, 5%, 96px), calc((100% - var(--content-max)) / 2));
  --shell-pad-left: max(20px, calc(var(--shell-pad-base) - var(--content-shift)));
  --shell-pad-right: max(20px, calc(var(--shell-pad-base) + var(--content-shift)));
  position: relative;
  padding-left: var(--shell-pad-left);
  padding-right: var(--shell-pad-right);
}

/* 锚点跳转时给吸顶顶栏和锚点导航留出位置 */
.anchor-section {
  scroll-margin-top: calc(var(--susy-sidebar-top, 64px) + 52px);
}

/* 与队列里的行内动作一致，把 tertiary 的悬停下划线压到 1px */
.profile-edit-action::after {
  height: 1px;
}

/* 期刊切换用纯文字 tab：只用颜色和下划线表达状态，不加底色，也不和下方分隔线粘连 */
.journal-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 2px 4px 6px;
  border-bottom: 2px solid transparent;
  background: none;
  color: var(--color-text-subtle);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.15s, border-color 0.15s;
}

.journal-tab:hover {
  border-bottom-color: var(--color-border-subtle);
  color: var(--color-text-default);
}

.journal-tab:active {
  border-bottom-color: var(--color-border-brand);
  color: var(--color-text-brand-bold);
}

.journal-tab.is-active {
  border-bottom-color: var(--color-border-brand);
  color: var(--color-text-brand-bold);
  font-weight: 600;
}

.journal-tab.is-active:hover {
  border-bottom-color: var(--color-border-brand);
  color: var(--color-text-brand-bold);
}

.journal-tab:focus-visible {
  border-radius: 2px;
  outline: 2px solid var(--color-border-brand);
  outline-offset: 2px;
}

.journal-tab-logo {
  width: 18px;
  height: 18px;
  flex: none;
  border-radius: 2px;
  object-fit: cover;
  object-position: left center;
}

@media (prefers-reduced-motion: reduce) {
  .journal-tab {
    transition: none;
  }
}
</style>
