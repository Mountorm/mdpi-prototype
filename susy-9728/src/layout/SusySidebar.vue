<script setup>
import { useRouter } from 'vue-router'

const emit = defineEmits(['expand'])
const router = useRouter()

function openDashboard() {
  emit('expand')
  router.push('/')
}
</script>

<template>
  <nav id="leftcol" aria-label="Side navigation">
    <div class="menu-container active">
      <i
        class="caption-icon ms collapse-icon"
        role="button"
        tabindex="0"
        title="Dashboard"
        aria-label="Dashboard"
        @click="openDashboard"
        @keydown.enter.prevent="openDashboard"
        @keydown.space.prevent="openDashboard"
      >dashboard</i>
      <div class="menu-caption">
        <router-link
          to="/"
          class="!tw-flex tw-items-center text-caption-title menu-toggle"
          aria-current="page"
        >
          <i class="caption-icon ms">dashboard</i>
          <span class="!tw-p-0 tw-flex-1 tw-truncate">Dashboard</span>
        </router-link>
      </div>
    </div>
  </nav>
</template>
