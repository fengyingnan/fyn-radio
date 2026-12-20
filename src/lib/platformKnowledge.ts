import { mafengwoKnowledge, xiaohongshuKnowledge, type KnowledgeEntry } from '../data/platformKnowledge.ts'

export type Platform = 'mafengwo' | 'xiaohongshu'

export const platformLibraries: Record<Platform, KnowledgeEntry[]> = {
  mafengwo: mafengwoKnowledge,
  xiaohongshu: xiaohongshuKnowledge,
}

function normalize(text: string) {
  return text.toLowerCase().replace(/a\/b/g, 'ab').replace(/[\s，。？！、,.!?]/g, '')
}

export function answerPlatform(platform: Platform, question: string) {
  const entries = platformLibraries[platform]
  const q = normalize(question)
  if (!q) return { reply: '请输入具体问题。', sources: [] as string[] }
  const exact = entries.find(entry => normalize(entry.question) === q || normalize(entry.title) === q)
  if (exact) return { reply: exact.answer, sources: [exact.source] }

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
