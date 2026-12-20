import { readFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import path from 'node:path'
import neo4j, { type Driver, type Integer, type Record as Neo4jRecord } from 'neo4j-driver'
import type { Plugin } from 'vite'

type GraphLink = {
  host: string
  url: string
  label: string
}

type GraphAnswer = {
  ok: boolean
  connected: boolean
  reply: string
  artistName?: string
  links?: GraphLink[]
}

const URI = process.env.NEO4J_URI ?? 'bolt://127.0.0.1:7687'
const USER = process.env.NEO4J_USER ?? 'neo4j'
const DATABASE = process.env.NEO4J_DATABASE ?? 'neo4j'

let driver: Driver | null = null
let driverPassword = ''

function readLocalPassword(): string {
  const fromEnv = process.env.NEO4J_PASSWORD?.trim()
  if (fromEnv) return fromEnv

  try {
    const text = readFileSync(path.resolve(process.cwd(), '.env.local'), 'utf8')
    for (const line of text.split('\n')) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const cut = trimmed.indexOf('=')
      if (cut < 1) continue
      const key = trimmed.slice(0, cut).trim()
      if (key !== 'NEO4J_PASSWORD') continue
      return trimmed
        .slice(cut + 1)
        .trim()
        .replace(/^['"]|['"]$/g, '')
    }
  } catch {
    return ''
  }

  return ''
}

function getDriver(): Driver | null {
  const password = readLocalPassword()
  if (!password) return null
  if (driver && driverPassword === password) return driver

  if (driver) {
    void driver.close()
  }

  driver = neo4j.driver(URI, neo4j.auth.basic(USER, password), {
    disableLosslessIntegers: true,
  })
  driverPassword = password
  return driver
}

function asText(value: unknown): string {
  if (value == null) return ''
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number') return String(value)
  if (neo4j.isInt(value)) return String((value as Integer).toNumber())
  return ''
}

function asList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.map(asText).filter(Boolean)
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

function buildReply(record: Neo4jRecord, question: string): GraphAnswer {
  const name = asText(record.get('name'))
  const artistType = asText(record.get('artistType'))
  const generation = asText(record.get('generation'))
  const agency = asText(record.get('agency'))
  const debutDate = asText(record.get('debutDate'))
  const debutSong = asText(record.get('debutSong'))
  const memberCount = asText(record.get('memberCount'))
  const fandom = asText(record.get('fandom'))
  const lore = asText(record.get('lore'))
  const members = asList(record.get('members'))
  const qa = Array.isArray(record.get('qa')) ? record.get('qa') : []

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
  for (const item of qa) {
    if (!item || typeof item !== 'object') continue
    const pair = item as { question?: unknown; answer?: unknown }
    const qaQuestion = asText(pair.question)
    const qaAnswer = asText(pair.answer)
    if (!qaQuestion || !qaAnswer) continue
    if (lowered.includes(qaQuestion.toLowerCase()) || qaQuestion.toLowerCase().includes(lowered)) {
      sentences.push(`图谱里有条现成的：${qaAnswer}`)
      break
    }
  }

  const rawLinks = Array.isArray(record.get('links')) ? record.get('links') : []
  const links: GraphLink[] = []
  const seen = new Set<string>()
  for (const item of rawLinks) {
    if (!item || typeof item !== 'object') continue
    const link = item as { host?: unknown; url?: unknown }
    const url = asText(link.url)
    const host = asText(link.host) || url
    if (!url || seen.has(url)) continue
    seen.add(url)
    links.push({ host, url, label: linkLabel(host) })
  }
  links.sort((a, b) => linkRank(a.host) - linkRank(b.host) || a.label.localeCompare(b.label))

  if (links.length > 0) {
    sentences.push('链接在下面。想听歌、想看官方，自己点，我只负责把路指出来。')
  }

  return {
    ok: true,
    connected: true,
    reply: sentences.join(''),
    artistName: name,
    links: links.slice(0, 8),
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

async function answerRecommendation(
  session: ReturnType<Driver['session']>,
  question: string,
  artistId: string,
): Promise<GraphAnswer> {
  if (artistId) {
    const profile = await session.executeRead((tx) =>
      tx.run(
        `
        MATCH (a:Artist {artistId: $id})
        OPTIONAL MATCH (a)-[:HAS_TAG]->(t:Tag)
        RETURN a.name AS name, a.artistType AS artistType,
               [tag IN collect(DISTINCT t.name) WHERE tag IS NOT NULL] AS tags
        `,
        { id: artistId },
      ),
    )
    const name = asText(profile.records[0]?.get('name'))
    const artistType = asText(profile.records[0]?.get('artistType')) || 'group'
    const tags = asList(profile.records[0]?.get('tags'))

    if (tags.length === 0) {
      return {
        ok: true,
        connected: true,
        reply: `${name} 在图谱里没有风格标签。相似风格我推不了，硬推就是瞎编。换一个图谱里有标签的团，比如 IVE。`,
      }
    }

    const similar = await session.executeRead((tx) =>
      tx.run(
        `
        MATCH (cand:Artist)-[:HAS_TAG]->(t:Tag)
        WHERE cand.artistId <> $id
          AND cand.artistType = $artistType
          AND t.name IN $tags
        WITH cand, collect(DISTINCT t.name) AS shared
        OPTIONAL MATCH (cand)-[:HAS_TAG]->(allTags:Tag)
        WITH cand, shared, count(DISTINCT allTags) AS candTagCount
        RETURN cand.name AS name, shared,
               toFloat(size(shared)) / ($tagCount + candTagCount - size(shared)) AS score
        ORDER BY size(shared) DESC, score DESC, toLower(cand.name)
        `,
        { id: artistId, artistType, tags, tagCount: tags.length },
      ),
    )

    const picks = similar.records
      .map((item) => ({
        name: asText(item.get('name')),
        shared: asList(item.get('shared')),
      }))
      .filter((item) => item.name)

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

  const tagged = await session.executeRead((tx) =>
    tx.run(
      `
      MATCH (a:Artist)-[:HAS_TAG]->(:Tag {name: $tag})
      WHERE a.artistType = 'group'
      RETURN a.name AS name
      ORDER BY toLower(a.name)
      `,
      { tag },
    ),
  )
  const names = tagged.records.map((item) => asText(item.get('name'))).filter(Boolean)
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

async function answerAgency(
  session: ReturnType<Driver['session']>,
  question: string,
): Promise<GraphAnswer | null> {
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
    const found = await session.executeRead((tx) =>
      tx.run(
        `
        MATCH (g:Agency)
        WHERE size(g.name) >= 3 AND toLower($text) CONTAINS toLower(g.name)
        RETURN g.name AS name
        ORDER BY size(g.name) DESC
        LIMIT 1
        `,
        { text: question },
      ),
    )
    agency = asText(found.records[0]?.get('name'))
  }

  if (!agency) return null

  const roster = await session.executeRead((tx) =>
    tx.run(
      `
      MATCH (a:Artist)-[:SIGNED_TO]->(g:Agency)
      WHERE g.name = $agency
         OR ($agency = 'SM Entertainment' AND g.name STARTS WITH 'SM Entertainment /')
      RETURN a.name AS name, a.artistType AS artistType, g.name AS agency
      ORDER BY a.artistType, toLower(a.name)
      `,
      { agency },
    ),
  )

  const groups: string[] = []
  const solos: string[] = []
  const units: string[] = []
  const subLabels: string[] = []

  for (const item of roster.records) {
    const name = asText(item.get('name'))
    const artistType = asText(item.get('artistType'))
    const signed = asText(item.get('agency'))
    if (!name) continue
    if (signed !== agency) subLabels.push(`${name}（${signed}）`)
    if (artistType === 'solo') solos.push(name)
    else if (artistType === 'unit') units.push(name)
    else groups.push(name)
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

async function answerUserPreference(
  session: ReturnType<Driver['session']>,
  userName: string,
): Promise<GraphAnswer> {
  const result = await session.executeRead((tx) =>
    tx.run(
      `
      MATCH (u:User)
      WHERE toLower(u.userName) = toLower($userName)
      OPTIONAL MATCH (u)-[:PREFERS_ARTIST]->(a:Artist)
      OPTIONAL MATCH (u)-[:PREFERS_TAG]->(t:Tag)
      OPTIONAL MATCH (a)-[:HAS_LINK]->(l:Link)
      RETURN u.userName AS userName,
             [name IN collect(DISTINCT a.name) WHERE name IS NOT NULL] AS artists,
             [tag IN collect(DISTINCT t.name) WHERE tag IS NOT NULL] AS tags,
             [item IN collect(DISTINCT {host: l.host, url: l.url}) WHERE item.url IS NOT NULL] AS links
      `,
      { userName },
    ),
  )

  const row = result.records[0]
  const found = asText(row?.get('userName'))
  const artists = asList(row?.get('artists'))
  const tags = asList(row?.get('tags'))
  if (!found) {
    return {
      ok: true,
      connected: true,
      reply: `图谱里没有叫 ${userName} 的用户。`,
    }
  }
  if (artists.length === 0 && tags.length === 0) {
    return {
      ok: true,
      connected: true,
      reply: `图谱里有用户 ${found}，但没有写下喜欢哪个艺人或风格。`,
    }
  }

  const parts = [`图谱里的用户 ${found}`]
  if (artists.length > 0) parts.push(`喜欢 ${artists.join('、')}`)
  if (tags.length > 0) parts.push(`风格偏好是 ${tags.join('、')}`)

  const rawLinks = Array.isArray(row?.get('links')) ? row.get('links') : []
  const links: GraphLink[] = []
  const seen = new Set<string>()
  for (const item of rawLinks) {
    if (!item || typeof item !== 'object') continue
    const link = item as { host?: unknown; url?: unknown }
    const url = asText(link.url)
    const host = asText(link.host) || url
    if (!url || seen.has(url)) continue
    seen.add(url)
    links.push({ host, url, label: linkLabel(host) })
  }
  links.sort((a, b) => linkRank(a.host) - linkRank(b.host) || a.label.localeCompare(b.label))

  return {
    ok: true,
    connected: true,
    reply: `${parts.join('，')}。这是用户节点上的偏好，不是我猜的。`,
    artistName: artists[0],
    links: links.slice(0, 8),
  }
}

async function askGraph(question: string): Promise<GraphAnswer> {
  const password = readLocalPassword()
  if (!password) {
    return {
      ok: false,
      connected: false,
      reply: '图谱还没接通。Neo4j 已在本机运行，但服务端还没有这台数据库的登录密码。',
    }
  }

  const active = getDriver()
  if (!active) {
    return {
      ok: false,
      connected: false,
      reply: '图谱还没接通。服务端读不到 Neo4j 登录信息。',
    }
  }

  const session = active.session({
    database: DATABASE,
    defaultAccessMode: neo4j.session.READ,
  })

  try {
    const result = await session.executeRead((tx) =>
      tx.run(
        `
        MATCH (a:Artist)
        WHERE size(coalesce(a.name, '')) >= 2
          AND (
            toLower($text) = toLower(a.name)
            OR toLower($text) = toLower(a.artistId)
            OR toLower($text) CONTAINS toLower(a.name)
            OR toLower($text) CONTAINS toLower(a.artistId)
          )
        WITH a
        ORDER BY size(a.name) DESC
        LIMIT 1
        OPTIONAL MATCH (a)-[:SIGNED_TO]->(agency:Agency)
        OPTIONAL MATCH (a)-[:HAS_FANDOM]->(fandom:Fandom)
        OPTIONAL MATCH (a)-[:IN_GENERATION]->(generation:Generation)
        OPTIONAL MATCH (member:Artist)-[:IN_GROUP]->(a)
        OPTIONAL MATCH (a)-[:HAS_LINK]->(link:Link)
        OPTIONAL MATCH (a)-[:HAS_QA]->(qa:QAPair)
        RETURN
          a.name AS name,
          a.artistId AS artistId,
          a.artistType AS artistType,
          coalesce(generation.name, a.generation) AS generation,
          coalesce(agency.name, a.agencyName) AS agency,
          a.debutDate AS debutDate,
          a.debutSong AS debutSong,
          a.memberCount AS memberCount,
          coalesce(fandom.name, a.fandomName) AS fandom,
          a.lore AS lore,
          [name IN collect(DISTINCT member.name) WHERE name IS NOT NULL] AS members,
          [item IN collect(DISTINCT {host: link.host, url: link.url}) WHERE item.url IS NOT NULL] AS links,
          [item IN collect(DISTINCT {question: qa.question, answer: qa.answer}) WHERE item.question IS NOT NULL] AS qa
        `,
        { text: question },
      ),
    )

    const record = result.records[0]
    if (/fyn\s*喜欢哪个/i.test(question)) {
      return await answerUserPreference(session, 'fyn')
    }

    if (wantsRecommendation(question)) {
      return await answerRecommendation(
        session,
        question,
        record && asText(record.get('name')) ? asText(record.get('artistId')) : '',
      )
    }

    if (record && asText(record.get('name'))) {
      return buildReply(record, question)
    }

    const agencyAnswer = await answerAgency(session, question)
    if (agencyAnswer) return agencyAnswer

    const generation = detectGeneration(question)
    if (generation) {
      const groups = await session.executeRead((tx) =>
        tx.run(
          `
          MATCH (a:Artist)-[:IN_GENERATION]->(g:Generation {name: $generation})
          WHERE a.artistType = 'group'
          RETURN a.name AS name
          ORDER BY toLower(a.name)
          `,
          { generation },
        ),
      )
      const names = groups.records.map((item) => asText(item.get('name'))).filter(Boolean)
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
  } catch (error) {
    const message = error instanceof Error ? error.message : ''
    const authFailed = /unauthorized|authentication|credentials/i.test(message)
    return {
      ok: false,
      connected: false,
      reply: authFailed
        ? '图谱登录失败。Neo4j 在运行，但当前密码没有通过。'
        : '图谱暂时查不到。请确认本机 Neo4j 仍在 7687 端口运行。',
    }
  } finally {
    await session.close()
  }
}

async function graphStatus(): Promise<GraphAnswer> {
  const password = readLocalPassword()
  if (!password) {
    return {
      ok: false,
      connected: false,
      reply: 'Neo4j 登录密码还没交给服务端。',
    }
  }

  const active = getDriver()
  if (!active) {
    return { ok: false, connected: false, reply: 'Neo4j 驱动没有建立。' }
  }

  const session = active.session({
    database: DATABASE,
    defaultAccessMode: neo4j.session.READ,
  })

  try {
    const result = await session.executeRead((tx) =>
      tx.run('MATCH (a:Artist {artistId: $id}) RETURN a.name AS name', { id: 'aespa' }),
    )
    const name = asText(result.records[0]?.get('name'))
    if (!name) {
      return { ok: false, connected: true, reply: '已连上 Neo4j，但没有读到 aespa。' }
    }
    return { ok: true, connected: true, reply: `已接通 Neo4j，图谱里有 ${name}。` }
  } catch {
    return { ok: false, connected: false, reply: 'Neo4j 没有接通。' }
  } finally {
    await session.close()
  }
}

function send(res: ServerResponse, status: number, body: GraphAnswer) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    let size = 0
    req.on('data', (chunk: Buffer) => {
      size += chunk.length
      if (size > 4000) {
        reject(new Error('too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

async function handle(req: IncomingMessage, res: ServerResponse) {
  const url = req.url ?? ''

  if (req.method === 'GET' && url.startsWith('/status')) {
    send(res, 200, await graphStatus())
    return
  }

  if (req.method !== 'POST' || !url.startsWith('/ask')) {
    send(res, 405, { ok: false, connected: false, reply: '这个入口只接受提问。' })
    return
  }

  try {
    const raw = await readBody(req)
    const parsed = JSON.parse(raw) as { message?: unknown }
    const message = typeof parsed.message === 'string' ? parsed.message.trim() : ''
    if (!message) {
      send(res, 400, { ok: false, connected: true, reply: '先写个名字。空气我介绍不了。' })
      return
    }
    if (message.length > 180) {
      send(res, 400, { ok: false, connected: true, reply: '这句太长了。图谱认名字，不认小作文。' })
      return
    }
    send(res, 200, await askGraph(message))
  } catch {
    send(res, 400, { ok: false, connected: false, reply: '这句没有读懂，请再发一次。' })
  }
}

export function kpopGraphProxy(): Plugin {
  return {
    name: 'kpop-graph-proxy',
    configureServer(server) {
      server.middlewares.use('/api/kpop', (req, res) => {
        void handle(req, res)
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/kpop', (req, res) => {
        void handle(req, res)
      })
    },
  }
}
