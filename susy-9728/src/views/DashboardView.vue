<script setup>
import { computed, ref, watch } from 'vue'
import { MButton, MToast } from '@mdpi-ui/design-system'
import ActivitySummary from '@/components/dashboard/ActivitySummary.vue'
import CollectionPanel from '@/components/dashboard/CollectionPanel.vue'
import DashboardCustomizeModal from '@/components/dashboard/DashboardCustomizeModal.vue'
import ProfileCard from '@/components/dashboard/ProfileCard.vue'
import TaskQueue from '@/components/dashboard/TaskQueue.vue'
import StatusOverviewSection from '@/components/dashboard/StatusOverviewSection.vue'
import LegacyInternalEditorSection from '@/components/dashboard/LegacyInternalEditorSection.vue'
import PlaceholderPanel from '@/components/dashboard/PlaceholderPanel.vue'
import RailPanel from '@/components/dashboard/RailPanel.vue'
import {
  CURRENT_USER,
  CURRENT_USER_ROLES,
  JOURNAL_MANAGEMENT,
  MANAGEMENT_PANELS,
  REVIEW_OVERVIEW,
  SPECIAL_ISSUE_ITEMS,
  SPECIAL_ISSUE_OVERVIEW,
  SUBMISSION_OVERVIEW,
  TOPIC_ITEMS,
  TOPIC_OVERVIEW,
  mockNow,
  recentSubmissions,
  tasks,
} from '@/data/dashboard'
import { filterTasks, sortTasks } from '@/utils/taskPriority'

const roleFilter = ref('all')
const typeFilter = ref('all')
const timeFilter = ref('all')
const query = ref('')

const toastOpen = ref(false)

const sortedTasks = computed(() => sortTasks(tasks, mockNow))
const filteredTasks = computed(() =>
  filterTasks(sortedTasks.value, {
    role: roleFilter.value,
    type: typeFilter.value,
    time: timeFilter.value,
    query: query.value,
  }, mockNow),
)

// 演示用户有 Author 角色；没有 Author 角色时应隐藏进行中
const hasAuthorRole = computed(() => CURRENT_USER_ROLES.includes('author'))

// 管理入口按角色逐块出现：主编 / 栏目主编共用一个入口，客编单独一块
const managementPanels = computed(() =>
  MANAGEMENT_PANELS.filter((panel) =>
    panel.roles.some((role) => CURRENT_USER_ROLES.includes(role)),
  ),
)

// 编委角色按期刊分别授予，同一账号可以管理多本期刊；模块内切换，五个数字随期刊变化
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

// 可自定义的只有右栏模块；待办队列是分诊入口，固定不动，也不允许隐藏
const MODULE_STORAGE_KEY = 'susy-dashboard-modules'

const dashboardModules = computed(() => {
  const modules = [{ id: 'activity', title: 'Activity' }]
  if (hasAuthorRole.value) modules.push({ id: 'in-progress', title: 'My submissions' })
  if (hasReviewerRole.value) modules.push({ id: 'peer-review', title: 'Review' })
  for (const panel of managementPanels.value) modules.push({ id: panel.id, title: panel.title })
  // 内容待调研，先占位；不绑定角色，所有用户都能看到自己的资源和证书入口
  modules.push({ id: 'resources', title: 'Resources' })
  modules.push({ id: 'certificates', title: 'Certificates' })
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

function moveModule(id, direction) {
  const index = moduleLayout.value.findIndex((item) => item.id === id)
  const target = index + direction
  if (index < 0 || target < 0 || target >= moduleLayout.value.length) return
  const [module] = moduleLayout.value.splice(index, 1)
  moduleLayout.value.splice(target, 0, module)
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
    <!-- 身份与角色放在最上方，替代原来的问候语：姓名本身就是页面标题 -->
    <ProfileCard :user="CURRENT_USER">
      <template #actions>
        <MButton variant="secondary" size="sm" left-icon="edit" @click="showPrototypeToast">
          Edit profile
        </MButton>
        <MButton variant="secondary" size="sm" left-icon="tune" @click="customizeOpen = true">
          Customize
        </MButton>
      </template>
    </ProfileCard>

    <!-- 队列占满整行，右侧统计改为下方整宽横列，避免窄栏挤压队列 -->
    <TaskQueue
      v-model:role-filter="roleFilter"
      v-model:type-filter="typeFilter"
      v-model:time-filter="timeFilter"
      v-model:query="query"
      :tasks="sortedTasks"
      :filtered="filteredTasks"
      :now="mockNow"
      @open="showPrototypeToast"
    />

    <aside aria-label="Your activity, manuscripts and management" class="flex flex-col gap-6">
      <template v-for="module in visibleModules" :key="module.id">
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
        <!-- 审稿模块：只对 Reviewer 出现，结构同 My submissions，但不列明细，避免和队列重复 -->
        <StatusOverviewSection
          v-else-if="module.id === 'peer-review'"
          heading="Review"
          heading-id="review-heading"
          action-label="Show all reviews"
          :overview="REVIEW_OVERVIEW"
          @open="showPrototypeToast"
          @view-all="showPrototypeToast"
          @select="showPrototypeToast"
        />
        <!-- 期刊管理入口（主编、栏目主编等有期刊后台权限的角色）：可管理多本期刊时在标题行切换 -->
        <RailPanel
          v-else-if="module.id === 'journals-sections'"
          :panel="journalPanel"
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
          :items="SPECIAL_ISSUE_ITEMS"
          @open="showPrototypeToast"
          @view-all="showPrototypeToast"
          @select="showPrototypeToast"
        />
        <CollectionPanel
          v-else-if="module.id === 'topics'"
          :panel="managementPanel(module.id)"
          :overview="TOPIC_OVERVIEW"
          :items="TOPIC_ITEMS"
          @open="showPrototypeToast"
          @view-all="showPrototypeToast"
          @select="showPrototypeToast"
        />
        <!-- 内容待调研：先保留模块位置，自定义里可以开关和排序 -->
        <PlaceholderPanel
          v-else-if="module.id === 'resources'"
          heading="Resources"
          heading-id="resources-heading"
        />
        <PlaceholderPanel
          v-else-if="module.id === 'certificates'"
          heading="Certificates"
          heading-id="certificates-heading"
        />
        <!-- 其余管理入口的兜底，当前没有角色命中 -->
        <RailPanel
          v-else
          :panel="managementPanel(module.id)"
          @open="showPrototypeToast"
        />
      </template>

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

    <LegacyInternalEditorSection />

    <DashboardCustomizeModal
      v-model="customizeOpen"
      :modules="customizeModules"
      @toggle="toggleModule"
      @move="moveModule"
      @reset="resetModuleLayout"
    />

    <MToast v-model="toastOpen" variant="info" position="top-right" :timeout="4000">
      This is a prototype. The business page is not connected yet.
    </MToast>
  </div>
</template>

<style scoped>
/* 内容不贴白底边缘：左右留白按容器宽度自适应，窄屏保底 20px。
   宽屏时用 (容器宽度 - 1250px) / 2 作为留白，把实际内容压到最多 1250px 并居中；
   用内边距而不是外边距，留出来的是白底，不会露出外框灰底 */
.dashboard-shell {
  padding-inline: max(clamp(20px, 5%, 96px), calc((100% - 1250px) / 2));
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
