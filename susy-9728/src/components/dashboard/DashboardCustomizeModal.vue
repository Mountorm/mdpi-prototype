<script setup>
import { ref } from 'vue'
import { MButton, MIcon, MModal, MSwitch } from '@mdpi-ui/design-system'

const props = defineProps({
  modelValue: { type: Boolean, required: true },
  modules: { type: Array, required: true },
  anchorStyle: { type: String, default: 'top' },
})

const emit = defineEmits(['update:modelValue', 'update:anchorStyle', 'toggle', 'reorder', 'reset'])

const ANCHOR_OPTIONS = [
  { value: 'top', label: 'Tabs' },
  { value: 'right', label: 'Right list' },
]

const draggedId = ref('')
const dropIndicator = ref(null)

function resetDrag() {
  draggedId.value = ''
  dropIndicator.value = null
}

function onDragStart(event, module) {
  draggedId.value = module.id
  dropIndicator.value = null
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('text/plain', module.id)
  const row = event.currentTarget.closest('li')
  if (row) event.dataTransfer.setDragImage(row, 16, 16)
}

function onDragOver(event, module) {
  if (!draggedId.value) return
  event.preventDefault()
  event.dataTransfer.dropEffect = 'move'
  if (draggedId.value === module.id) {
    dropIndicator.value = null
    return
  }
  const rect = event.currentTarget.getBoundingClientRect()
  const position = event.clientY < rect.top + rect.height / 2 ? 'before' : 'after'
  dropIndicator.value = { id: module.id, position }
}

function reorderTo(sourceId, targetId, position) {
  const ids = props.modules.map((module) => module.id)
  const sourceIndex = ids.indexOf(sourceId)
  if (sourceIndex < 0 || sourceId === targetId) return
  ids.splice(sourceIndex, 1)
  const targetIndex = ids.indexOf(targetId)
  if (targetIndex < 0) return
  ids.splice(position === 'after' ? targetIndex + 1 : targetIndex, 0, sourceId)
  emit('reorder', ids)
}

function onDrop(event, module) {
  event.preventDefault()
  const sourceId = draggedId.value || event.dataTransfer.getData('text/plain')
  const position =
    dropIndicator.value?.id === module.id ? dropIndicator.value.position : 'before'
  resetDrag()
  if (sourceId) reorderTo(sourceId, module.id, position)
}

function onHandleKeydown(event, module) {
  const direction = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0
  if (!direction) return
  event.preventDefault()
  const index = props.modules.findIndex((item) => item.id === module.id)
  const target = props.modules[index + direction]
  if (!target) return
  reorderTo(module.id, target.id, direction < 0 ? 'before' : 'after')
}
</script>

<template>
  <MModal
    :model-value="modelValue"
    max-width="520px"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <template #header>Customize dashboard</template>

    <p class="mb-4 text-[13px] leading-5 text-color-subtle">
      Choose which modules appear. Drag the handle to reorder; the task queue always stays in place.
      Changes are saved in this browser.
    </p>

    <ul class="-mx-2" aria-label="Dashboard modules">
      <li
        v-for="module in modules"
        :key="module.id"
        class="customize-row flex items-center gap-2 rounded px-2 py-2"
        :class="{
          'is-dragging': draggedId === module.id,
          'is-drop-before': dropIndicator?.id === module.id && dropIndicator.position === 'before',
          'is-drop-after': dropIndicator?.id === module.id && dropIndicator.position === 'after',
        }"
        @dragover="onDragOver($event, module)"
        @drop="onDrop($event, module)"
      >
        <span
          class="drag-handle"
          role="button"
          tabindex="0"
          draggable="true"
          :aria-label="`Reorder ${module.title}`"
          :title="`Drag to reorder ${module.title}`"
          @dragstart="onDragStart($event, module)"
          @dragend="resetDrag"
          @keydown="onHandleKeydown($event, module)"
        >
          <MIcon name="drag_indicator" size="sm" />
        </span>

        <MSwitch
          class="min-w-0 flex-1 justify-between"
          :model-value="module.visible"
          :label="module.title"
          label-passive
          @update:model-value="(visible) => emit('toggle', module.id, visible)"
        />
      </li>
    </ul>

    <div class="mt-4 border-t border-color-default pt-4">
      <p class="mb-2 text-[13px] font-medium text-color-default">Anchor navigation</p>
      <div class="flex flex-wrap gap-2" role="group" aria-label="Anchor navigation style">
        <MButton
          v-for="option in ANCHOR_OPTIONS"
          :key="option.value"
          variant="secondary"
          size="sm"
          :active="anchorStyle === option.value"
          :aria-pressed="anchorStyle === option.value"
          @click="emit('update:anchorStyle', option.value)"
        >
          {{ option.label }}
        </MButton>
      </div>
    </div>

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

.customize-row {
  position: relative;
  transition: opacity 0.12s ease, background-color 0.12s ease;
}

.customize-row:hover {
  background: var(--color-bg-content-subtler);
}

.customize-row.is-dragging {
  opacity: 0.45;
}

.customize-row.is-drop-before::before,
.customize-row.is-drop-after::after {
  position: absolute;
  right: 0;
  left: 0;
  height: 2px;
  border-radius: 1px;
  background: var(--color-border-brand);
  content: '';
  pointer-events: none;
}

.customize-row.is-drop-before::before {
  top: -1px;
}

.customize-row.is-drop-after::after {
  bottom: -1px;
}

.drag-handle {
  display: inline-flex;
  width: 24px;
  height: 24px;
  flex: none;
  align-items: center;
  justify-content: center;
  border-radius: 2px;
  color: var(--color-text-subtlest);
  cursor: grab;
  transition: color 0.12s ease, background-color 0.12s ease;
}

.drag-handle:hover {
  background: var(--color-bg-content-subtle);
  color: var(--color-text-default);
}

.drag-handle:active {
  cursor: grabbing;
}

.drag-handle:focus-visible {
  outline: 2px solid var(--color-border-brand);
  outline-offset: 1px;
}

@media (prefers-reduced-motion: reduce) {
  .customize-row,
  .drag-handle {
    transition: none;
  }
}
</style>
