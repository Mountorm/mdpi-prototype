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

function hasMetrics(item) {
  return item.submissions != null && item.published != null
}

// 自然语言表达所属关系：Special Issue in Electronics / Topical Collection in AI
function metaLabel(item) {
  const journals = item.journals || []
  if (!journals.length) return item.typeLabel
  const joined =
    journals.length === 1
      ? journals[0]
      : `${journals.slice(0, -1).join(', ')} and ${journals[journals.length - 1]}`
  return `${item.typeLabel} in ${joined}`
}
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

    <!-- 只列进行中的条目，计数里已经包含已关闭 -->
    <ul
      v-if="visibleItems.length"
      class="collection-list -mx-2 mt-3 flex flex-col"
      :aria-label="`${panel.title} in progress`"
    >
      <li v-for="item in visibleItems" :key="item.id">
        <div
          class="record-row rounded px-2 py-2.5"
          role="button"
          tabindex="0"
          @click="emit('open', item)"
          @keydown.enter="emit('open', item)"
          @keydown.space.prevent="emit('open', item)"
        >
          <div class="record-row__main">
            <!-- 仅特刊 / Collection 展示期刊刊标；Topic 不带图标，文字直接左对齐 -->
            <span v-if="item.logo" class="record-icon" aria-hidden="true">
              <img
                :src="item.logo"
                alt=""
                width="32"
                height="32"
                class="block h-full w-full object-cover object-left"
              />
            </span>

            <div class="record-body min-w-0">
              <div class="truncate text-[14px] font-semibold leading-snug text-color-default" :title="item.title">
                {{ item.title }}
              </div>
              <div class="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] leading-[18px]">
                <span class="min-w-0 truncate text-color-subtle">
                  {{ metaLabel(item) }}
                </span>

                <!-- submitted / published 放在第二行末尾，左对齐随文排；竖线做轻分隔 -->
                <template v-if="hasMetrics(item)">
                  <span class="vsep" aria-hidden="true"></span>
                  <span class="metric-inline">
                    <span class="metric-inline__item">
                      <span class="metric-inline__label">Submitted</span>
                      <span class="metric-inline__value">{{ item.submissions }}</span>
                    </span>
                    <span class="vsep" aria-hidden="true"></span>
                    <span class="metric-inline__item">
                      <span class="metric-inline__label">Published</span>
                      <span class="metric-inline__value metric-inline__value--published">{{ item.published }}</span>
                    </span>
                    <template v-if="item.planned != null">
                      <span class="vsep" aria-hidden="true"></span>
                      <span class="metric-inline__item">
                        <span class="metric-inline__label">Planned papers</span>
                        <span class="metric-inline__value">{{ item.planned }}</span>
                      </span>
                    </template>
                  </span>
                </template>
              </div>
            </div>

            <!-- 截止日期和状态标签仍靠右；高度不足时换行 -->
            <div class="record-aside">
              <div class="record-tags flex flex-wrap items-center justify-end gap-1.5">
                <!-- 已关闭的条目不显示截止日期，只保留状态标签 -->
                <MTag v-if="item.deadline && item.status !== 'Closed'" variant="outline" state="neutral">
                  {{ dueDateLabel(item.deadline) }}<template v-if="item.deadlineNote"> ({{ item.deadlineNote }})</template>
                </MTag>
                <MTag variant="tonal" :state="item.statusState">{{ item.status }}</MTag>
              </div>
            </div>
          </div>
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

/* 两行信息结构与图标居中对齐 */
.record-row__main {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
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

.record-body {
  flex: 1 1 240px;
}

.record-aside {
  display: flex;
  flex: 0 0 auto;
  flex-wrap: wrap;
  max-width: 100%;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-left: auto;
  padding-top: 1px;
}

.record-row:focus-visible {
  outline: 2px solid var(--color-border-brand) !important;
  outline-offset: -2px;
}

/* 轻分隔竖线：替代小圆点，与次要文字同高 */
.vsep {
  display: inline-block;
  width: 1px;
  height: 12px;
  flex: none;
  background: var(--color-border-default);
}

/* submitted / published 第二行行内纯文字：小号大写标签 + 加粗数字，无底色无边框 */
.metric-inline {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}

.metric-inline__item {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
}

.metric-inline__label {
  color: var(--color-text-subtlest);
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.metric-inline__value {
  color: var(--color-text-default);
  font-size: 13px;
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.metric-inline__value--published {
  color: var(--color-text-brand-bold);
}

@media (prefers-reduced-motion: reduce) {
  .record-row,
  .record-icon {
    transition: none;
  }
}
</style>
