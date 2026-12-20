export type GraphLink = {
  host: string
  url: string
  label: string
}

export type GraphAnswer = {
  ok: boolean
  connected: boolean
  reply: string
  artistName?: string
  links?: GraphLink[]
}

type GraphArtist = {
  artistId: string
  name: string
  artistType: string
  generation: string
  agency: string
  debutDate: string
  debutSong: string
  memberCount: string
  fandom: string
  lore: string
  members: string[]
  tags: string[]
  links: Array<{ host: string; url: string }>
  qa: Array<{ question: string; answer: string }>
}

type GraphUser = {
  userName: string
  artists: string[]
  tags: string[]
  links: Array<{ host: string; url: string }>
}

export type KpopGraphData = {
  artists: GraphArtist[]
  agencies: string[]
  users: GraphUser[]
}

function asText(value: unknown): string {
  if (value == null) return ''
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number') return String(value)
  return ''
}

function linkLabel(host: string): string {
  const name = host.replace(/^www\./, '')
  if (name.includes('spotify')) return 'Spotify'
  if (name.includes('apple')) return 'Apple Music'
  if (name.includes('amazon')) return 'Amazon Music'
  if (name.includes('youtube')) return 'YouTube'
  if (name.includes('instagram')) return 'Instagram'
  if (name === 'x.com' || name.includes('twitter')) return 'X'
  if (name.includes('tiktok')) return 'TikTok'
  if (name.includes('weverse')) return 'Weverse'
  if (name.includes('smentertainment')) return 'SM Entertainment'
  return name
}

function linkRank(host: string): number {
  const name = host.replace(/^www\./, '')
  if (name.includes('spotify') || name.includes('apple') || name.includes('youtube')) return 2
  if (name.includes('instagram') || name === 'x.com' || name.includes('tiktok') || name.includes('weverse')) {
    return 3
  }
  if (name.includes('smentertainment')) return 1
  return 0
}

function detectGeneration(text: string): string | null {
  const lowered = text.toLowerCase()
  const rules: Array<[RegExp, string]> = [
    [/1st\s*gen/, '1st Gen'],
    [/2nd\s*gen/, '2nd Gen'],
    [/3rd\s*gen/, '3rd Gen'],
    [/4th\s*gen/, '4th Gen'],
    [/5th\s*gen/, '5th Gen'],
    [/第一代|1代|(^|[^这])一代/, '1st Gen'],
    [/第二代|2代|二代/, '2nd Gen'],
    [/第三代|3代|三代/, '3rd Gen'],
    [/第四代|4代|四代/, '4th Gen'],
    [/第五代|5代|五代/, '5th Gen'],
  ]

  for (const [pattern, generation] of rules) {
    if (pattern.test(lowered) || pattern.test(text)) return generation
  }
  return null
}

function typeLabel(artistType: string): string {
  if (artistType === 'group') return '组合'
  if (artistType === 'solo') return '个人歌手'
  if (artistType === 'unit') return '小分队'
  return '艺人'
}

function collectLinks(rawLinks: Array<{ host: string; url: string }>): GraphLink[] {
  const links: GraphLink[] = []
  const seen = new Set<string>()
  for (const item of rawLinks) {
    const url = asText(item.url)
    const host = asText(item.host) || url
    if (!url || seen.has(url)) continue
    seen.add(url)
    links.push({ host, url, label: linkLabel(host) })
  }
  links.sort((a, b) => linkRank(a.host) - linkRank(b.host) || a.label.localeCompare(b.label))
  return links.slice(0, 8)
}

function buildReply(artist: GraphArtist, question: string): GraphAnswer {
  const name = artist.name
  const artistType = artist.artistType
  const generation = artist.generation
  const agency = artist.agency
  const debutDate = artist.debutDate
  const debutSong = artist.debutSong
  const memberCount = artist.memberCount
  const fandom = artist.fandom
  const lore = artist.lore
  const members = artist.members

  const sentences: string[] = []
  if (agency) {
    sentences.push(
      `行，${name}。${agency} 旗下的${typeLabel(artistType)}，资料我按图谱念，不负责吹。`,
    )
  } else {
    sentences.push(
      `行，${name}。图谱只肯承认这是个${typeLabel(artistType)}，公司那栏空着，别指望我替它圆。`,
    )
  }

  const facts: string[] = []
  if (generation) facts.push(`世代挂在 ${generation}`)
  if (debutDate && debutSong) facts.push(`${debutDate} 拿 ${debutSong} 出道`)
  else if (debutDate) facts.push(`${debutDate} 出道`)
  else if (debutSong) facts.push(`出道曲是 ${debutSong}`)
  if (memberCount) facts.push(`${memberCount} 人`)
  if (fandom) facts.push(`粉丝名是 ${fandom}`)
  if (facts.length > 0) sentences.push(`${facts.join('，')}。`)
  if (members.length > 0) {
    const expected = Number(memberCount)
    if (Number.isFinite(expected) && expected > members.length) {
      sentences.push(
        `图谱目前只连上了 ${members.join('、')}，其余成员的边它没给。没写的我也不编。`,
      )
    } else {
      sentences.push(`成员名单是 ${members.join('、')}。图谱写了这些，没写的我也不编。`)
    }
  }
  if (lore) sentences.push(`图谱自己留了句备注：${lore}。`)

  const lowered = question.toLowerCase()
  for (const pair of artist.qa) {
    const qaQuestion = asText(pair.question)
    const qaAnswer = asText(pair.answer)
    if (!qaQuestion || !qaAnswer) continue
    if (lowered.includes(qaQuestion.toLowerCase()) || qaQuestion.toLowerCase().includes(lowered)) {
      sentences.push(`图谱里有条现成的：${qaAnswer}`)
      break
    }
  }

  const links = collectLinks(artist.links)
  if (links.length > 0) {
    sentences.push('链接在下面。想听歌、想看官方，自己点，我只负责把路指出来。')
  }

  return {
    ok: true,
    connected: true,
    reply: sentences.join(''),
    artistName: name,
    links,
  }
}

function wantsRecommendation(text: string): boolean {
  return /推荐|相似|类似|风格|差不多/.test(text)
}

const styleAliases: Array<[string, string]> = [
  ['hip-hop', 'hiphop'],
  ['hiphop', 'hiphop'],
  ['嘻哈', 'hiphop'],
  ['说唱', 'hiphop'],
  ['catchy-pop', 'catchy-pop'],
  ['流行', 'catchy-pop'],
  ['ballad', 'ballad'],
  ['抒情', 'ballad'],
  ['情歌', 'ballad'],
  ['vocal', 'vocal'],
  ['唱功', 'vocal'],
  ['人声', 'vocal'],
  ['dance', 'dance'],
  ['舞蹈', 'dance'],
  ['跳舞', 'dance'],
  ['rock', 'rock'],
  ['摇滚', 'rock'],
  ['r&b', 'rnb'],
  ['rnb', 'rnb'],
  ['dark', 'dark'],
  ['暗黑', 'dark'],
  ['youth', 'youth'],
  ['青春', 'youth'],
  ['innocent', 'innocent'],
  ['清纯', 'innocent'],
  ['storytelling', 'storytelling'],
  ['世界观', 'storytelling'],
  ['experimental', 'experimental'],
  ['实验', 'experimental'],
  ['cinematic', 'cinematic'],
  ['电影感', 'cinematic'],
  ['indie', 'indie'],
  ['独立音乐', 'indie'],
  ['live', 'live'],
  ['现场', 'live'],
]

function detectStyleTag(text: string): string | null {
  const lowered = text.toLowerCase()
  for (const [alias, tag] of styleAliases) {
    if (lowered.includes(alias.toLowerCase()) || text.includes(alias)) return tag
  }
  return null
}

function findArtist(graph: KpopGraphData, question: string): GraphArtist | null {
  const lowered = question.toLowerCase()
  const matches = graph.artists.filter((artist) => {
    if (artist.name.length < 2) return false
    const name = artist.name.toLowerCase()
    const id = artist.artistId.toLowerCase()
    return (
      lowered === name ||
      lowered === id ||
      lowered.includes(name) ||
      (id.length >= 2 && lowered.includes(id))
    )
  })
  matches.sort((a, b) => b.name.length - a.name.length)
  return matches[0] ?? null
}

function answerRecommendation(
  graph: KpopGraphData,
  question: string,
  artist: GraphArtist | null,
): GraphAnswer {
  if (artist) {
    const name = artist.name
    const artistType = artist.artistType || 'group'
    const tags = artist.tags

    if (tags.length === 0) {
      return {
        ok: true,
        connected: true,
        reply: `${name} 在图谱里没有风格标签。相似风格我推不了，硬推就是瞎编。换一个图谱里有标签的团，比如 IVE。`,
      }
    }

    const tagSet = new Set(tags)
    const picks = graph.artists
      .filter(
        (candidate) =>
          candidate.artistId !== artist.artistId &&
          candidate.artistType === artistType &&
          candidate.tags.some((tag) => tagSet.has(tag)),
      )
      .map((candidate) => {
        const shared = candidate.tags.filter((tag) => tagSet.has(tag))
        const union = tags.length + candidate.tags.length - shared.length
        return {
          name: candidate.name,
          shared,
          score: union > 0 ? shared.length / union : 0,
        }
      })
      .filter((item) => item.name)
      .sort(
        (a, b) =>
          b.shared.length - a.shared.length ||
          b.score - a.score ||
          a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
      )

    if (picks.length === 0) {
      return {
        ok: true,
        connected: true,
        reply: `${name} 的风格标签是 ${tags.join('、')}。图谱里没有别的同类型艺人共用这些标签，我不会拿世代去冒充风格。`,
      }
    }

    const shown = picks.slice(0, 8).map((item) => `${item.name}（${item.shared.join('、')}）`)
    const extra = picks.length > shown.length ? `另外还有 ${picks.length - shown.length} 个也沾这些标签。` : ''
    return {
      ok: true,
      connected: true,
      reply: `${name} 在图谱里的风格标签是 ${tags.join('、')}。按共同标签，比较近的是：${shown.join('、')}。${extra}括号里是共用的标签，不是我随口封的风格。`,
    }
  }

  const tag = detectStyleTag(question)
  if (!tag) {
    return {
      ok: true,
      connected: true,
      reply: '先说你喜欢哪个团，或者哪种风格。比如「我喜欢 IVE 这种风格，推荐相似的团」，或者「推荐舞蹈风格的团」。没名字我可不猜。',
    }
  }

  const names = graph.artists
    .filter((item) => item.artistType === 'group' && item.tags.includes(tag))
    .map((item) => item.name)
    .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))

  if (names.length === 0) {
    return {
      ok: true,
      connected: true,
      reply: `图谱里没有团挂着 ${tag} 这个标签。`,
    }
  }

  return {
    ok: true,
    connected: true,
    reply: `图谱里挂着 ${tag} 的团有 ${names.length} 个：${names.join('、')}。这是标签重合，不是乐评。`,
  }
}

function wantsAgencyRoster(text: string): boolean {
  return /有哪些|旗下|艺人|歌手|组合|团|roster|artists/i.test(text)
}

function answerAgency(graph: KpopGraphData, question: string): GraphAnswer | null {
  const lowered = question.toLowerCase()
  const smAsked =
    wantsAgencyRoster(question) &&
    (lowered.includes('sm entertainment') ||
      lowered.includes('smtown') ||
      /(^|[^a-z])sm([^a-z]|$)/.test(lowered) ||
      question.includes('SM娱乐') ||
      question.includes('sm娱乐'))

  let agency = ''
  if (smAsked) {
    agency = 'SM Entertainment'
  } else if (wantsAgencyRoster(question)) {
    const found = [...graph.agencies]
      .filter((name) => name.length >= 3 && lowered.includes(name.toLowerCase()))
      .sort((a, b) => b.length - a.length)
    agency = found[0] ?? ''
  }

  if (!agency) return null

  const roster = graph.artists
    .filter(
      (artist) =>
        artist.agency === agency ||
        (agency === 'SM Entertainment' && artist.agency.startsWith('SM Entertainment /')),
    )
    .sort(
      (a, b) =>
        a.artistType.localeCompare(b.artistType) ||
        a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
    )

  const groups: string[] = []
  const solos: string[] = []
  const units: string[] = []
  const subLabels: string[] = []

  for (const artist of roster) {
    if (artist.agency !== agency) subLabels.push(`${artist.name}（${artist.agency}）`)
    if (artist.artistType === 'solo') solos.push(artist.name)
    else if (artist.artistType === 'unit') units.push(artist.name)
    else groups.push(artist.name)
  }

  const total = groups.length + solos.length + units.length
  if (total === 0) {
    return {
      ok: true,
      connected: true,
      reply: `${agency} 在图谱里一个艺人都没有。这家公司大概还没被写进去。`,
    }
  }

  const parts = [
    `${agency} 在图谱里有 ${total} 个艺人。组合 ${groups.length}，个人 ${solos.length}，小分队 ${units.length}。我按图谱列，不按谁更红。`,
  ]
  if (groups.length > 0) parts.push(`组合：${groups.join('、')}。`)
  if (solos.length > 0) parts.push(`个人：${solos.join('、')}。`)
  if (units.length > 0) parts.push(`小分队：${units.join('、')}。`)
  if (subLabels.length > 0) {
    parts.push(`其中 ${subLabels.join('、')} 挂在子厂牌下。`)
  }
  parts.push('想看某一个，直接丢名字过来。')

  return {
    ok: true,
    connected: true,
    reply: parts.join(''),
  }
}

function answerUserPreference(graph: KpopGraphData, userName: string): GraphAnswer {
  const user = graph.users.find((item) => item.userName.toLowerCase() === userName.toLowerCase())
  if (!user) {
    return {
      ok: true,
      connected: true,
      reply: `图谱里没有叫 ${userName} 的用户。`,
    }
  }

  const artists = user.artists
  const tags = user.tags
  if (artists.length === 0 && tags.length === 0) {
    return {
      ok: true,
      connected: true,
      reply: `图谱里有用户 ${user.userName}，但没有写下喜欢哪个艺人或风格。`,
    }
  }

  const parts = [`图谱里的用户 ${user.userName}`]
  if (artists.length > 0) parts.push(`喜欢 ${artists.join('、')}`)
  if (tags.length > 0) parts.push(`风格偏好是 ${tags.join('、')}`)

  const links = collectLinks(user.links)
  return {
    ok: true,
    connected: true,
    reply: `${parts.join('，')}。这是用户节点上的偏好，不是我猜的。`,
    artistName: artists[0],
    links,
  }
}

export function graphStatusFromData(graph: KpopGraphData): GraphAnswer {
  const aespa = graph.artists.find(
    (artist) => artist.artistId === 'aespa' || artist.name.toLowerCase() === 'aespa',
  )
  if (!aespa) {
    return { ok: false, connected: true, reply: '图谱已载入，但没有读到 aespa。' }
  }
  return { ok: true, connected: true, reply: `图谱已载入，里面有 ${aespa.name}。` }
}

export function askStaticGraph(graph: KpopGraphData, question: string): GraphAnswer {
  const artist = findArtist(graph, question)

  if (/fyn\s*喜欢哪个/i.test(question)) {
    return answerUserPreference(graph, 'fyn')
  }

  if (wantsRecommendation(question)) {
    return answerRecommendation(graph, question, artist)
  }

  if (artist) {
    return buildReply(artist, question)
  }

  const agencyAnswer = answerAgency(graph, question)
  if (agencyAnswer) return agencyAnswer

  const generation = detectGeneration(question)
  if (generation) {
    const names = graph.artists
      .filter((item) => item.artistType === 'group' && item.generation === generation)
      .map((item) => item.name)
      .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))
    if (names.length === 0) {
      return {
        ok: true,
        connected: true,
        reply: `${generation} 在图谱里一个团都没有。这代大概还没被写进去。`,
      }
    }
    return {
      ok: true,
      connected: true,
      reply: `${generation} 在图谱里有 ${names.length} 个团。我按名字排，不按谁更红：${names.join('、')}。想看某一个，直接丢团名过来。`,
    }
  }

  return {
    ok: true,
    connected: true,
    reply: '图谱里没有这个名字。是拼错了，还是在考我？可以问团名、某一代，或者「SM Entertainment 有哪些艺人」。',
  }
}

export function isKpopGraphData(value: unknown): value is KpopGraphData {
  if (!value || typeof value !== 'object') return false
  const data = value as Partial<KpopGraphData>
  return Array.isArray(data.artists) && Array.isArray(data.agencies) && Array.isArray(data.users)
}
