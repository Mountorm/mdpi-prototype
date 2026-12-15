<script setup>
import { MHeading, MTag, MText } from '@mdpi-ui/design-system'
</script>

<template>
  <section
    class="mt-10 border-t border-color-default pt-8"
    aria-label="Internal Editor, existing workspace not included in this prototype"
  >
    <div class="rounded border border-dashed border-color-default bg-content-subtler p-6">
      <div class="flex flex-wrap items-center gap-3">
        <MHeading variant="h2" style-variant="h6">Internal Editor</MHeading>
        <MTag variant="outline" state="neutral">Existing workspace unchanged</MTag>
      </div>
      <MText text-style="sm" class="mt-2 block text-color-subtle">
        The current Internal Editor tables will be mounted here.
      </MText>
      <MText text-style="sm" class="mt-1 block text-color-subtle">
        This prototype does not redesign, simulate, or connect this section.
      </MText>
    </div>
  </section>
</template>
