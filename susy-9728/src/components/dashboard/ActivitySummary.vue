<script setup>
import { MHeading, MSelect } from '@mdpi-ui/design-system'
import ActivityConceptOffset from '@/components/dashboard/activity-concepts/ActivityConceptOffset.vue'
import { useActivityBands } from '@/utils/activity'

const emit = defineEmits(['select'])
const { rangeModel, visibleBands, ranges } = useActivityBands()
</script>

<template>
  <section
    v-if="visibleBands.length"
    aria-label="Activity summary"
    class="activity-summary rounded border border-color-default bg-default p-4 lg:p-5"
  >
    <div class="flex flex-wrap items-center justify-between gap-3">
      <MHeading variant="h2" style-variant="h5">Activity</MHeading>
      <div class="w-[150px] max-w-full">
        <MSelect
          v-model="rangeModel"
          :items="ranges"
          outlined
          size="sm"
          name="activity-range"
          aria-label="Activity time range"
        />
      </div>
    </div>

    <div class="mt-4">
      <ActivityConceptOffset :bands="visibleBands" @select="emit('select', $event)" />
    </div>
  </section>
</template>
