<script setup>
import { computed } from 'vue'
import { MHeading, MIcon, MTag } from '@mdpi-ui/design-system'
import MetricCards from './MetricCards.vue'
import { dueDateLabel } from '@/utils/taskPriority'

// Topic 编辑的专属面板：Topic 与特刊是两套对象，卡片结构与 CollectionPanel 分开维护。
// Topic 可以挂多本期刊，期刊名单放在卡片底部的独立区域里完整展示，不和投稿数据挤在一行。
const props = defineProps({
  panel: { type: Object, required: true },
  overview: { type: Array, required: true },
  items: { type: Array, default: () => [] },
})

const emit = defineEmits(['open', 'view-all', 'select'])

const visibleItems = computed(() => props.items.slice(0, 3))
const headingId = computed(() => `${props.panel.id}-heading`)

function hasMetrics(item) {
  return item.submissions != null && item.published != null
}
</script>

<template>
  <section
    :aria-labelledby="headingId"
    class="rounded border border-color-default bg-default p-4 lg:p-5"
  >
    <div class="flex flex-wrap items-baseline justify-between gap-2">
      <MHeading :id="headingId" variant="h2" style-variant="h5">{{ panel.title }}</MHeading>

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

    <ul
      v-if="visibleItems.length"
      class="topic-list mt-4 flex flex-col gap-2"
      :aria-label="`${panel.title} in progress`"
    >
      <li v-for="item in visibleItems" :key="item.id">
        <article
          class="topic-card"
          role="button"
          tabindex="0"
          @click="emit('open', item)"
          @keydown.enter="emit('open', item)"
          @keydown.space.prevent="emit('open', item)"
        >
          <div class="topic-card__body">
            <div class="topic-card__top">
              <h3 class="topic-card__title text-[14px] font-semibold leading-snug text-color-default" :title="item.title">
                {{ item.title }}
              </h3>

              <div class="topic-card__tags">
                <MTag v-if="item.deadline && item.status !== 'Closed'" variant="outline" state="neutral">
                  {{ dueDateLabel(item.deadline) }}<template v-if="item.deadlineNote"> ({{ item.deadlineNote }})</template>
                </MTag>
                <MTag variant="tonal" :state="item.statusState">{{ item.status }}</MTag>
              </div>
            </div>

            <!-- 投稿数据紧跟标题，左对齐；不与期刊名单争抢一行 -->
            <div v-if="hasMetrics(item)" class="topic-metrics">
              <span class="topic-metrics__item">
                <span class="topic-metrics__label">Submitted</span>
                <span class="topic-metrics__value">{{ item.submissions }}</span>
              </span>
              <span class="vsep" aria-hidden="true"></span>
              <span class="topic-metrics__item">
                <span class="topic-metrics__label">Published</span>
                <span class="topic-metrics__value topic-metrics__value--published">{{ item.published }}</span>
              </span>
              <template v-if="item.planned != null">
                <span class="vsep" aria-hidden="true"></span>
                <span class="topic-metrics__item">
                  <span class="topic-metrics__label">Planned papers</span>
                  <span class="topic-metrics__value">{{ item.planned }}</span>
                </span>
              </template>
            </div>
          </div>

          <!-- 期刊名单独立成底部浅底区，完整列出并自动换行，数量多也不会挤占投稿数据 -->
          <div v-if="item.journals?.length" class="topic-card__journals" aria-label="Journals">
            <span class="topic-journals__label">Journals</span>
            <span v-for="journal in item.journals" :key="journal.name" class="topic-journal">
              <img
                class="topic-journal__logo"
                :src="journal.logo"
                alt=""
                width="16"
                height="16"
                aria-hidden="true"
              />
              <span class="topic-journal__name">{{ journal.name }}</span>
            </span>
          </div>
        </article>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.topic-card {
  overflow: hidden;
  border: 1px solid var(--color-border-default);
  border-radius: 4px;
  background: var(--color-bg-default);
  cursor: pointer;
  transition: border-color 0.12s ease, box-shadow 0.12s ease;
}

.topic-card:hover {
  border-color: var(--color-border-brand);
  box-shadow: var(--shadow-default);
}

.topic-card:focus-visible {
  outline: 2px solid var(--color-border-brand) !important;
  outline-offset: -2px;
}

.topic-card__body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
}

.topic-card__top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px 12px;
}

.topic-card__title {
  flex: 1 1 240px;
  min-width: 0;
  margin: 0;
}

.topic-card__tags {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  margin-left: auto;
}

.topic-metrics {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
  white-space: nowrap;
}

.topic-metrics__item {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
}

.topic-metrics__label {
  color: var(--color-text-subtlest);
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.topic-metrics__value {
  color: var(--color-text-default);
  font-size: 13px;
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.topic-metrics__value--published {
  color: var(--color-text-brand-bold);
}

.vsep {
  display: inline-block;
  width: 1px;
  height: 12px;
  flex: none;
  background: var(--color-border-default);
}

/* 底部期刊条：与正文用浅底色和细边线区分，名单多时自然换行 */
.topic-card__journals {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;
  padding: 8px 14px;
  border-top: 1px solid var(--color-border-subtle);
  background: var(--color-bg-content-subtler);
  font-size: 12px;
  line-height: 18px;
}

.topic-card:hover .topic-card__journals {
  background: var(--color-bg-content-subtle);
}

.topic-journals__label {
  flex: none;
  color: var(--color-text-subtlest);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.topic-journal {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--color-text-subtle);
}

.topic-journal__logo {
  width: 16px;
  height: 16px;
  flex: none;
  object-fit: cover;
  object-position: left center;
}

.topic-journal__name {
  white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
  .topic-card {
    transition: none;
  }
}
</style>
