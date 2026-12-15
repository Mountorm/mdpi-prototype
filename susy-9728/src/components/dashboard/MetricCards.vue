<script setup>
// 状态计数卡片：统一使用 Activity 的 Style 4（Split outline）。
// 标签在左、数值在右，卡片按可用宽度自动换行；数量 2–5 个时都能铺满整行。
// 卡片可点，跳到对应的筛选列表，原型内由父级弹提示。
defineProps({
  items: { type: Array, required: true },
})

const emit = defineEmits(['select'])
</script>

<template>
  <ul class="metric-cards mt-4">
    <li v-for="item in items" :key="item.id ?? item.label">
      <button
        type="button"
        class="metric-card"
        :aria-label="`View ${item.label}: ${item.value}`"
        @click="emit('select', item)"
      >
        <span class="metric-card__label" :title="item.label">{{ item.label }}</span>
        <span class="metric-card__value">{{ item.value }}</span>
      </button>
    </li>
  </ul>
</template>

<style scoped>
.metric-cards {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  margin-bottom: 0;
  padding: 0;
  list-style: none;
}

/* 与 Activity Style 4 一致：白底完整边框，悬停 / focus 出现品牌色边框、轻阴影和轻微上浮 */
.metric-card {
  display: flex;
  width: 100%;
  min-width: 0;
  min-height: 64px;
  margin: 0;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 14px;
  border: 1px solid var(--color-border-default);
  border-radius: 4px;
  background: var(--color-bg-default);
  color: inherit;
  font: inherit;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.12s ease, border-color 0.12s ease, box-shadow 0.12s ease, color 0.12s ease,
    transform 0.12s ease;
}

.metric-card:hover,
.metric-card:focus-visible {
  border-color: var(--color-border-brand);
  box-shadow: var(--shadow-default);
  transform: translateY(-1px);
}

.metric-card:focus-visible {
  outline: 2px solid var(--color-border-brand);
  outline-offset: 2px;
}

.metric-card__label {
  min-width: 0;
  flex: 1 1 auto;
  overflow-wrap: break-word;
  font-size: 13px;
  line-height: 1.4;
  color: var(--color-text-subtle);
  transition: color 0.12s ease;
}

.metric-card__value {
  flex: 0 0 auto;
  font-size: 24px;
  font-weight: 600;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  color: var(--color-text-default);
  transition: color 0.12s ease;
}

.metric-card:hover .metric-card__value,
.metric-card:focus-visible .metric-card__value {
  color: var(--color-brand-bold);
}

@media (prefers-reduced-motion: reduce) {
  .metric-card,
  .metric-card__label,
  .metric-card__value {
    transition: none;
    transform: none;
  }

  .metric-card:hover,
  .metric-card:focus-visible {
    transform: none;
  }
}
</style>
