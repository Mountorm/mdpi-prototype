<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import * as echarts from 'echarts/core'
import { BarChart, LineChart } from 'echarts/charts'
import { GridComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([BarChart, LineChart, GridComponent, CanvasRenderer])

defineProps({ bands: { type: Array, required: true } })
const emit = defineEmits(['select'])

const POPOVER_WIDTH = 272
const POPOVER_HEIGHT = 152
const GAP = 8

const hoveredItem = ref(null)
const popoverPosition = ref({ left: '8px', top: '8px' })
const chartCanvas = ref(null)
let chart = null
let reduceMotion = false

const chartCaption = computed(() => {
  if (!hoveredItem.value) return ''
  return hoveredItem.value.trendUnit === 'year' ? 'Last 5 years' : 'Last 6 months'
})

function parseValue(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0
  const parsed = Number(String(value ?? '').replace(/,/g, ''))
  return Number.isFinite(parsed) ? parsed : 0
}

function trendLabels(item) {
  const values = Array.isArray(item.trend) ? item.trend : []
  const length = values.length || 6
  if (item.trendUnit === 'year') {
    const year = new Date().getFullYear()
    return Array.from({ length }, (_, index) => String(year - (length - 1 - index)))
  }
  const formatter = new Intl.DateTimeFormat('en', { month: 'short' })
  const now = new Date()
  return Array.from({ length }, (_, index) =>
    formatter.format(new Date(now.getFullYear(), now.getMonth() - (length - 1 - index), 1)),
  )
}

function buildTrendOption(item) {
  const hasTrend = Array.isArray(item.trend) && item.trend.length > 0
  const values = hasTrend
    ? item.trend
    : [item.values?.month, item.values?.year, item.values?.all].map(parseValue)
  const labels = hasTrend ? trendLabels(item) : ['Month', 'Year', 'All time']
  const isBar = item.trendType === 'bar'
  const maxValue = Math.max(...values, 0)

  return {
    animation: !reduceMotion,
    animationDuration: 240,
    grid: { left: 2, right: 6, top: 10, bottom: 2, containLabel: true },
    xAxis: {
      type: 'category',
      data: labels,
      boundaryGap: isBar,
      axisLine: { lineStyle: { color: '#d4deea' } },
      axisTick: { show: false },
      axisLabel: { color: '#6a7b90', fontSize: 10, interval: 0, margin: 8 },
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: maxValue === 0 ? 1 : undefined,
      splitNumber: 3,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#8c9aad', fontSize: 9, margin: 6 },
      splitLine: { lineStyle: { color: '#e6edf5' } },
    },
    series: [
      {
        type: isBar ? 'bar' : 'line',
        data: values,
        symbol: 'circle',
        symbolSize: 5,
        lineStyle: { color: '#1d58a4', width: 2 },
        itemStyle: { color: '#1d58a4', borderColor: '#ffffff', borderWidth: 1 },
        areaStyle: isBar
          ? undefined
          : {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  { offset: 0, color: 'rgba(29, 88, 164, 0.2)' },
                  { offset: 1, color: 'rgba(29, 88, 164, 0)' },
                ],
              },
            },
        barWidth: '42%',
      },
    ],
  }
}

function updateChart(item) {
  if (!chart) return
  chart.setOption(buildTrendOption(item), true)
}

function showChart(event, item) {
  const rect = event.currentTarget.getBoundingClientRect()
  let left = rect.left
  let top = rect.bottom + GAP
  if (left + POPOVER_WIDTH > window.innerWidth - 8) {
    left = window.innerWidth - POPOVER_WIDTH - 8
  }
  if (left < 8) left = 8
  if (top + POPOVER_HEIGHT > window.innerHeight - 8) {
    top = rect.top - POPOVER_HEIGHT - GAP
  }
  if (top < 8) top = 8

  popoverPosition.value = { left: `${left}px`, top: `${top}px` }
  hoveredItem.value = item
  updateChart(item)
}

function hideChart() {
  hoveredItem.value = null
}

onMounted(async () => {
  reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  await nextTick()
  if (chartCanvas.value) {
    chart = echarts.init(chartCanvas.value, null, { renderer: 'canvas' })
  }
  window.addEventListener('resize', hideChart)
  window.addEventListener('scroll', hideChart, { capture: true, passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', hideChart)
  window.removeEventListener('scroll', hideChart, { capture: true })
  chart?.dispose()
  chart = null
})
</script>

<template>
  <div class="offset-root">
    <!-- 三条区块共享同一块斜线底纸和同一个 MDPI LOGO 水印 -->
    <div class="offset-sheet">
      <img
        class="offset-logo"
        :src="'./assets/mdpi-logo-blue.svg'"
        alt=""
        aria-hidden="true"
        draggable="false"
      />

      <section
        v-for="band in bands"
        :key="band.id"
        class="offset-band"
        role="group"
        :aria-label="band.title"
      >
        <button
          v-for="item in band.items"
          :key="item.id"
          type="button"
          class="offset-cell"
          :aria-label="`View ${item.columnTitle} ${item.label}: ${item.value}`"
          @mouseenter="showChart($event, item)"
          @mouseleave="hideChart"
          @focus="showChart($event, item)"
          @blur="hideChart"
          @click="emit('select', item)"
        >
          <span class="offset-cell__label">{{ item.label }}</span>
          <span class="offset-cell__value">{{ item.value }}</span>
        </button>
      </section>
    </div>

    <!-- 悬停卡片时浮出的趋势图，不改变页面布局 -->
    <div
      class="offset-chart"
      :class="{ 'is-visible': hoveredItem }"
      :style="popoverPosition"
      role="img"
      :aria-label="
        hoveredItem
          ? `${hoveredItem.label} trend, ${chartCaption}`
          : 'Activity trend chart'
      "
    >
      <div class="offset-chart__head">
        <span class="offset-chart__title">{{ hoveredItem?.label ?? 'Activity trend' }}</span>
        <span v-if="hoveredItem" class="offset-chart__value">{{ hoveredItem.value }}</span>
      </div>
      <div ref="chartCanvas" class="offset-chart__canvas"></div>
      <span class="offset-chart__caption">{{ chartCaption }}</span>
    </div>
  </div>
</template>

<style scoped>
.offset-root {
  position: relative;
}

/* 套印海报：三条区块共用一块斜线底纸；卡片保留硬投影悬停反馈 */
.offset-sheet {
  position: relative;
  overflow: hidden;
  border: 1px solid var(--color-border-default);
  border-radius: 2px;
  background-color: var(--color-bg-content-subtle);
  background-image: repeating-linear-gradient(
    -45deg,
    transparent 0 9px,
    var(--color-border-subtle) 9px 10px
  );
}

.offset-logo {
  position: absolute;
  right: 24px;
  bottom: 10px;
  z-index: 0;
  display: block;
  width: 220px;
  max-width: 40%;
  height: auto;
  max-height: calc(100% - 20px);
  object-fit: contain;
  object-position: right bottom;
  opacity: 0.5;
  filter: drop-shadow(5px 5px 0 var(--color-bg-brand-subtler));
  pointer-events: none;
  user-select: none;
}

.offset-band {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 14px 12px;
}

.offset-band + .offset-band {
  border-top: 1px solid var(--color-border-default);
}

.offset-cell {
  position: relative;
  z-index: 1;
  display: flex;
  flex: 0 0 148px;
  flex-direction: column;
  justify-content: space-between;
  width: 148px;
  height: 92px;
  margin: 0;
  padding: 12px;
  border: 1px solid var(--color-border-default);
  border-radius: 2px;
  background: var(--color-bg-default);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.12s ease, border-color 0.12s ease;
}

.offset-cell__label {
  font-size: 11.5px;
  line-height: 1.35;
  color: var(--color-text-subtle);
}

.offset-cell__value {
  font-family: var(--font-mono);
  font-size: 22px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.02em;
  color: var(--color-text-default);
}

.offset-cell:hover,
.offset-cell:focus-visible {
  border-color: var(--color-text-default);
  box-shadow: 4px 4px 0 var(--color-brand-default);
  transform: translate(-2px, -2px);
}

.offset-cell:hover .offset-cell__value,
.offset-cell:focus-visible .offset-cell__value {
  color: var(--color-text-brand-bold);
}

.offset-cell:active {
  box-shadow: 0 0 0 var(--color-brand-default);
  transform: translate(0, 0);
}

.offset-cell:focus-visible {
  outline: 2px solid var(--color-border-brand);
  outline-offset: 3px;
}

.offset-chart {
  position: fixed;
  z-index: 1000;
  width: 272px;
  padding: 10px 12px 8px;
  border: 1px solid var(--color-border-default);
  border-radius: 4px;
  background: var(--color-bg-default);
  box-shadow: var(--shadow-default);
  opacity: 0;
  visibility: hidden;
  transform: translateY(4px);
  transition: opacity 0.12s ease, transform 0.12s ease, visibility 0.12s ease;
  pointer-events: none;
}

.offset-chart.is-visible {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

.offset-chart__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 2px;
}

.offset-chart__title {
  overflow: hidden;
  font-size: 12px;
  font-weight: 600;
  color: var(--color-text-default);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.offset-chart__value {
  flex: none;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--color-text-brand-bold);
}

.offset-chart__canvas {
  width: 100%;
  height: 96px;
}

.offset-chart__caption {
  display: block;
  margin-top: 2px;
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-text-subtlest);
}

@media (max-width: 720px) {
  .offset-logo {
    right: 12px;
    width: 164px;
    max-width: 48%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .offset-cell,
  .offset-chart {
    transition: none;
  }

  .offset-cell:hover,
  .offset-cell:focus-visible {
    transform: none;
  }
}
</style>
