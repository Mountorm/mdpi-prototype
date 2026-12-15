<script setup>
import { computed } from 'vue'
import { MHeading, MIcon, MTag } from '@mdpi-ui/design-system'
import MetricCards from './MetricCards.vue'
import { dueDateLabel } from '@/utils/taskPriority'

// 客编 / Topic 编辑的入口面板：状态计数 + 进行中的条目。
// 特刊和 Topical Collection 共用一套，靠 typeLabel 区分；Topic 用自己的状态口径。
const props = defineProps({
  panel: { type: Object, required: true },
  overview: { type: Array, required: true },
  items: { type: Array, default: () => [] },
})

const emit = defineEmits(['open', 'view-all', 'select'])

// 最多展示三条，完整列表走右侧管理链接
const visibleItems = computed(() => props.items.slice(0, 3))

const headingId = computed(() => `${props.panel.id}-heading`)
</script>

<template>
  <section
    :aria-labelledby="headingId"
    class="rounded border border-color-default bg-default p-4 lg:p-5"
  >
    <div class="flex flex-wrap items-baseline justify-between gap-2">
      <MHeading :id="headingId" variant="h2" style-variant="h5">{{ panel.title }}</MHeading>

      <!-- 进入完整列表页，href 先占位，接入真实路由后替换 -->
      <a
        href="#"
        class="group inline-flex items-center gap-1 text-[13px] font-medium text-color-link-bold"
        @click.prevent="emit('view-all', panel)"
      >
        {{ panel.actionLabel }}
        <MIcon name="arrow_forward" size="xs" class="transition-transform group-hover:translate-x-0.5" />
      </a>
    </div>

    <MetricCards :items="overview" @select="emit('select', $event)" />

    <!-- 只列进行中的条目，计数里已经包含已关闭和已撤回 -->
    <ul
      v-if="visibleItems.length"
      class="collection-list -mx-2 mt-3 flex flex-col"
      :aria-label="`${panel.title} in progress`"
    >
      <li v-for="item in visibleItems" :key="item.id">
        <div
          class="record-row flex items-center gap-3 rounded px-2 py-2.5"
          role="button"
          tabindex="0"
          @click="emit('open', item)"
          @keydown.enter="emit('open', item)"
          @keydown.space.prevent="emit('open', item)"
        >
          <span class="record-icon" aria-hidden="true">
            <!-- 特刊 / Collection 用期刊刊标；Topic 可跨多本刊，用条目自带的语义图标 -->
            <img
              v-if="item.logo"
              :src="item.logo"
              alt=""
              width="32"
              height="32"
              class="block h-full w-full object-cover object-left"
            />
            <MIcon v-else :name="item.icon || 'hub'" size="sm" class="text-color-subtle" />
          </span>

          <div class="min-w-0 flex-1">
            <div class="truncate text-[14px] font-semibold leading-snug text-color-default" :title="item.title">
              {{ item.title }}
            </div>
            <div class="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12px] leading-relaxed">
              <span class="shrink-0 text-color-subtle">{{ item.typeLabel }}</span>
              <span class="sep" aria-hidden="true">·</span>
              <span class="min-w-0 truncate text-color-subtle">{{ item.journals.join(' + ') }}</span>

              <template v-if="item.deadline || item.deadlineFallback">
                <span class="sep" aria-hidden="true">·</span>
                <span class="shrink-0 text-color-subtle">
                  {{ item.deadline ? dueDateLabel(item.deadline) : item.deadlineFallback }}
                  <template v-if="item.deadlineNote"> ({{ item.deadlineNote }})</template>
                </span>
              </template>

              <template v-if="item.submissions !== null">
                <span class="sep" aria-hidden="true">·</span>
                <span class="shrink-0 tabular-nums text-color-subtle">{{ item.submissions }} submitted</span>
                <span class="sep" aria-hidden="true">·</span>
                <span class="shrink-0 tabular-nums text-color-subtle">{{ item.published }} published</span>
              </template>
            </div>
          </div>

          <MTag variant="tonal" :state="item.statusState" class="shrink-0">{{ item.status }}</MTag>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.record-row {
  cursor: pointer;
  transition: background-color 0.12s ease;
}

.record-row:hover {
  background: var(--color-bg-content-subtler);
}

.record-icon {
  display: flex;
  width: 32px;
  height: 32px;
  flex: none;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1px solid var(--color-border-default);
  border-radius: 4px;
  transition: border-color 0.12s ease;
}

.record-row:hover .record-icon {
  border-color: var(--color-border-brand);
}

.record-row:focus-visible {
  outline: 2px solid var(--color-border-brand) !important;
  outline-offset: -2px;
}

.sep {
  flex: none;
  color: var(--color-text-subtlest);
}

@media (prefers-reduced-motion: reduce) {
  .record-row,
  .record-icon {
    transition: none;
  }
}
</style>
