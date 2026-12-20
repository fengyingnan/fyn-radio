export const station = {
  name: 'FYN Radio',
  mark: 'FYN',
  frequency: '104.7',
  band: 'FM',
  tagline: 'Personal frequency',
} as const

export const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/records', label: 'Records', end: false },
  { to: '/about', label: 'About', end: false },
] as const
