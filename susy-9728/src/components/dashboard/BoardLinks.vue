<script setup>
import { MHeading, MIcon } from '@mdpi-ui/design-system'

// Boards 外链卡片：只展示编委群体并提供 mdpi.com 公开页入口，不显示人数。
// 四种 board 通过 kind 区分配色一致的线稿图形（学术版面母题），新窗口打开外链。
defineProps({
  items: { type: Array, required: true },
})

// 图标名兜底放在组件里，数据只关心 kind 和文案
const ICONS = {
  editorial: 'menu_book',
  'early-career': 'school',
  guest: 'groups',
  reviewer: 'rate_review',
}

function iconFor(item) {
  return item.icon || ICONS[item.kind] || 'open_in_new'
}
</script>

<template>
  <div class="board-links-wrap mt-3">
    <ul class="board-links">
      <li v-for="item in items" :key="item.id ?? item.href" class="board-links__cell">
        <a
          class="board-card"
          :class="`board-card--${item.kind || 'default'}`"
          :href="item.href"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="`${item.label}: opens public page on mdpi.com in a new tab`"
        >
          <!-- 图形区：浅蓝版面底 + 左侧类别图标 + 右侧主题线稿 -->
          <div class="board-card__plate" aria-hidden="true">
            <span class="board-card__icon">
              <MIcon :name="iconFor(item)" size="sm" />
            </span>

            <!-- Editorial Board：名录版头，三栏编委名单 -->
            <svg v-if="item.kind === 'editorial'" class="board-card__art" viewBox="0 0 120 76" fill="none" focusable="false">
              <rect x="16" y="12" width="88" height="9" rx="2" fill="var(--color-brand-bold)" />
              <path d="M16 33h24M16 41h18M16 49h24M16 57h14" class="art-line" />
              <path d="M48 33h24M48 41h20M48 49h24M48 57h16" class="art-line art-line--strong" />
              <path d="M80 33h24M80 41h16M80 49h24M80 57h12" class="art-line" />
              <rect x="48" y="26" width="8" height="2.5" rx="1" fill="var(--color-brand-bold)" />
              <rect x="16" y="26" width="8" height="2.5" rx="1" fill="var(--color-brand-subtler)" />
              <rect x="80" y="26" width="8" height="2.5" rx="1" fill="var(--color-brand-subtler)" />
            </svg>

            <!-- Early Career：逐级上升的阶梯与上升线 -->
            <svg v-else-if="item.kind === 'early-career'" class="board-card__art" viewBox="0 0 120 76" fill="none" focusable="false">
              <path d="M14 62h92" class="art-line art-line--neutral" />
              <rect x="26" y="44" width="15" height="18" rx="1.5" fill="var(--color-brand-subtlest)" stroke="var(--color-brand-subtle)" />
              <rect x="49" y="34" width="15" height="28" rx="1.5" fill="var(--color-brand-subtlest)" stroke="var(--color-brand-subtle)" />
              <rect x="72" y="24" width="15" height="38" rx="1.5" fill="var(--color-brand-subtlest)" stroke="var(--color-brand-bold)" />
              <path d="M24 48L86 18" class="art-line art-line--brand art-line--dash" />
              <path d="M94 14l1.8 5.2L101 21l-5.2 1.8L94 28l-1.8-5.2L87 21l5.2-1.8z" fill="var(--color-brand-bold)" />
            </svg>

            <!-- Guest Editors：错位叠放的特刊封面与星标印章 -->
            <svg v-else-if="item.kind === 'guest'" class="board-card__art" viewBox="0 0 120 76" fill="none" focusable="false">
              <rect x="46" y="12" width="40" height="52" rx="3" fill="var(--color-brand-subtlest)" stroke="var(--color-brand-subtler)" />
              <rect x="36" y="17" width="40" height="50" rx="3" fill="var(--color-bg-default)" stroke="var(--color-brand-subtler)" />
              <path d="M26 22a3 3 0 0 1 3-3h28l9 9v39a3 3 0 0 1-3 3H29a3 3 0 0 1-3-3z" fill="var(--color-bg-default)" stroke="var(--color-brand-bold)" />
              <path d="M57 19v7a2 2 0 0 0 2 2h7" class="art-line art-line--brand" />
              <path d="M34 40h20M34 47h20M34 54h12" class="art-line art-line--neutral" />
              <circle cx="82" cy="50" r="13" fill="var(--color-brand-bold)" />
              <path d="M82 43v14M76 46.5l12 7M88 46.5l-12 7" stroke="var(--color-bg-default)" stroke-width="2" stroke-linecap="round" />
            </svg>

            <!-- Reviewer Board：同行评审圆环与勾选 -->
            <svg v-else class="board-card__art" viewBox="0 0 120 76" fill="none" focusable="false">
              <circle cx="72" cy="38" r="27" class="art-line art-line--neutral art-line--dash" />
              <circle cx="72" cy="38" r="19" fill="var(--color-brand-subtlest)" stroke="var(--color-brand-subtler)" stroke-width="1.75" />
              <path d="M62 38.5l7.5 7.5L84 28" stroke="var(--color-brand-bold)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
              <circle cx="102" cy="18" r="2.5" fill="var(--color-brand-bold)" />
            </svg>
          </div>

          <div class="board-card__body">
            <MHeading variant="h4" style-variant="h6" class="board-card__title">{{ item.label }}</MHeading>
            <p v-if="item.meta" class="board-card__meta">{{ item.meta }}</p>
            <span class="board-card__cta">Open on mdpi.com</span>
          </div>
        </a>
      </li>
    </ul>
  </div>
</template>

<style scoped>
/* 按模块可用宽度而不是视口切换列数：宽屏 4 列、中屏 2 列、窄屏 1 列 */
.board-links-wrap {
  container-type: inline-size;
}

.board-links {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

@container (min-width: 560px) {
  .board-links {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container (min-width: 920px) {
  .board-links {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.board-links__cell {
  display: flex;
  min-width: 0;
}

/* 与 MetricCards 同一套卡片语言：白底、1px 描边、4px 圆角、悬停品牌色边框与轻阴影 */
.board-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  margin: 0;
  border: 1px solid var(--color-border-default);
  border-radius: 4px;
  background: var(--color-bg-default);
  color: inherit;
  text-decoration: none;
  overflow: hidden;
  transition: border-color 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease;
}

.board-card:hover,
.board-card:focus-visible {
  border-color: var(--color-border-brand);
  box-shadow: var(--shadow-default);
  transform: translateY(-1px);
}

.board-card:focus-visible {
  outline: 2px solid var(--color-border-brand);
  outline-offset: 2px;
}

/* 顶部图形版面 */
.board-card__plate {
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  height: 84px;
  padding: 12px;
  overflow: hidden;
  background: var(--color-bg-brand-sunken);
  border-bottom: 1px solid var(--color-border-subtle, var(--color-border-default));
  transition: background-color 0.16s ease;
}

.board-card:hover .board-card__plate,
.board-card:focus-visible .board-card__plate {
  background: var(--color-bg-brand-subtlest);
}

.board-card__icon {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: 1px solid var(--color-brand-subtler);
  border-radius: 4px;
  background: var(--color-bg-default);
  color: var(--color-brand-bold);
  transition: border-color 0.16s ease, color 0.16s ease;
}

.board-card:hover .board-card__icon,
.board-card:focus-visible .board-card__icon {
  border-color: var(--color-brand-bold);
}

.board-card__art {
  position: absolute;
  right: 6px;
  bottom: 4px;
  width: 120px;
  height: 76px;
  transition: transform 0.2s ease;
}

.board-card:hover .board-card__art,
.board-card:focus-visible .board-card__art {
  transform: translate(2px, -1px);
}

/* 线稿统一笔画：品牌蓝为主，浅蓝和中性灰做层级 */
.art-line {
  stroke: var(--color-brand-subtler);
  stroke-width: 2;
  stroke-linecap: round;
}

.art-line--strong {
  stroke: var(--color-brand-subtle);
}

.art-line--brand {
  stroke: var(--color-brand-bold);
  stroke-width: 1.75;
}

.art-line--neutral {
  stroke: var(--color-border-bold);
}

.art-line--dash {
  stroke-dasharray: 2 4;
}

/* 文案区：名称、说明、外链指示自下而上对齐，保证同行卡片等高 */
.board-card__body {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 6px;
  padding: 12px 14px 14px;
}

.board-card__title {
  margin: 0;
  color: var(--color-text-default);
  font-size: 14.5px;
  font-weight: 600;
  line-height: 1.35;
  overflow-wrap: break-word;
  transition: color 0.16s ease;
}

.board-card:hover .board-card__title,
.board-card:focus-visible .board-card__title {
  color: var(--color-brand-bold);
}

.board-card__meta {
  margin: 0;
  color: var(--color-text-subtle);
  font-size: 12.5px;
  line-height: 1.45;
  overflow-wrap: break-word;
}

.board-card__cta {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: auto;
  padding-top: 8px;
  color: var(--color-text-brand-bold);
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.3;
}

@media (prefers-reduced-motion: reduce) {
  .board-card,
  .board-card__plate,
  .board-card__icon,
  .board-card__art,
  .board-card__title {
    transition: none;
  }

  .board-card:hover,
  .board-card:focus-visible,
  .board-card:hover .board-card__art,
  .board-card:focus-visible .board-card__art {
    transform: none;
  }
}
</style>
