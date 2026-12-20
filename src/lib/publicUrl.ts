export function publicUrl(path: string) {
  if (/^(https?:|mailto:|tel:)/.test(path)) return path
  const base = import.meta.env.BASE_URL
  return `${base}${path.replace(/^\//, '')}`
}

export function routerBasename() {
  return import.meta.env.BASE_URL.replace(/\/$/, '') || '/'
}
