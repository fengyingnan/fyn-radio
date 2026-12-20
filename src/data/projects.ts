import christmas from '../assets/discs/christmas.png'
import commerce from '../assets/discs/commerce.png'
import kpop from '../assets/discs/kpop.png'
import lvyue from '../assets/discs/lvyue.png'
import mafengwo from '../assets/discs/mafengwo.png'
import xiaohongshu from '../assets/discs/xiaohongshu.png'

export type CoverMotifName =
  | 'identity'
  | 'ledger'
  | 'signal'
  | 'fan'
  | 'static'
  | 'archive'

export type Project = {
  slug: string
  catalog: string
  title: string
  category: string
  year: string
  role: string
  frequency: string
  accent: string
  motif: CoverMotifName
  cover: string
  summary: string
  description: string
  link?: string
  linkLabel?: string
  download?: string
  video?: string
  poster?: string
}

export const projects: Project[] = [
  {
    slug: 'mafengwo',
    catalog: 'FYN-001',
    title: '马蜂窝',
    category: '实习经历',
    year: '2024',
    role: '内容运营实习生',
    frequency: '104.7',
    accent: '#E0B000',
    motif: 'identity',
    cover: mafengwo,
    summary: '马蜂窝 · UGC 内容与创作者运营。',
    description:
      '参与游记审核定级、创作者社群运营和年度蜂首活动。',
  },
  {
    slug: 'lvyue',
    catalog: 'FYN-002',
    title: '旅悦',
    category: '工作经历',
    year: '2025',
    role: '行业运营',
    frequency: '98.2',
    accent: '#263A2D',
    motif: 'ledger',
    cover: lvyue,
    summary: '旅悦集团OTA 行业运营经历。',
    description:
      '参与民宿线上运营、渠道活动管理、节假日定价沟通与房源内容优化。下方知识库整理了相关工作方法、项目复盘及历史问答。',
  },
  {
    slug: 'christmas-game',
    catalog: 'FYN-003',
    title: '圣诞游戏',
    category: '独立游戏',
    year: '2026',
    role: '一人创作',
    frequency: '91.5',
    accent: '#6B1F2A',
    motif: 'signal',
    cover: christmas,
    summary: '独立制作的复古风格寻物问答小游戏',
    description:
      '一款温暖治愈的圣诞主题探索小游戏。玩家可以在布满圣诞装饰的小屋里自由漫步，探索壁炉、雪景球、热可可和藏着回忆的小摆件。每探索一个摆件，就会遇到一道关于「我」的小问题。答对后即可获得专属圣诞挂饰，亲手装点圣诞树。随着挂饰逐渐挂满，圣诞树也会越来越闪耀。完成全部收集后，还可以解锁一封藏在小屋里的圣诞信。\n\n提示：3D建模文件较大，如果需要体验，可点击链接稍等1-2分钟刷新即可；也欢迎看实机演示视频～\n\n游戏最后留言已接supabase，本人可sql查询，无需登陆，欢迎留言～',
    link: 'https://fengyingnan.github.io/christmas-at-your-little-home/',
    linkLabel: '进入圣诞小屋',
    video: '/christmas-gameplay.mp4',
    poster: '/christmas-gameplay.jpg',
  },
  {
    slug: 'kpop-graph',
    catalog: 'FYN-004',
    title: 'K-pop 图谱',
    category: 'NTU课程项目',
    year: '2026',
    role: '独立作业',
    frequency: '107.3',
    accent: '#1A1918',
    motif: 'fan',
    cover: kpop,
    summary: '用neo4j搭建的K-pop 知识图谱数据库',
    description:
      '用neo4j搭建的K-pop 知识图谱，一款防止ai产生幻觉的图数据库，ntu课程作业，可点击下载课程作业报告～',
    link: '/kpop-report.pdf',
    linkLabel: '下载课程作业报告',
    download: 'K-CONNECT_Neo4j_FENGYINGNAN_G2603174H.pdf',
  },
  {
    slug: 'xiaohongshu',
    catalog: 'FYN-005',
    title: '小红书',
    category: '实习经历',
    year: '2026',
    role: '产品运营实习生',
    frequency: '88.9',
    accent: '#C41920',
    motif: 'static',
    cover: xiaohongshu,
    summary: '小红书 · 直播产品运营与达人策略。',
    description:
      '参与直播购物用户研究、商品页面优化、AB 测试方案及达人分层。',
  },
  {
    slug: 'commerce',
    catalog: 'FYN-006',
    title: '工作台',
    category: '个人实验',
    year: '2026',
    role: '我',
    frequency: '101.1',
    accent: '#1A1918',
    motif: 'archive',
    cover: commerce,
    summary: '一个内容工作流生产台',
    description: '内容生产工作台，仍在持续试验中......',
    link: '/workbench/',
    linkLabel: '打开内容工作台',
  },
]

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug)
}

export function getNeighbors(slug: string) {
  const index = projects.findIndex((project) => project.slug === slug)
  if (index < 0) return null

  const total = projects.length
  return {
    prev: projects[(index - 1 + total) % total],
    next: projects[(index + 1) % total],
  }
}
