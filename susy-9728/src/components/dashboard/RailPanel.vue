<script setup>
import { MHeading, MIcon } from '@mdpi-ui/design-system'
import MetricCards from './MetricCards.vue'
import BoardLinks from './BoardLinks.vue'

// 统计面板的通用壳：审稿概览和各管理入口共用。
// 宽版把入口链接放到标题右侧，数值在下方横排，避免整块又窄又高
defineProps({
  panel: { type: Object, required: true },
  // 可选：编委群体外链卡片（如期刊编委），与状态数字分区展示；不传则不渲染
  boards: { type: Array, default: () => [] },
})

const emit = defineEmits(['open', 'select'])
</script>

<template>
  <section :aria-label="panel.title" class="rounded border border-color-default bg-default p-4 lg:p-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <MHeading variant="h2" style-variant="h5">{{ panel.title }}</MHeading>

      <!-- href 先占位，接入真实路由后替换 -->
      <a
        href="#"
        class="group inline-flex items-center gap-1 text-[13px] font-medium text-color-link-bold"
        @click.prevent="emit('open', panel)"
      >
        {{ panel.actionLabel }}
        <MIcon name="arrow_forward" size="xs" class="transition-transform group-hover:translate-x-0.5" />
      </a>
    </div>

    <!-- 可选的控制区，期刊管理用来切换当前期刊；单独一行，和数值区留出间距 -->
    <div v-if="$slots.controls" class="mt-3">
      <slot name="controls" />
    </div>

    <!-- 每个数字对应期刊页的一个状态 tab，可点击 -->
    <MetricCards :items="panel.items" @select="emit('select', $event)" />

    <!-- 编委群体和稿件状态含义不同，单独分区；整卡在新窗口打开 mdpi.com 对应公开页 -->
    <div v-if="boards.length" class="mt-5">
      <BoardLinks :items="boards" />
    </div>
  </section>
</template>
