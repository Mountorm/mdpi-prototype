import { computed, ref } from 'vue'
import { ACTIVITY_COLUMNS, ACTIVITY_RANGES, CURRENT_USER_ROLES } from '@/data/dashboard'

export function isZeroActivityValue(value) {
  return value === 0 || value === '0'
}

// 方案预览共用同一套显隐口径：按角色过滤，再隐藏当前时间维度下的 0 值
export function useActivityBands() {
  const range = ref('year')

  const rangeModel = computed({
    get: () => ACTIVITY_RANGES.find((item) => item.value === range.value) ?? ACTIVITY_RANGES[1],
    set: (item) => {
      range.value = item?.value ?? 'year'
    },
  })

  const visibleBands = computed(() =>
    ACTIVITY_COLUMNS.map((column) => ({
      ...column,
      items: column.items
        .filter(
          (item) =>
            item.roles.length === 0 ||
            item.roles.some((role) => CURRENT_USER_ROLES.includes(role)),
        )
        .map((item) => ({
          ...item,
          id: `${column.id}-${item.label}`,
          columnTitle: column.title,
          value: item.values[range.value],
        }))
        .filter((item) => !isZeroActivityValue(item.value)),
    })).filter((column) => column.items.length),
  )

  return { range, rangeModel, visibleBands, ranges: ACTIVITY_RANGES }
}
