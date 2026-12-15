<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { MButton, MHeading, MSelect } from '@mdpi-ui/design-system'
import { ACTIVITY_GROUPS, ACTIVITY_RANGES, CURRENT_USER_ROLES } from '@/data/dashboard'

const emit = defineEmits(['select'])

// 时间维度只影响 Activity，不参与待办队列筛选
const range = ref('year')

// MSelect 的 v-model 是选中项对象，这里转换成内部的范围值
const rangeModel = computed({
  get: () => ACTIVITY_RANGES.find((item) => item.value === range.value) ?? ACTIVITY_RANGES[1],
  set: (item) => {
    range.value = item?.value ?? 'year'
  },
})

// 卡片样式只是视觉方案，数据与交互完全一致；切换器只在开发环境出现
const CARD_STYLES = [
  { label: 'Style 1: Outline card', value: '1' },
  { label: 'Style 2: Hover outline', value: '2' },
  { label: 'Style 3: Header band', value: '3' },
  { label: 'Style 4: Split outline', value: '4' },
]
// 新方案换了存储键，旧的 2 / 4 选择不会误套到新样式上
const CARD_STYLE_STORAGE_KEY = 'susy-activity-card-style-v2'
// 原型评估期临时常开，方便业务在部署环境对比；选定方案后连同切换器一起删除
const SHOW_CARD_STYLE_SWITCHER = true

function readInitialCardStyle() {
  if (!SHOW_CARD_STYLE_SWITCHER) return '1'
  const fromUrl = new URLSearchParams(window.location.search).get('cardStyle')
  if (CARD_STYLES.some((style) => style.value === fromUrl)) return fromUrl
  try {
    const saved = localStorage.getItem(CARD_STYLE_STORAGE_KEY)
    if (CARD_STYLES.some((style) => style.value === saved)) return saved
  } catch {
    // 隐私模式下 localStorage 不可读，用默认样式即可
  }
  return '1'
}

const cardStyle = ref(readInitialCardStyle())

const cardStyleModel = computed({
  get: () => CARD_STYLES.find((style) => style.value === cardStyle.value) ?? CARD_STYLES[0],
  set: (style) => {
    cardStyle.value = style?.value ?? '1'
  },
})

// 记住选择并同步地址栏，方便刷新或分享某个样式；生产构建不写这些调试信息
watch(cardStyle, (value) => {
  if (!SHOW_CARD_STYLE_SWITCHER) return
  try {
    localStorage.setItem(CARD_STYLE_STORAGE_KEY, value)
  } catch {
    // 隐私模式下 localStorage 不可写，当前会话内保持即可
  }
  const url = new URL(window.location.href)
  url.searchParams.set('cardStyle', value)
  window.history.replaceState({}, '', url)
})

// 没有对应身份就不显示该组；Awards & Grants 不绑定身份，始终展示。
// 分组只用来控制身份显隐，卡片本身平铺，不再渲染组标题和组容器。
const visibleItems = computed(() =>
  ACTIVITY_GROUPS.filter(
    (group) => group.roles.length === 0 || group.roles.some((role) => CURRENT_USER_ROLES.includes(role)),
  ).flatMap((group) =>
    group.items.map((item) => ({
      ...item,
      id: `${group.id}-${item.label}`,
      roleLabel: group.title,
      value: item.values[range.value],
    })),
  ),
)

// 默认只露出两行卡片，行数固定，可见数量跟随当前列数变化。
// 断点与模板里的 sm / lg / xl 保持一致，避免“两行”在某个宽度下变成一行半。
const PREVIEW_ROWS = 2
const expanded = ref(false)
const columns = ref(currentColumns())

function currentColumns() {
  if (typeof window === 'undefined') return 4
  const width = window.innerWidth
  if (width >= 1280) return 4
  if (width >= 1024) return 3
  if (width >= 640) return 2
  return 1
}

function updateColumns() {
  columns.value = currentColumns()
}

onMounted(() => {
  updateColumns()
  window.addEventListener('resize', updateColumns)
})
onBeforeUnmount(() => window.removeEventListener('resize', updateColumns))

const previewCount = computed(() => columns.value * PREVIEW_ROWS)
const hasMore = computed(() => visibleItems.value.length > previewCount.value)
const displayedItems = computed(() =>
  expanded.value ? visibleItems.value : visibleItems.value.slice(0, previewCount.value),
)
</script>

<template>
  <section
    v-if="visibleItems.length"
    aria-label="Activity summary"
    class="activity-summary rounded border border-color-default bg-default p-4 lg:p-5"
    :data-card-style="cardStyle"
  >
    <div class="flex flex-wrap items-center justify-between gap-3">
      <MHeading variant="h2" style-variant="h5">Activity</MHeading>
      <div class="flex flex-wrap items-center justify-end gap-2">
        <!-- 仅开发环境：对比四种卡片方案，不影响时间下拉和卡片交互 -->
        <div v-if="SHOW_CARD_STYLE_SWITCHER" class="w-[210px]">
          <MSelect
            v-model="cardStyleModel"
            :items="CARD_STYLES"
            outlined
            size="sm"
            name="activity-card-style"
            aria-label="Activity card style"
          />
        </div>
        <div class="w-[150px]">
          <MSelect v-model="rangeModel" :items="ACTIVITY_RANGES" outlined size="sm" name="activity-range" />
        </div>
      </div>
    </div>

    <!-- 每个指标一张卡片，按指标数量自动换行；默认只显示两行，Show more 展开全部 -->
    <div class="activity-grid mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <button
        v-for="item in displayedItems"
        :key="item.id"
        type="button"
        class="activity-card"
        :aria-label="`View ${item.roleLabel} ${item.label}: ${item.value}`"
        @click="emit('select', item)"
      >
        <span class="activity-card__label">{{ item.label }}</span>
        <span class="activity-card__value">{{ item.value }}</span>
      </button>
    </div>

    <div v-if="hasMore" class="mt-3 flex justify-center">
      <MButton
        variant="tertiary"
        size="sm"
        class="activity-inline-action"
        :aria-expanded="expanded"
        @click="expanded = !expanded"
      >
        {{ expanded ? 'Show less' : 'Show more' }}
      </MButton>
    </div>
  </section>
</template>

<style scoped>
/* 与队列里的 Show more / Show less 保持一致：tertiary 下划线压到 1px */
.activity-inline-action::after {
  height: 1px;
}

.activity-card {
  display: flex;
  min-width: 0;
  width: 100%;
  margin: 0;
  border: 1px solid transparent;
  border-radius: 4px;
  font: inherit;
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.12s ease, border-color 0.12s ease, box-shadow 0.12s ease, color 0.12s ease,
    transform 0.12s ease;
}

.activity-card__label {
  min-width: 0;
  overflow-wrap: break-word;
}

.activity-card__value {
  flex: 0 0 auto;
  font-variant-numeric: tabular-nums;
  transition: color 0.12s ease;
}

.activity-card:focus-visible {
  outline: 2px solid var(--color-border-brand);
  outline-offset: 2px;
}

/* 四种方案共用：悬停 / 键盘 focus 时四周品牌色边框 + 轻阴影 + 轻微上浮 */
[data-card-style] .activity-card:hover,
[data-card-style] .activity-card:focus-visible {
  border-color: var(--color-border-brand);
  box-shadow: var(--shadow-default);
  transform: translateY(-1px);
}

[data-card-style] .activity-card:hover .activity-card__value,
[data-card-style] .activity-card:focus-visible .activity-card__value {
  color: var(--color-brand-bold);
}

/* Style 1 — Outline card：白底 + 四周完整边框，数字在上、标签在下 */
[data-card-style='1'] .activity-card {
  flex-direction: column;
  min-height: 116px;
  padding: 16px;
  border-color: var(--color-border-default);
  background: var(--color-bg-default);
}

[data-card-style='1'] .activity-card__value {
  order: -1;
  font-size: 34px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.02em;
}

[data-card-style='1'] .activity-card__label {
  margin-top: auto;
  padding-top: 14px;
  font-size: 13px;
  line-height: 1.4;
  color: var(--color-text-subtle);
}

/* Style 2 — Hover outline：默认无边框无填充，只靠留白；悬停才出现完整边框 */
[data-card-style='2'] .activity-card {
  flex-direction: column;
  min-height: 116px;
  padding: 16px;
  border-color: transparent;
  background: transparent;
}

[data-card-style='2'] .activity-card__label {
  font-size: 12px;
  line-height: 1.4;
  color: var(--color-text-subtle);
}

[data-card-style='2'] .activity-card__value {
  margin-top: auto;
  padding-top: 14px;
  font-size: 34px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.02em;
}

/* Style 3 — Header band：四周完整边框，标签在顶部浅色横条，数字在下半部 */
[data-card-style='3'] .activity-card {
  flex-direction: column;
  min-height: 116px;
  padding: 0;
  overflow: hidden;
  border-color: var(--color-border-default);
  background: var(--color-bg-default);
}

[data-card-style='3'] .activity-card__label {
  width: 100%;
  padding: 8px 14px;
  background: var(--color-bg-brand-sunken);
  font-size: 12px;
  font-weight: 500;
  line-height: 1.35;
  color: var(--color-text-subtle);
  transition: color 0.12s ease;
}

[data-card-style='3'] .activity-card__value {
  margin-top: auto;
  padding: 14px 14px 16px;
  font-size: 30px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.01em;
}

/* Style 4 — Split outline：四周完整边框，标签在左、数值在右 */
[data-card-style='4'] .activity-card {
  align-items: center;
  gap: 16px;
  min-height: 64px;
  padding: 12px 14px;
  border-color: var(--color-border-default);
  background: var(--color-bg-default);
}

[data-card-style='4'] .activity-card__label {
  flex: 1 1 auto;
  font-size: 13px;
  line-height: 1.4;
  color: var(--color-text-subtle);
}

[data-card-style='4'] .activity-card__value {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.1;
  color: var(--color-text-default);
}

@media (prefers-reduced-motion: reduce) {
  .activity-summary .activity-card,
  .activity-summary .activity-card__label,
  .activity-summary .activity-card__value {
    transition: none !important;
    transform: none !important;
  }
}
</style>
