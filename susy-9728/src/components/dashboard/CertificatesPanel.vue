<script setup>
import { MHeading, MIcon } from '@mdpi-ui/design-system'

// 证书入口面板：外壳沿用 Dashboard 标准模块面板。
// 内部走「荣誉徽章 + 折角证书纸」方向：象牙纸面、太阳纹奖章与缎带、右上折角；
// 不使用斜条纹，与 Activity 的套印海报明确区分。
// 只展示证书名称和入口，不生成或下载证书。
defineProps({
  items: { type: Array, required: true },
})

const emit = defineEmits(['select'])

const ICONS = {
  'acceptance-certificate': 'task_alt',
  'publication-certificate': 'article',
  'english-editing-certificate': 'translate',
  'reviewer-certificate': 'rate_review',
  'reviewer-board-certificate': 'groups',
  'top-reviewer-award-certificate': 'emoji_events',
  'editor-role-certificate': 'edit_note',
  'topic-editor-certificate': 'lightbulb',
  'subject-editor-certificate': 'menu_book',
  'english-editor-certificate': 'school',
}

function iconFor(item) {
  return ICONS[item.id] || 'workspace_premium'
}
</script>

<template>
  <section
    aria-labelledby="certificates-heading"
    class="rounded border border-color-default bg-default p-4 lg:p-5"
  >
    <MHeading id="certificates-heading" variant="h2" style-variant="h5">Certificates</MHeading>

    <div class="certificates-gallery-wrap mt-4">
      <ul
        class="certificates-gallery"
        aria-label="Available certificate entries"
      >
        <li
          v-for="item in items"
          :key="item.id"
          class="certificate-cell"
        >
          <a
            class="certificate-plaque"
            :href="item.url"
            :aria-label="`${item.label}: open certificate page`"
            @click.prevent="emit('select', item)"
          >
            <!-- 奖章：太阳纹金环 + 深蓝圆芯 + 缎带 -->
            <span class="certificate-seal" aria-hidden="true">
              <span class="certificate-seal__ribbon"></span>
              <span class="certificate-seal__disc">
                <MIcon :name="iconFor(item)" size="sm" />
              </span>
            </span>

            <!-- 证书名称 -->
            <span class="certificate-plaque__label">{{ item.label }}</span>

            <!-- 右上折角 -->
            <span class="certificate-plaque__fold" aria-hidden="true"></span>

            <!-- 纸面淡水印 -->
            <img
              class="certificate-plaque__watermark"
              :src="'./assets/mdpi-logo-blue.svg'"
              alt=""
              aria-hidden="true"
            />
          </a>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
/* 容器查询：按模块可用宽度切换排布 */
.certificates-gallery-wrap {
  container-type: inline-size;
}

.certificates-gallery {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-auto-rows: 1fr;
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}

@container (min-width: 600px) {
  .certificates-gallery {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.certificate-cell {
  display: flex;
  min-width: 0;
  filter: drop-shadow(0 1px 1px rgba(125, 75, 17, 0.08));
  transition: filter 0.2s ease;
}

/* 外投影放在父级，卡片裁口才能带出完整投影 */
.certificate-cell:has(.certificate-plaque:hover),
.certificate-cell:has(.certificate-plaque:focus-visible) {
  filter:
    drop-shadow(0 8px 14px rgba(125, 75, 17, 0.24))
    drop-shadow(0 2px 3px rgba(125, 75, 17, 0.08));
}

/* 证书奖牌：象牙纸底 + 细点纸纹 + 金色描边，右上留折角 */
.certificate-plaque {
  position: relative;
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 86px;
  margin: 0;
  padding: 16px 18px;
  border: 1px solid color-mix(in srgb, var(--color-yellow-700) 38%, var(--color-border-default));
  border-radius: 5px;
  clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%);
  background-color: var(--color-bg-default);
  background-image:
    radial-gradient(
      color-mix(in srgb, var(--color-yellow-700) 11%, transparent) 0.6px,
      transparent 0.9px
    ),
    radial-gradient(
      130% 160% at 0% 0%,
      color-mix(in srgb, var(--color-yellow-000) 55%, transparent) 0%,
      transparent 58%
    );
  background-size: 7px 7px, 100% 100%;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9);
  color: inherit;
  text-decoration: none;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.2s ease;
}

/* 悬停时一道柔和反光扫过纸面 */
.certificate-plaque::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 0;
  background: linear-gradient(
    105deg,
    transparent 30%,
    rgba(255, 255, 255, 0.7) 50%,
    transparent 70%
  );
  transform: translateX(-115%);
  pointer-events: none;
  transition: transform 0.65s ease;
}

.certificate-plaque > * {
  position: relative;
  z-index: 1;
}

.certificate-plaque:hover,
.certificate-plaque:focus-visible {
  border-color: var(--color-yellow-700);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95);
  transform: translateY(-2px);
}

.certificate-plaque:hover::after,
.certificate-plaque:focus-visible::after {
  transform: translateX(115%);
}

.certificate-plaque:active {
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85);
  transform: translateY(0);
}

.certificate-plaque:focus-visible {
  outline: none;
  box-shadow:
    inset 0 0 0 2px var(--color-border-brand),
    inset 0 1px 0 rgba(255, 255, 255, 0.95);
}

/* 奖章：外层太阳纹金环，内层深蓝圆芯，底部垂下金色缎带 */
.certificate-seal {
  position: relative;
  display: inline-flex;
  flex: 0 0 auto;
  align-items: flex-start;
  justify-content: center;
  width: 50px;
  height: 56px;
  padding-top: 4px;
}

.certificate-seal__ribbon {
  position: absolute;
  top: 32px;
  left: 50%;
  width: 24px;
  height: 22px;
  background: linear-gradient(
    180deg,
    var(--color-yellow-700) 0%,
    var(--color-yellow-800) 100%
  );
  clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%);
  transform: translateX(-50%);
  transition: transform 0.2s ease;
}

.certificate-seal__disc {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background:
    radial-gradient(
      circle at 50% 50%,
      var(--color-brand-bolder) 0 55%,
      transparent 56%
    ),
    repeating-conic-gradient(
      from 0deg,
      var(--color-yellow-700) 0deg 5deg,
      var(--color-yellow-000) 5deg 10deg
    );
  box-shadow:
    inset 0 0 0 2px color-mix(in srgb, var(--color-yellow-000) 70%, transparent),
    0 2px 5px rgba(125, 75, 17, 0.28);
  color: var(--color-yellow-000);
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease;
}

.certificate-plaque:hover .certificate-seal__disc,
.certificate-plaque:focus-visible .certificate-seal__disc {
  box-shadow:
    inset 0 0 0 2px color-mix(in srgb, var(--color-yellow-000) 85%, transparent),
    0 4px 10px rgba(125, 75, 17, 0.36);
  transform: rotate(-8deg) scale(1.05);
}

.certificate-plaque:hover .certificate-seal__ribbon,
.certificate-plaque:focus-visible .certificate-seal__ribbon {
  transform: translateX(-50%) translateY(2px);
}

/* 证书名称：衬线、常规字重，长短名称自然换行 */
.certificate-plaque__label {
  flex: 1 1 auto;
  min-width: 0;
  color: var(--color-text-default);
  font-family: Georgia, "Times New Roman", "Noto Serif", serif;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: 0.01em;
  overflow-wrap: break-word;
  text-wrap: balance;
  transition: color 0.2s ease;
}

.certificate-plaque:hover .certificate-plaque__label,
.certificate-plaque:focus-visible .certificate-plaque__label {
  color: var(--color-brand-bolder);
}

/* 右上折角：像证书纸翻起的一角；与卡片裁口对齐，覆盖该段边线 */
.certificate-plaque__fold {
  position: absolute;
  top: -1px;
  right: -1px;
  z-index: 2;
  width: 18px;
  height: 18px;
  border-bottom-left-radius: 4px;
  background: linear-gradient(
    225deg,
    var(--color-bg-default) 0 48%,
    color-mix(in srgb, var(--color-yellow-700) 30%, var(--color-yellow-000)) 50%
  );
  box-shadow: -1px 1px 2px rgba(125, 75, 17, 0.14);
  transition: width 0.2s ease, height 0.2s ease;
}

/* 右下角淡水印：压得很淡不抢读 */
.certificate-plaque__watermark {
  position: absolute;
  right: 30px;
  bottom: 6px;
  z-index: 0;
  width: 46px;
  height: auto;
  opacity: 0.06;
  pointer-events: none;
  user-select: none;
}

@media (max-width: 480px) {
  .certificate-plaque {
    gap: 12px;
    min-height: 76px;
    padding: 14px 14px;
  }

  .certificate-seal {
    width: 44px;
    height: 50px;
  }

  .certificate-seal__disc {
    width: 40px;
    height: 40px;
  }

  .certificate-seal__ribbon {
    top: 28px;
    width: 20px;
    height: 20px;
  }

  .certificate-plaque__label {
    font-size: 15px;
  }

  .certificate-plaque__watermark {
    right: 26px;
    width: 40px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .certificate-cell,
  .certificate-plaque,
  .certificate-plaque::after,
  .certificate-plaque__label,
  .certificate-plaque__fold,
  .certificate-seal__disc,
  .certificate-seal__ribbon {
    transition: none;
  }

  .certificate-plaque:hover,
  .certificate-plaque:focus-visible,
  .certificate-plaque:hover .certificate-seal__disc,
  .certificate-plaque:focus-visible .certificate-seal__disc,
  .certificate-plaque:hover .certificate-seal__ribbon,
  .certificate-plaque:focus-visible .certificate-seal__ribbon {
    transform: none;
  }

  .certificate-plaque:hover .certificate-seal__ribbon,
  .certificate-plaque:focus-visible .certificate-seal__ribbon {
    transform: translateX(-50%);
  }

  .certificate-plaque::after {
    display: none;
  }
}
</style>
