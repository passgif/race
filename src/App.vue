<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { moduleInfo, usePlatformStore, type ModuleKey } from './stores/platform'
import { useRequestLoadingStore } from './stores/requestLoading'
import RequestNotice from './components/RequestNotice.vue'

const route = useRoute()
const store = usePlatformStore()
const requestLoading = useRequestLoadingStore()
const collapsed = ref(false)
const current = computed(() => route.name === 'overview' ? '工作台' : moduleInfo[route.params.module as ModuleKey]?.label || '工作台')
const nav = Object.entries(moduleInfo) as [ModuleKey, typeof moduleInfo[ModuleKey]][]
</script>

<template>
  <div class="app-shell" :class="{ collapsed }">
    <aside class="sidebar">
      <div class="brand">
        <span class="brand-mark">L</span><span class="brand-text">领航 · 数智中台</span>
      </div>
      <div class="side-caption">业务工作台</div>
      <nav>
        <RouterLink to="/" class="nav-link home"><span>⌂</span><b>工作台</b></RouterLink>
        <div class="side-caption module-cap">业务模块</div>
        <RouterLink
          v-for="([key, item], index) in nav"
          :key="key"
          :to="`/${key}`"
          class="nav-link module"
          :style="{ '--accent': item.color }"
        >
          <span class="module-icon">{{ item.icon }}</span
          ><span class="nav-copy"
            ><b>{{ item.label }}</b
            ><small>0{{ index + 1 }}</small></span
          >
        </RouterLink>
      </nav>
      <div class="side-bottom">
        <div class="secure">
          <span>◈</span>
          <div><b>安全运行中</b><small>数据完整性已保护</small></div>
        </div>
        <button class="collapse" @click="collapsed = !collapsed">
          {{ collapsed ? "›" : "‹" }}
        </button>
      </div>
    </aside>
    <main>
      <header class="topbar">
        <div class="crumb">
          <span>领航科技平台</span><i>/</i><b>{{ current }}</b>
        </div>
        <div class="top-actions">
          <button class="icon-btn">⌕</button
          ><button class="notice">
            ♧<em>{{ store.notifications }}</em>
          </button>
          <div class="avatar">林</div>
          <div class="person"><b>林子涵</b><small>研发效能平台主管</small></div>
          <span class="down">⌄</span>
        </div>
      </header>
      <RouterView />
      <RequestNotice />
      <div v-if="requestLoading.loading" class="global-request-loading">
        <i></i><span>数据加载中…</span>
      </div>
    </main>
  </div>
</template>
