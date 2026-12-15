<script setup>
import { computed } from 'vue'
import { MHeading, MIcon, MTag } from '@mdpi-ui/design-system'
import MetricCards from './MetricCards.vue'

const props = defineProps({
  // 标题与锚点，My submissions 和 Review 各自传入
  heading: { type: String, required: true },
  headingId: { type: String, required: true },
  actionLabel: { type: String, required: true },
  // 状态快照，按传入顺序排成卡片
  overview: { type: Array, required: true },
  // 明细列表可选：My submissions 有，Review 只保留计数
  recentTitle: { type: String, default: '' },
  items: { type: Array, default: () => [] },
})

const emit = defineEmits(['open', 'view-all', 'select'])

// 最多展示三条，更多内容走 Show all
const recentItems = computed(() => props.items.slice(0, 3))
</script>

<template>
  <!-- 宽版横列：状态总览在上，明细列表按需传入 -->
  <section
    :aria-labelledby="headingId"
    class="rounded border border-color-default bg-default p-4 lg:p-5"
  >
    <div class="flex flex-wrap items-baseline justify-between gap-2">
      <MHeading :id="headingId" variant="h2" style-variant="h5">{{ heading }}</MHeading>

      <!-- 进入完整的角色列表页，href 先占位，接入真实路由后替换 -->
      <a
        href="#"
        class="group inline-flex items-center gap-1 text-[13px] font-medium text-color-link-bold"
        @click.prevent="emit('view-all')"
      >
        {{ actionLabel }}
        <MIcon name="arrow_forward" size="xs" class="transition-transform group-hover:translate-x-0.5" />
      </a>
    </div>

    <!-- Overview 先给总量，明细列表按需跟在后面 -->
    <MetricCards :items="overview" @select="emit('select', $event)" />

    <div v-if="recentItems.length" class="mt-5">
      <MHeading variant="h3" style-variant="h6">{{ recentTitle }}</MHeading>

      <!-- 行结构与待办任务一致：图标 + 两行信息 + 右侧状态，整行可点 -->
      <ul class="submission-list -mx-2 mt-1 flex flex-col">
        <li v-for="item in recentItems" :key="item.id">
          <div
            class="record-row group flex items-center gap-3 rounded px-2 py-2.5"
            role="button"
            tabindex="0"
            @click="emit('open', item)"
            @keydown.enter="emit('open', item)"
            @keydown.space.prevent="emit('open', item)"
          >
            <span class="record-icon" aria-hidden="true">
              <!-- 期刊官方 logo 左侧是正方形刊标，按左对齐裁切到 32px -->
              <img
                :src="item.logo"
                alt=""
                width="32"
                height="32"
                class="block h-full w-full object-cover object-left"
              />
            </span>

            <div class="min-w-0 flex-1">
              <div class="truncate text-[14px] font-semibold leading-snug text-color-default" :title="item.title">
                {{ item.title }}
              </div>
              <div class="mt-0.5 flex min-w-0 items-center gap-2 text-[12px] leading-relaxed">
                <span class="mono shrink-0 text-[11px] font-medium leading-none text-color-subtle">
                  {{ item.manuscriptId }}
                </span>
                <span class="vsep" aria-hidden="true"></span>
                <span class="truncate text-color-subtle">{{ item.journal }}</span>
              </div>
            </div>

            <MTag variant="tonal" :state="item.statusState" class="shrink-0">{{ item.status }}</MTag>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.mono {
  font-family: var(--font-mono);
}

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

.vsep {
  display: inline-block;
  width: 1px;
  height: 12px;
  flex: none;
  background: var(--color-border-default);
}

@media (prefers-reduced-motion: reduce) {
  .record-row,
  .record-icon {
    transition: none;
  }
}
</style>
