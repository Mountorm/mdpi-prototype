<script setup>
import { computed, ref, watch } from 'vue'
import { MButton, MHeading, MText } from '@mdpi-ui/design-system'
import { ROLES, ROLE_ORDER } from '@/data/dashboard'
import TaskRowItem from './TaskRowItem.vue'

const props = defineProps({
  tasks: { type: Array, required: true },
  filtered: { type: Array, required: true },
  roleFilter: { type: String, required: true },
  now: { type: Date, required: true },
})

const emit = defineEmits(['update:roleFilter', 'open'])

const presentRoles = computed(() =>
  ROLE_ORDER.filter((role) => props.tasks.some((task) => task.role === role)).map((role) => ({
    role,
    label: ROLES[role].label,
  })),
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
  () => props.roleFilter,
  () => {
    expanded.value = false
  },
)

function selectRole(role) {
  emit('update:roleFilter', role)
}
</script>

<template>
  <section
    aria-labelledby="task-queue-heading"
    class="task-queue rounded border border-color-default bg-default p-4 lg:p-5"
  >
    <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
      <MHeading id="task-queue-heading" variant="h2" style-variant="h6">Needs your attention ({{ tasks.length }})</MHeading>
    </div>

    <div class="flex flex-col gap-3">
      <div class="role-tabs flex flex-wrap items-center gap-5" role="group" aria-label="Filter tasks by role">
        <button
          type="button"
          class="role-tab"
          :class="{ 'is-active': roleFilter === 'all' }"
          :aria-pressed="roleFilter === 'all'"
          @click="selectRole('all')"
        >
          All
        </button>
        <button
          v-for="item in presentRoles"
          :key="item.role"
          type="button"
          class="role-tab"
          :class="{ 'is-active': roleFilter === item.role }"
          :aria-pressed="roleFilter === item.role"
          @click="selectRole(item.role)"
        >
          {{ item.label }}
        </button>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2">
        <MText text-style="xs" class="text-color-subtle">
          Showing {{ visibleTasks.length }} of {{ filtered.length || tasks.length }}
        </MText>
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

/* 角色筛选用弱化的文字 tab：低对比默认态，选中只靠品牌色文字和 2px 下划线 */
.role-tabs {
  margin-top: -6px;
}

.role-tab {
  padding: 2px 0 6px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: none;
  color: var(--color-text-subtle);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.15s, border-color 0.15s;
}

.role-tab:hover {
  border-bottom-color: var(--color-border-subtle);
  color: var(--color-text-default);
}

.role-tab.is-active {
  border-bottom-color: var(--color-border-brand);
  color: var(--color-text-brand-bold);
}

.role-tab:focus-visible {
  border-radius: 2px;
  outline: 2px solid var(--color-border-brand);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .role-tab {
    transition: none;
  }
}

/* 焦点环统一由 susy-frame.css 处理，避免和组件的描边叠成双层框 */
</style>
