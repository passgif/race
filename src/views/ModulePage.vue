<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { moduleInfo, usePlatformStore, type ModuleKey } from '../stores/platform'
const route = useRoute(); const router = useRouter(); const store = usePlatformStore()
const key = computed(() => route.params.module as ModuleKey)
const info = computed(() => moduleInfo[key.value] || moduleInfo.metrics)
const configurations: Record<ModuleKey, { stat: string; value: string; cards: [string, string, string][] }> = {
 compliance: { stat: '合规健康度', value: '98.0%', cards: [['政策动态', '12 条', '本周同步 3 条'], ['监管任务', '8 项', '6 项执行中'], ['风险预警', '2 项', '需重点关注']] },
 assessment: { stat: '考核数据完整率', value: '96.8%', cards: [['版本更新', '38 次', '已自动采集'], ['需求分析', '126 条', '本月已核验'], ['缺陷管理', '92.5%', '质量指标达标']] },
 metrics: { stat: '研发效能指数', value: '87.6', cards: [['生产与部署', '142 次', '成功率 99.3%'], ['测试与质量', '89.2%', '覆盖率提升 4.8%'], ['安全与治理', '100%', '无高危遗留']] },
 pmo: { stat: '服务运行健康度', value: '99.9%', cards: [['工作巡检', '24 项', '今日完成 18 项'], ['集成服务', '36 个', '稳定运行'], ['数据安全', '0 事件', '完整性受保护']] }
 ,glory: { stat: '目标激励参与率', value: '93.6%', cards: [['目标对齐', '86.4%', '跨团队协同进行中'], ['微微章激励', '1,286 枚', '本月新增 214 枚'], ['绩效成长', '89.5', '个人能力画像持续完善']] }
}
const config = computed(() => configurations[key.value] || configurations.metrics)
</script>
<template>
  <section class="page module-page">
    <div class="module-hero" :style="{ '--hero-color': info.color }">
      <div>
        <p class="eyebrow">{{ info.en }}</p>
        <h1>{{ info.label }}</h1>
        <p>{{ info.desc }}</p>
      </div>
      <div class="hero-stat">
        <span>{{ config.stat }}</span
        ><b>{{ config.value }}</b
        ><i>↗ 持续改善</i>
      </div>
    </div>
    <div class="module-content">
      <div class="focus-head">
        <div>
          <p class="eyebrow">KEY CAPABILITIES</p>
          <h2>核心工作概览</h2>
        </div>
        <button class="primary" @click="router.push('/')">返回工作台</button>
      </div>
      <div class="focus-grid">
        <article v-for="(card, index) in config.cards" :key="card[0]" class="focus-card">
          <span>0{{ index + 1 }}</span>
          <h3>{{ card[0] }}</h3>
          <b>{{ card[1] }}</b>
          <p>{{ card[2] }}</p>
          <div class="progress">
            <i :style="{ width: `${74 + index * 9}%`, background: info.color }"></i>
          </div>
        </article>
      </div>
      <section class="panel record">
        <div class="panel-head">
          <div>
            <p class="eyebrow">RECENT ACTIVITY</p>
            <h2>最近动态</h2>
          </div>
          <a>导出数据 ↓</a>
        </div>
        <div v-for="item in store.items.slice(0, 3)" :key="item.title" class="record-row">
          <span class="record-dot" :style="{ background: info.color }"></span>
          <div>
            <b>{{ item.title }}</b
            ><small>{{ item.owner }} · {{ item.due }}</small>
          </div>
          <span class="tag">{{ item.status }}</span>
        </div>
      </section>
    </div>
  </section>
</template>
