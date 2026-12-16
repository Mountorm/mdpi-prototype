<script setup>
import { MHeading, MIcon } from '@mdpi-ui/design-system'

// Resources 面板：按角色分组的资源列表，只提供查看或下载入口。
defineProps({
  groups: { type: Array, required: true },
})

const emit = defineEmits(['select'])

const KIND_ICONS = {
  guide: 'menu_book',
  pdf: 'picture_as_pdf',
  template: 'description',
  checklist: 'checklist',
}

function kindIcon(item) {
  return KIND_ICONS[item.kind] || 'description'
}

function actionIcon(item) {
  return item.action === 'download' ? 'download' : 'open_in_new'
}

function actionLabel(item) {
  return item.action === 'download' ? 'download' : 'open in new tab'
}
</script>

<template>
  <section
    aria-labelledby="resources-heading"
    class="rounded border border-color-default bg-default p-4 lg:p-5"
  >
    <MHeading id="resources-heading" variant="h2" style-variant="h5">Resources(Not real)</MHeading>

    <div class="resource-groups-wrap mt-4">
      <div class="resource-groups">
        <section
          v-for="group in groups"
          :key="group.id"
          class="resource-group"
          :aria-labelledby="`resource-group-${group.id}`"
        >
          <h3 :id="`resource-group-${group.id}`" class="resource-group__title">{{ group.title }}</h3>

          <ul class="resource-list">
            <li v-for="item in group.items" :key="item.id">
              <a
                class="resource-row"
                :href="item.url"
                :target="item.action === 'view' ? '_blank' : undefined"
                :rel="item.action === 'view' ? 'noopener noreferrer' : undefined"
                :aria-label="`${item.title}: ${actionLabel(item)}`"
                @click.prevent="emit('select', item)"
              >
                <span class="resource-row__icon" aria-hidden="true">
                  <MIcon :name="kindIcon(item)" size="sm" />
                </span>

                <span class="resource-row__label">{{ item.title }}</span>

                <span class="resource-row__action" aria-hidden="true">
                  <MIcon :name="actionIcon(item)" size="sm" />
                </span>
              </a>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </section>
</template>

<style scoped>
.resource-groups-wrap {
  container-type: inline-size;
}

.resource-groups {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px 32px;
}

@container (min-width: 640px) {
  .resource-groups {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.resource-group {
  min-width: 0;
}

.resource-group__title {
  margin: 0 0 6px;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--color-border-subtle);
  color: var(--color-text-subtle);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  line-height: 1.3;
  text-transform: uppercase;
}

.resource-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.resource-row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 40px;
  padding: 8px 10px;
  border-radius: 4px;
  color: var(--color-text-default);
  text-decoration: none;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.resource-row:hover,
.resource-row:focus-visible {
  background: var(--color-bg-content-subtle);
}

.resource-row:focus-visible {
  outline: 2px solid var(--color-border-brand);
  outline-offset: -2px;
}

.resource-row__icon {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  color: var(--color-text-subtle);
  transition: color 0.14s ease;
}

.resource-row__label {
  flex: 1 1 auto;
  min-width: 0;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.35;
}

.resource-row__action {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  color: var(--color-text-subtlest);
  transition: color 0.14s ease;
}

.resource-row:hover .resource-row__icon,
.resource-row:focus-visible .resource-row__icon,
.resource-row:hover .resource-row__action,
.resource-row:focus-visible .resource-row__action,
.resource-row:hover .resource-row__label,
.resource-row:focus-visible .resource-row__label {
  color: var(--color-text-brand-bold);
}

@media (max-width: 480px) {
  .resource-row {
    padding: 8px 6px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .resource-row,
  .resource-row__icon,
  .resource-row__action {
    transition: none;
  }
}
</style>
