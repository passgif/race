import { defineStore } from 'pinia'

export type ModuleKey = 'compliance' | 'assessment' | 'metrics' | 'pmo' | 'glory'
export interface WorkItem { title: string; owner: string; due: string; status: '进行中' | '待处理' | '已完成'; priority?: string }

export const moduleInfo: Record<ModuleKey, { label: string; en: string; icon: string; color: string; desc: string }> = {
  compliance: { label: '监管合规与任务管理', en: 'COMPLIANCE', icon: '◇', color: '#4979f5', desc: '同步监管要求与政策动态，推进关键合规事项闭环落地。' },
  assessment: { label: '集团考核自动化', en: 'ASSESSMENT', icon: '◫', color: '#0d9d88', desc: '自动采集考核数据、计算指标并输出精准报送文件。' },
  metrics: { label: '部门研发效能度量', en: 'METRICS', icon: '⌁', color: '#6f5bea', desc: '覆盖研发全流程数据采集、可视化分析与考核报告。' },
  pmo: { label: 'PMO工作平台与集成服务', en: 'PMO & SERVICES', icon: '◎', color: '#e89532', desc: '统一承载 PMO 工作、服务管理及安全可靠的数据集成。' },
  glory: { label: '目标与激励中心', en: 'GLORY CENTER', icon: '✦', color: '#d55a9b', desc: '将 KPI、OKR 与微微章融入研发全链路，连接目标、执行与激励。' }
}

export const usePlatformStore = defineStore('platform', {
  state: () => ({
    notifications: 5,
    activeProject: '数字化研发中心',
    items: [
      { title: '二季度监管数据报送核验', owner: '王晨', due: '今天 17:00', status: '进行中', priority: '高' },
      { title: '集团考核指标口径确认', owner: '刘敏', due: '7月16日', status: '待处理', priority: '中' },
      { title: '生产变更流程巡检', owner: '陈亮', due: '7月18日', status: '进行中', priority: '高' },
      { title: '研发效能月度报告生成', owner: '系统任务', due: '7月20日', status: '待处理', priority: '中' }
    ] as WorkItem[]
  }),
  getters: { pending: (s) => s.items.filter((i) => i.status !== '已完成').length },
  actions: { complete(title: string) { const item = this.items.find((i) => i.title === title); if (item) item.status = '已完成' } }
})
