(() => {
  const base = window.WORKBENCH_BASE
  const key = 'fyn-workbench-v1'
  const urls = new Map()
  let memory = { metrics: [], benchmarks: [], posts: [], jobs: { ...base.jobs } }
  try { memory = { ...memory, ...JSON.parse(localStorage.getItem(key) || '{}') } } catch {}
  for (const job of Object.values(memory.jobs)) {
    if (job.status === '生成中') { job.status = '失败'; job.error = '生成已中断，请重新生成。' }
  }
  const save = () => localStorage.setItem(key, JSON.stringify(memory))
  function database() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('fyn-workbench-videos', 1)
      request.onupgradeneeded = () => request.result.createObjectStore('videos')
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }
  async function videoStore(id, blob) {
    const db = await database()
    return new Promise((resolve, reject) => {
      const tx = db.transaction('videos', blob ? 'readwrite' : 'readonly')
      const request = blob ? tx.objectStore('videos').put(blob, id) : tx.objectStore('videos').get(id)
      tx.oncomplete = () => { db.close(); resolve(blob || request.result) }
      tx.onerror = () => { db.close(); reject(tx.error) }
    })
  }
  function draft(t) {
    const { topic, angle, concept, example, advice } = t
    return {
      title: `用${angle}讲懂${topic}`,
      caption: `用${angle}讲懂 ${topic} #AI科普 #人工智能 #通俗解释`,
      scenes: [
        { title: `${topic}是什么？`, speech: `如果把${topic}放进${angle}的故事里，会发生什么？`, visual: angle.slice(0, 12), note: '用故事理解概念' },
        { title: '先看原理', speech: concept, visual: '信息如何处理', note: '概念示意' },
        { title: '举个例子', speech: `举个例子，${example}`, visual: '故事里的例子', note: topic },
        { title: '实际怎么做', speech: advice, visual: '关键建议', note: '应用时注意边界' },
        { title: '今天记住', speech: `今天的 AI 科普就到这里。记住，${advice}`, visual: topic.slice(0, 12), note: '每天轻松学 AI' },
      ],
    }
  }
  function recommendations(rows) {
    const rules = [
      [['p入', '合影', '照片', '图片'], { topic: '图像生成', angle: '给爱豆设计原创出道海报', concept: '图像生成模型结合文字条件逐步生成图像。', example: '描述原创练习生的服装和舞台，模型据此生成海报。', advice: '检查人物细节，避免冒用真实艺人形象。' }],
      [['演唱会', '歌舞', '偶像', '爱豆'], { topic: '语音合成', angle: '练习生录制出道曲旁白', concept: '语音合成把文字转换成语音。', example: '给原创团体的出道预告配上合成中文旁白。', advice: '使用有授权的声音，并标明合成内容。' }],
      [['手机', '科技', '机器人'], { topic: '多模态', angle: '约会时同时看照片和听语音', concept: '多模态模型可以处理文字、图像或音频等不同类型的信息。', example: '提供餐厅照片和文字要求，让模型整理约会候选。', advice: '核对模型实际支持的输入类型。' }],
    ]
    const out = []
    for (const row of rows) for (const [words, topic] of rules) {
      if (words.some(w => row.title.toLowerCase().includes(w)) && !out.some(x => x.topic === topic.topic)) out.push({ ...topic, trend: row.title })
    }
    return out.slice(0, 3)
  }
  function drawLines(ctx, text, x, y, width, lineHeight, maxLines) {
    let line = '', lines = 0
    for (const char of String(text)) {
      if (char === '\n' || ctx.measureText(line + char).width > width) {
        ctx.fillText(line, x, y + lines * lineHeight)
        lines++
        if (lines >= maxLines) return
        line = char === '\n' ? '' : char
      } else line += char
    }
    if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight)
  }
  async function render(id, project) {
    try {
      if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) throw Error('当前浏览器不支持视频生成，请使用 Chrome 或 Edge。')
      const canvas = document.createElement('canvas')
      canvas.width = 720; canvas.height = 1280
      const ctx = canvas.getContext('2d')
      const stream = canvas.captureStream(24)
      const mimeType = ['video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find(t => MediaRecorder.isTypeSupported(t))
      if (!mimeType) throw Error('当前浏览器不支持视频编码。')
      const recorder = new MediaRecorder(stream, { mimeType })
      const chunks = []
      const finished = new Promise((resolve, reject) => {
        recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data) }
        recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType.split(';')[0] }))
        recorder.onerror = () => reject(Error('视频编码失败。'))
      })
      let frame = 0
      const paint = () => {
        const i = Math.min(4, Math.floor(frame / 72)), scene = project.scenes[i]
        const gradient = ctx.createLinearGradient(0, 0, 720, 1280)
        gradient.addColorStop(0, '#30204e'); gradient.addColorStop(1, '#7553c6')
        ctx.fillStyle = gradient; ctx.fillRect(0, 0, 720, 1280)
        ctx.fillStyle = '#e2d3ff'; ctx.font = '26px sans-serif'; ctx.fillText('AI 恋爱研究所  ·  ' + (i + 1) + '/5', 52, 90)
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 54px sans-serif'; drawLines(ctx, scene.title, 52, 245, 616, 70, 3)
        ctx.fillStyle = '#f5a6d4'; ctx.font = 'bold 40px sans-serif'; drawLines(ctx, scene.visual, 52, 530, 616, 55, 3)
        ctx.fillStyle = '#ffffff'; ctx.font = '34px sans-serif'; drawLines(ctx, scene.speech, 52, 810, 616, 49, 7)
        ctx.fillStyle = '#e2d3ff'; ctx.font = '24px sans-serif'; drawLines(ctx, scene.note, 52, 1200, 616, 32, 2)
        frame++
      }
      paint(); recorder.start()
      await new Promise(resolve => {
        const interval = setInterval(() => {
          paint()
          if (frame >= 360) { clearInterval(interval); recorder.stop(); resolve() }
        }, 1000 / 24)
      })
      const blob = await finished
      stream.getTracks().forEach(t => t.stop())
      await videoStore(id, blob)
      memory.jobs[id] = { status: '完成', title: project.title, caption: project.caption, video: 'stored', extension: mimeType.includes('mp4') ? 'mp4' : 'webm' }
    } catch (e) {
      memory.jobs[id] = { status: '失败', title: project.title, error: e.message }
    }
    save()
  }
  window.workbenchApi = async (path, data) => {
    if (path === 'state') {
      const jobs = {}
      for (const [id, job] of Object.entries(memory.jobs)) {
        jobs[id] = { ...job }
        if (job.video === 'stored') {
          if (!urls.has(id)) {
            const blob = await videoStore(id)
            if (blob) urls.set(id, URL.createObjectURL(blob))
          }
          if (urls.has(id)) jobs[id].video = urls.get(id)
          else { jobs[id].status = '失败'; jobs[id].error = '本机视频文件已不存在。'; delete jobs[id].video }
        }
      }
      return { ...base, ...memory, jobs, recommendations: recommendations(base.trends), publish_ready: false }
    }
    if (path === 'draft') return draft(data)
    if (path === 'metric') {
      const record = { date: data.date, video: data.video }
      for (const k of ['followers', 'views', 'likes', 'comments']) {
        record[k] = Number(data[k])
        if (!Number.isFinite(record[k]) || record[k] < 0) throw Error('数据不能为负')
      }
      memory.metrics.push(record); save(); return memory
    }
    if (path === 'benchmark') {
      if (data.blocked || !Array.isArray(data.items)) throw Error('请选择包含 items 的有效搜索 JSON。')
      const seen = new Set()
      memory.benchmarks = data.items.filter(v => v.id && !seen.has(v.id) && seen.add(v.id)).map(v => ({
        id: v.id, desc: (v.desc || '').slice(0, 120), author: v.author?.nickname,
        followers: v.author?.followers, digg: v.stats?.digg || 0,
        link: 'https://www.douyin.com/video/' + encodeURIComponent(v.id),
      })).sort((a, b) => b.digg - a.digg).slice(0, 100)
      save(); return memory
    }
    if (path === 'render') {
      if (!data?.title || data.scenes?.length !== 5 || data.scenes.some(s => !s.title || !s.speech)) throw Error('请填写五个完整场景。')
      const id = crypto.randomUUID()
      memory.jobs[id] = { status: '生成中', title: data.title }; save()
      void render(id, structuredClone(data))
      return { job: id }
    }
    if (path === 'trends') throw Error('公开版无法保证跨站读取热榜，请通过原榜链接查看当天数据。')
    if (path === 'publish') throw Error('请下载视频后前往抖音创作者中心上传。')
    throw Error('操作不可用')
  }
})()
