export type Agent = {
  id: string
  name: string
  role: string
  callSign: string
  frequency: string
  motto: string
  summary: string
  brief: string
  duties: string[]
  signal: string
  recordSlug: string
}

export const agents: Agent[] = [
  {
    id: 'mercury',
    name: 'Mercury',
    role: 'E-Commerce Operator',
    callSign: 'MER-01',
    frequency: '88.3',
    motto: 'The shop stays open.',
    summary:
      'Keeps the commercial desk — catalog, orders, and the tone of a store after the lights drop.',
    brief:
      'Mercury treats a shop like a night broadcast: clear inventory, precise timing, and no frantic banners. This desk is a portrait of the role. A later stage can connect a real model. Nothing here replies.',
    duties: ['Catalog voice', 'Order watch', 'Offer timing'],
    signal: '#6B1F2A',
    recordSlug: 'commerce',
  },
  {
    id: 'miso',
    name: 'Miso',
    role: 'Life Assistant',
    callSign: 'MSO-02',
    frequency: '94.7',
    motto: 'Keep the day humane.',
    summary:
      'Keeps ordinary hours in order — meals, errands, and the soft alarms of a life.',
    brief:
      'Miso is the domestic frequency. Less command, more accompaniment. The channel introduces the role and stops there. Conversation is not wired up.',
    duties: ['Day shape', 'Gentle reminders', 'Household notes'],
    signal: '#F3E8D7',
    recordSlug: 'xiaohongshu',
  },
  {
    id: 'poppy',
    name: 'Poppy',
    role: 'Fandom Companion',
    callSign: 'POP-03',
    frequency: '101.2',
    motto: 'Remember what you love.',
    summary:
      'Sits with the archive of a fandom — names, eras, and the letters you meant to write.',
    brief:
      'Poppy keeps company inside an enthusiasm without turning it into a feed. Open the channel to read the brief. The companion does not speak in this stage.',
    duties: ['Lore notes', 'Ritual calendar', 'Fan-letter drafts'],
    signal: '#8B6048',
    recordSlug: 'kpop-graph',
  },
]
