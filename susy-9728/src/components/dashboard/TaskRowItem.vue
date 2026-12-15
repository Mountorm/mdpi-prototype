<script setup>
import { computed } from 'vue'
import { MIcon } from '@mdpi-ui/design-system'
import { TASK_TYPES } from '@/data/dashboard'
import { PRIORITY, dueDateLabel, fullDateTime, priorityOf } from '@/utils/taskPriority'

const props = defineProps({
  task: { type: Object, required: true },
  now: { type: Date, required: true },
})

const emit = defineEmits(['open'])

const type = computed(() => TASK_TYPES[props.task.type])
const priority = computed(() => priorityOf(props.task, props.now))

// 与真实 SuSy 左侧菜单组的图标保持一致：Submissions → upload_file，
// Reviewer → rate_review，Academic Editor → school；图标表达身份，不表达动作
const ROLE_ICONS = {
  author: 'upload_file',
  reviewer: 'rate_review',
  academic_editor: 'school',
}

const roleIcon = computed(() => ROLE_ICONS[props.task.role] ?? 'assignment')

// 副行先给主体再给标题：稿件用对外编号，特刊 / Topic 用名称标识
const isManuscript = computed(() => props.task.type.startsWith('manuscript.'))

const subject = computed(() => {
  if (props.task.type.startsWith('special_issue.')) return 'Special Issue'
  if (props.task.type.startsWith('topic.')) return 'Topic'
  return props.task.code || 'Manuscript'
})

const dueClass = {
  [PRIORITY.overdue]: 'text-color-error',
  [PRIORITY.soon]: 'text-color-warning',
  [PRIORITY.normal]: 'text-color-subtle',
}
</script>

<template>
  <!-- 整行即入口：动作在左，稿件/主题和编号在第二行，截止日期贴右 -->
  <div
    class="task-row group flex items-center gap-3 rounded px-2 py-2.5"
    role="button"
    tabindex="0"
    @click="emit('open')"
    @keydown.enter="emit('open')"
    @keydown.space.prevent="emit('open')"
  >
    <span class="task-icon" aria-hidden="true">
      <MIcon :name="roleIcon" size="sm" />
    </span>

    <div class="min-w-0 flex-1">
      <div class="task-action text-[14px] font-bold leading-snug text-color-brand-bold">
        {{ type.label }}
      </div>
      <div class="mt-0.5 flex min-w-0 items-center gap-2 text-[12px] leading-relaxed">
        <!-- 主体做成“标签”而不是正文：编号小一号用等宽，特刊 / Topic 小一号大写并加字距 -->
        <span
          class="shrink-0 text-[11px] font-medium leading-none text-color-subtle"
          :class="isManuscript ? 'mono' : 'uppercase tracking-[0.04em]'"
        >{{ subject }}</span>
        <span class="vsep" aria-hidden="true"></span>
        <span class="truncate text-color-subtle" :title="task.title">{{ task.title }}</span>
      </div>
    </div>

    <time
      v-if="task.dueAt"
      :datetime="task.dueAt"
      :title="fullDateTime(task.dueAt)"
      class="mono shrink-0 text-[12px] font-medium tabular-nums"
      :class="dueClass[priority]"
    >
      {{ dueDateLabel(task.dueAt) }}
    </time>
  </div>
</template>

<style scoped>
.mono {
  font-family: var(--font-mono);
}

.task-icon {
  display: flex;
  width: 32px;
  height: 32px;
  flex: none;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--color-border-default);
  border-radius: 4px;
  color: var(--color-text-subtle);
  transition: color 0.12s ease, border-color 0.12s ease;
}

.task-row {
  cursor: pointer;
  transition: background-color 0.12s ease;
}

.task-row:hover {
  background: var(--color-bg-content-subtler);
}

.task-row:hover .task-icon {
  border-color: var(--color-border-brand);
  color: var(--color-brand-bold);
}

.task-row:hover .task-action {
  color: var(--color-brand-bolder);
}

.task-row:focus-visible {
  outline: 2px solid var(--color-border-brand) !important;
  outline-offset: -2px;
}

.vsep {
  display: inline-block;
  width: 1px;
  height: 12px;
  flex: none;
  background: var(--color-border-default);
}

@media (prefers-reduced-motion: reduce) {
  .task-row,
  .task-icon,
  .task-action {
    transition: none;
  }
}
</style>
