<script setup>
import { MHeading } from '@mdpi-ui/design-system'

// 占位模块：内容还在调研，先保留面板位置和自定义能力，避免看起来像漏渲染。
defineProps({
  heading: { type: String, required: true },
  headingId: { type: String, required: true },
})
</script>

<template>
  <section
    :aria-labelledby="headingId"
    class="rounded border border-color-default bg-default p-4 lg:p-5"
  >
    <MHeading :id="headingId" variant="h2" style-variant="h5">{{ heading }}</MHeading>
    <p class="mt-3 text-[13px] text-color-subtle">Content to be defined.</p>
  </section>
</template>
