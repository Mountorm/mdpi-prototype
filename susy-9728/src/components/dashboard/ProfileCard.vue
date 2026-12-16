<script setup>
import { computed } from 'vue'
import { MHeading } from '@mdpi-ui/design-system'

const props = defineProps({
  user: { type: Object, required: true },
})

const fullName = computed(() =>
  [props.user.title, props.user.firstName, props.user.lastName].filter(Boolean).join(' '),
)

const affiliation = computed(() =>
  [props.user.department, props.user.organization].filter(Boolean).join(', '),
)
</script>

<template>
  <!-- 身份与角色放在页面最上方：角色决定队列里出现哪些任务，机构决定作者身份是否完整 -->
  <section
    aria-label="Your profile"
    class="flex flex-wrap items-start gap-4 rounded p-4"
  >
    <div class="min-w-0 flex-1 basis-[360px]">
      <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <MHeading variant="h1" style-variant="h5">{{ fullName }}</MHeading>
        <span class="text-[13px] text-color-subtle">{{ user.email }}</span>
      </div>

      <div class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-color-subtle">
        <span class="inline-flex items-center gap-2">
          <span>{{ affiliation }}</span>
          <span class="vsep" aria-hidden="true"></span>
          <span>{{ user.country }}</span>
        </span>
        <a
          v-if="user.orcid"
          :href="`https://orcid.org/${user.orcid}`"
          target="_blank"
          rel="noopener noreferrer"
          :title="`ORCID iD ${user.orcid}, opens orcid.org in a new tab`"
          class="profile-link inline-flex items-center gap-1.5 text-color-link-bold hover:underline"
        >
          <img class="orcid-icon" :src="'./build/img/icon/orcid_medium.png'" alt="" aria-hidden="true" />
          <span class="mono tabular-nums">{{ user.orcid }}</span>
          <span class="visually-hidden">(opens orcid.org in a new tab)</span>
        </a>
        <!-- 未绑定：用系统自带的灰色 ORCID 图标，不加文字，鼠标悬停说明状态 -->
        <span v-else class="inline-flex items-center gap-1.5" title="ORCID iD not linked">
          <img class="orcid-icon" :src="'./build/img/icon/orcid_grey.svg'" alt="" aria-hidden="true" />
          <span class="visually-hidden">ORCID iD not linked</span>
        </span>
      </div>
    </div>

    <div v-if="$slots.actions" class="ml-auto flex flex-wrap items-center gap-2">
      <slot name="actions" />
    </div>
  </section>
</template>

<style scoped>
.orcid-icon {
  width: 16px;
  height: 16px;
  flex: none;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

.mono {
  font-family: var(--font-mono);
}

.vsep {
  display: inline-block;
  width: 1px;
  height: 12px;
  flex: none;
  background: var(--color-border-default);
}
</style>
