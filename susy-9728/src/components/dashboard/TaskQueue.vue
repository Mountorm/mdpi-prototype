<script setup>
import { computed, ref, watch } from 'vue'
import {
  MButton,
  MChip,
  MHeading,
  MIcon,
  MIconButton,
  MInput,
  MSelect,
  MText,
} from '@mdpi-ui/design-system'
import { ROLES, ROLE_ORDER, TASK_TYPES } from '@/data/dashboard'
import { filterTasks } from '@/utils/taskPriority'
import TaskRowItem from './TaskRowItem.vue'

const props = defineProps({
  tasks: { type: Array, required: true },
  filtered: { type: Array, required: true },
  roleFilter: { type: String, required: true },
  typeFilter: { type: String, required: true },
  timeFilter: { type: String, required: true },
  query: { type: String, required: true },
  now: { type: Date, required: true },
})

const emit = defineEmits([
  'update:roleFilter',
  'update:typeFilter',
  'update:timeFilter',
  'update:query',
  'open',
])

const presentRoles = computed(() =>
  ROLE_ORDER.filter((role) => props.tasks.some((task) => task.role === role)).map((role) => ({
    role,
    label: ROLES[role].label,
  })),
)

const typeItems = computed(() => {
  const present = new Set(props.tasks.map((task) => task.type))
  return [
    { label: 'All task types', value: 'all' },
    ...Object.entries(TASK_TYPES)
      .filter(([key]) => present.has(key))
      .map(([value, config]) => ({ label: `${ROLES[config.role].label}: ${config.label}`, value })),
  ]
})

// 截止状态直接作为队列的主筛选：三个数字是同一批任务的时间切面，
// 计数按角色 / 类型 / 关键词联动，避免出现“显示 13 条但结果只有 3 条”
const statusItems = computed(() =>
  ['all', 'overdue', 'next_7_days'].map((value) => ({
    value,
    label: value === 'all' ? 'All tasks' : value === 'overdue' ? 'Overdue' : 'Next 7 days',
    count: filterTasks(
      props.tasks,
      {
        role: props.roleFilter,
        type: props.typeFilter,
        time: value,
        query: props.query,
      },
      props.now,
    ).length,
  })),
)

const hasActiveFilters = computed(
  () =>
    props.roleFilter !== 'all' ||
    props.typeFilter !== 'all' ||
    props.timeFilter !== 'all' ||
    props.query.trim() !== '',
)

// 队列默认只露出最紧急的 5 条，避免 13 条把页面拉得过长；展开后可看完，再点收起
const PREVIEW_LIMIT = 5
const expanded = ref(false)

const visibleTasks = computed(() =>
  expanded.value ? props.filtered : props.filtered.slice(0, PREVIEW_LIMIT),
)
const hiddenCount = computed(() => Math.max(props.filtered.length - PREVIEW_LIMIT, 0))

// 筛选条件变化后回到收起态，避免“改完筛选还停在上一次的展开状态”
watch(
  () => [props.roleFilter, props.typeFilter, props.timeFilter, props.query],
  () => {
    expanded.value = false
  },
)

const typeModel = computed({  get: () => typeItems.value.find((item) => item.value === props.typeFilter) ?? typeItems.value[0],
  set: (item) => emit('update:typeFilter', item?.value ?? 'all'),
})

function selectRole(role) {
  emit('update:roleFilter', role)
}

function onRoleChip(role, selected) {
  // 再点一次已选中的角色回到 All
  emit('update:roleFilter', selected ? role : 'all')
}

function clearFilters() {
  emit('update:roleFilter', 'all')
  emit('update:typeFilter', 'all')
  emit('update:timeFilter', 'all')
  emit('update:query', '')
}
</script>

<template>
  <section
    aria-labelledby="task-queue-heading"
    class="task-queue rounded border border-color-default bg-default p-4 lg:p-5"
  >
    <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
      <MHeading id="task-queue-heading" variant="h2" style-variant="h6">Needs your attention ({{ tasks.length }})</MHeading>

      <!-- 截止状态和队列标题放在一起：这里既是状态总览，也是时间筛选 -->
      <div class="deadline-filter flex flex-wrap items-center gap-2" role="group" aria-label="Filter tasks by deadline">
        <MButton
          v-for="item in statusItems"
          :key="item.value"
          variant="secondary"
          size="sm"
          :active="timeFilter === item.value"
          :aria-pressed="timeFilter === item.value"
          @click="emit('update:timeFilter', item.value)"
        >
          {{ item.label }}
          <span class="ml-1 tabular-nums opacity-70">{{ item.count }}</span>
        </MButton>
      </div>
    </div>

    <div class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center gap-2">
        <MChip class="!w-auto" :closable="false" :model-value="roleFilter === 'all'" @update:model-value="selectRole('all')">All</MChip>
        <MChip
          v-for="item in presentRoles"
          :key="item.role"
          class="!w-auto"
          :closable="false"
          :model-value="roleFilter === item.role"
          @update:model-value="(selected) => onRoleChip(item.role, selected)"
        >
          {{ item.label }}
        </MChip>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <div class="w-full sm:w-[320px]">
          <MSelect v-model="typeModel" :items="typeItems" placeholder="All task types" outlined auto-width />
        </div>
        <div class="min-w-[200px] flex-1">
          <MInput
            :model-value="query"
            type="search"
            outlined
            hide-state-icons
            placeholder="Search tasks..."
            aria-label="Search tasks"
            @update:model-value="emit('update:query', $event)"
          >
            <template #left-icon>
              <MIcon name="search" size="sm" />
            </template>
            <template #right-icon>
              <MIconButton
                v-if="query"
                icon="close"
                size="sm"
                a11y-text="Clear search"
                @click="emit('update:query', '')"
              />
            </template>
          </MInput>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2">
        <!-- <MText text-style="xs" class="text-color-subtle">Sorted by urgency</MText> -->
        <MText text-style="xs" class="text-color-subtle">
          Showing {{ visibleTasks.length }} of {{ filtered.length || tasks.length }}
        </MText>
        <MButton v-if="hasActiveFilters" variant="tertiary" size="sm" class="queue-inline-action" @click="clearFilters">Clear filters</MButton>
      </div>
    </div>

    <div class="mt-4">
      <div v-if="tasks.length === 0" class="rounded border border-dashed border-color-default bg-default p-8 text-center">
        <MText text-style="sm" class="block text-color-default">You're all caught up</MText>
      </div>

      <div
        v-else-if="filtered.length === 0"
        class="rounded border border-dashed border-color-default bg-default p-8 text-center"
      >
        <MText text-style="sm" class="block text-color-default">No tasks match your filters</MText>
      </div>

      <!-- 列表式队列：一行一条任务，整行悬停变灰；默认只显示前 5 条 -->
      <template v-else>
        <div class="task-list -mx-2 flex flex-col">
          <TaskRowItem
            v-for="task in visibleTasks"
            :key="task.id"
            :task="task"
            :now="now"
            @open="emit('open', task)"
          />
        </div>

        <!-- 还有未展示的任务时给入口；展开后可以再收起 -->
        <div
          v-if="hiddenCount > 0 || expanded"
          class="mt-2 flex justify-center pt-1"
        >
          <!-- 标签不显示数量，more / less 两种状态的字重和字号完全一致 -->
          <MButton variant="tertiary" size="sm" class="queue-inline-action" @click="expanded = !expanded">
            {{ expanded ? 'Show less' : 'Show more' }}
          </MButton>
        </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
/* tertiary 的悬停下划线由组件 ::after 画在按钮底部，高度是 0.5 个间距单位（2px）；
   13px 字号下偏粗，队列里的行内动作统一压到 1px，交互不变 */
.queue-inline-action::after {
  height: 1px;
}

/* 组件自带的 active 只有一层浅灰底，在白色面板上不够清楚；
   只补品牌色描边和文字，不重写按钮样式 */
.deadline-filter :deep(.m-button--active) {
  border-color: var(--color-border-brand);
  color: var(--color-brand-bold);
}

/* 角色 Chip 用来切换筛选，选中态自带的关闭图标会和“再点一次取消”重复 */:deep(.m-chip [aria-label='Close']) {
  display: none;
}

/* 搜索框只保留自定义清空按钮：隐藏组件内置 reset、浏览器自带清除图标和输入框自身的焦点框，
   避免出现多个 × 和双层边框 */
:deep(.m-input__reset-button),
:deep(input[type='search']::-webkit-search-cancel-button) {
  display: none;
}

/* 焦点环统一由 susy-frame.css 处理，避免和组件的描边叠成双层框 */
</style>
