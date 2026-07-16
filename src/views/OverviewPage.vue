<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { moduleInfo, usePlatformStore, type ModuleKey } from '../stores/platform'

const router = useRouter(); const store = usePlatformStore()
const cards = Object.entries(moduleInfo) as [ModuleKey, typeof moduleInfo[ModuleKey]][]
const metrics = [{ label: '待办任务', value: computed(() => store.pending), unit: '项', note: '较上周 -3' }, { label: '本月交付需求', value: 36, unit: '个', note: '完成率 92%' }, { label: '研发效能指数', value: 87.6, unit: '', note: '较上月 +5.2%' }, { label: '合规健康度', value: 98, unit: '%', note: '全部受控' }]
</script>
<template>
  <section class="page overview">
    <div class="welcome">
      <div>
        <p class="eyebrow">GOOD MORNING, LIN</p>
        <h1>让每一次交付，都看得见价值</h1>
        <p>
          你好，林子涵。今日平台运行平稳，有
          <strong>{{ store.pending }} 项</strong> 事项等待你的关注。
        </p>
      </div>
      <div class="date-block"><b>2026.07.13</b><span>星期一 · 晴 · 28°C</span></div>
    </div>
    <div class="metric-grid">
      <article v-for="metric in metrics" :key="metric.label" class="metric-card">
        <p>{{ metric.label }}</p>
        <div>
          <b>{{ metric.value }}</b
          ><span>{{ metric.unit }}</span>
        </div>
        <small>{{ metric.note }}</small>
      </article>
    </div>
    <div class="content-grid">
      <section class="panel module-panel">
        <div class="panel-head">
          <div>
            <p class="eyebrow">PLATFORM CAPABILITIES</p>
            <h2>业务能力矩阵</h2>
          </div>
          <span class="muted">统一平台 · 协同推进</span>
        </div>
        <div class="module-grid">
          <button
            v-for="([key, item], index) in cards"
            :key="key"
            class="module-card"
            :style="{ '--card-color': item.color }"
            @click="router.push('/' + key)"
          >
            <span class="watermark">0{{ index + 1 }}</span
            ><span class="card-icon">{{ item.icon }}</span>
            <h3>{{ item.label }}</h3>
            <p>{{ item.desc }}</p>
            <span class="enter">进入模块 <i>→</i></span>
          </button>
        </div>
      </section>
      <section class="panel todo-panel">
        <div class="panel-head">
          <div>
            <p class="eyebrow">MY WORK</p>
            <h2>待办事项</h2>
          </div>
          <a>查看全部 →</a>
        </div>
        <div class="todo-list">
          <div v-for="item in store.items" :key="item.title" class="todo-row">
            <span class="priority" :class="item.priority === '高' ? 'high' : ''"></span>
            <div>
              <b>{{ item.title }}</b
              ><small>{{ item.owner }} · {{ item.due }}</small>
            </div>
            <button v-if="item.status !== '已完成'" @click="store.complete(item.title)">
              完成</button
            ><span v-else class="done">已完成</span>
          </div>
        </div>
      </section>
    </div>
    <section class="panel trend">
      <div class="panel-head">
        <div>
          <p class="eyebrow">R&D DELIVERY</p>
          <h2>交付效能趋势</h2>
        </div>
        <div class="legend">
          <span><i class="blue"></i>需求交付</span
          ><span><i class="green"></i>质量达标</span><b>近 6 个月</b>
        </div>
      </div>
      <div class="chart">
        <div class="ylabels">
          <span>100</span><span>75</span><span>50</span><span>25</span><span>0</span>
        </div>
        <div class="plot">
          <i></i><i></i><i></i><i></i
          ><svg viewBox="0 0 700 180" preserveAspectRatio="none">
            <defs>
              <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
                <stop stop-color="#4f7df3" stop-opacity=".22" />
                <stop offset="1" stop-color="#4f7df3" stop-opacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0,135 C55,124 70,94 116,103 S183,123 232,76 S297,89 350,63 S415,55 466,80 S536,50 582,43 S652,64 700,20 L700,180 L0,180Z"
              fill="url(#area)"
            />
            <path
              d="M0,135 C55,124 70,94 116,103 S183,123 232,76 S297,89 350,63 S415,55 466,80 S536,50 582,43 S652,64 700,20"
              fill="none"
              stroke="#4f7df3"
              stroke-width="3"
            />
            <path
              d="M0,145 C51,134 85,128 116,120 S179,109 232,104 S300,96 350,91 S410,83 466,90 S532,73 582,70 S650,66 700,58"
              fill="none"
              stroke="#1bb392"
              stroke-width="2.5"
              stroke-dasharray="5 5"
            />
          </svg>
          <div class="xlabels">
            <span>2月</span><span>3月</span><span>4月</span><span>5月</span
            ><span>6月</span><span>7月</span>
          </div>
        </div>
      </div>
    </section>
  </section>
</template>
