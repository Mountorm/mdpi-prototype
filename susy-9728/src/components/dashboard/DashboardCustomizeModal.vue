<script setup>
import { MButton, MIconButton, MModal, MSwitch } from '@mdpi-ui/design-system'

defineProps({
  modelValue: { type: Boolean, required: true },
  modules: { type: Array, required: true },
})

const emit = defineEmits(['update:modelValue', 'toggle', 'move', 'reset'])
</script>

<template>
  <MModal
    :model-value="modelValue"
    max-width="520px"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <template #header>Customize dashboard</template>

    <p class="mb-4 text-[13px] leading-5 text-color-subtle">
      Choose which modules appear and their order. The task queue always stays in place.
      Changes are saved in this browser.
    </p>

    <ul class="-mx-2" aria-label="Dashboard modules">
      <li
        v-for="(module, index) in modules"
        :key="module.id"
        class="flex items-center gap-1 rounded px-2 py-2"
      >
        <div class="flex shrink-0">
          <MIconButton
            icon="arrow_upward"
            size="sm"
            :disabled="index === 0"
            :a11y-text="`Move ${module.title} up`"
            @click="emit('move', module.id, -1)"
          />
          <MIconButton
            icon="arrow_downward"
            size="sm"
            :disabled="index === modules.length - 1"
            :a11y-text="`Move ${module.title} down`"
            @click="emit('move', module.id, 1)"
          />
        </div>

        <MSwitch
          class="min-w-0 flex-1 justify-between"
          :model-value="module.visible"
          :label="module.title"
          label-passive
          @update:model-value="(visible) => emit('toggle', module.id, visible)"
        />
      </li>
    </ul>

    <template #footer>
      <div class="flex w-full items-center justify-between gap-3">
        <MButton variant="tertiary" size="sm" @click="emit('reset')">Reset to default</MButton>
        <MButton variant="primary" size="sm" @click="emit('update:modelValue', false)">Done</MButton>
      </div>
    </template>
  </MModal>
</template>

<style scoped>
li + li {
  border-top: 1px solid var(--color-border-default);
}
</style>
