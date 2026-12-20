import { lvyueKnowledge } from '../data/lvyueKnowledge.ts'
import { mafengwoKnowledge, xiaohongshuKnowledge, type KnowledgeEntry } from '../data/platformKnowledge.ts'

export type Platform = 'mafengwo' | 'xiaohongshu' | 'lvyue'

export const platformLibraries: Record<Platform, KnowledgeEntry[]> = {
  lvyue: lvyueKnowledge,
  mafengwo: mafengwoKnowledge,
  xiaohongshu: xiaohongshuKnowledge,
}

function normalize(text: string) {
  return text.toLowerCase().replace(/a\/b/g, 'ab').replace(/[\s，。？！、,.!?]/g, '')
}

const lvyueTerms: Record<string, string[]> = {
  aigc: ['人工智能', 'ai生成', 'aigc', '39.6', 'occ', '文案', '差异化'],
  funnel: ['转化率', '转化低', '高流量', '高曝光', '漏斗', '下单', '支付', '差评'],
  channel: ['活动', '物料', '渠道', '核对', '上线'],
  pricing: ['定价', '调价', '业主', '节假日', '预埋'],
  priority: ['日报', '周报', '优先级', '时间管理', '多任务'],
  collaboration: ['产研', 'excel', '自动录入', '库存', '跨部门'],
  role: ['职责', '负责什么', '做什么', '管培生', '介绍一下'],
  learning: ['收获', '成长', '学到', '反思'],
}

export function answerPlatform(platform: Platform, question: string) {
  const entries = platformLibraries[platform]
  const q = normalize(question)
  if (!q) return { reply: '请输入具体问题。', sources: [] as string[] }
  const exact = entries.find(entry => normalize(entry.question) === q || normalize(entry.title) === q)
  if (exact) return { reply: exact.answer, sources: [exact.source] }

  if (platform === 'lvyue') {
    const ranked = entries.map(entry => ({
      entry,
      score: entry.keywords.filter(word => word !== '旅悦' && q.includes(normalize(word))).length
        + (lvyueTerms[entry.id] ?? []).filter(word => q.includes(normalize(word))).length * 3,
    })).sort((a, b) => b.score - a.score)
    const entry = ranked[0]
    if (entry.score > 0) return { reply: entry.entry.answer, sources: [entry.entry.source] }
    if (/旅悦|管培/.test(q) && /介绍|经历|工作|概况/.test(q)) {
      return { reply: entries[0].answer, sources: [entries[0].source] }
    }
    return { reply: '现有记录没有足够信息回答这个问题。可以问我房源优化、渠道活动、节假日定价、转化诊断或日报周报。', sources: [] as string[] }
  }

  if (/介绍|负责什么|做什么|工作范围|经历概况/.test(q)) {
    if (platform === 'xiaohongshu') {
      return {
        reply: '我在小红书担任产品运营实习生，参与直播购物用户研究、商品页面优化与 PRD、AB 测试方案设计，以及腰尾部达人分层和成长任务试跑。',
        sources: ['面试项目复盘·小红书问题 1–4'],
      }
    }
    const role = entries.find(entry => entry.id === 'role')!
    return { reply: role.answer, sources: [role.source] }
  }

  const ranked = entries.map(entry => ({
    entry,
    score: entry.keywords.reduce((score, word) => {
      const term = normalize(word)
      return score + (q.includes(term) ? (term === '马蜂窝' ? 0 : term.length > 3 ? 3 : 2) : 0)
    }, 0),
  })).sort((a, b) => b.score - a.score)
  if (!ranked[0]?.score) {
    return { reply: '现有记录没有足够信息回答这个问题。请尝试询问目录中的具体项目。', sources: [] as string[] }
  }
  return { reply: ranked[0].entry.answer, sources: [ranked[0].entry.source] }
}
