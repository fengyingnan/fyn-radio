import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'

const contacts = [
  { id: 'wechat', label: '微信', value: 'RitaFYN_2002' },
  { id: 'phone', label: '电话', value: '+86 15068553756' },
  { id: 'email', label: '邮箱', value: 'fengyingnan_rita@163.com' },
] as const

const iconClass = 'h-3.5 w-3.5'

function ContactIcon({ id }: { id: (typeof contacts)[number]['id'] }) {
  if (id === 'wechat') {
    return (
      <svg
        viewBox="0 0 24 24"
        className={iconClass}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9.05 4.15c-3.42 0-6.2 2.28-6.2 5.1 0 1.58.86 3 2.28 3.96L4.4 15.7l2.22-1.12c.74.2 1.54.3 2.43.3 3.42 0 6.2-2.28 6.2-5.1s-2.78-5.63-6.2-5.63Z" />
        <circle cx="7.15" cy="9.15" r="0.62" fill="currentColor" stroke="none" />
        <circle cx="10.95" cy="9.15" r="0.62" fill="currentColor" stroke="none" />
        <path d="M20.7 13.55c0-2.32-2.22-4.2-4.96-4.2-.28 0-.56.02-.83.07.98.9 1.58 2.08 1.58 3.38 0 2.82-2.78 5.1-6.2 5.1-.34 0-.68-.02-1-.07.98 1.42 2.78 2.36 4.84 2.36.62 0 1.22-.08 1.78-.24l1.86.94-.48-1.62c1.86-.8 3.41-2.28 3.41-3.72Z" />
        <circle cx="14.55" cy="13.2" r="0.52" fill="currentColor" stroke="none" />
        <circle cx="17.45" cy="13.2" r="0.52" fill="currentColor" stroke="none" />
      </svg>
    )
  }

  if (id === 'phone') {
    return (
      <svg
        viewBox="0 0 24 24"
        className={iconClass}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M7.55 3.7h2.05c.42 0 .78.28.88.68l.62 2.48c.1.4-.04.82-.36 1.08l-1.28 1.08a11.2 11.2 0 0 0 5.62 5.62l1.08-1.28c.26-.32.68-.46 1.08-.36l2.48.62c.4.1.68.46.68.88v2.05c0 .5-.38.92-.88.98-7.02.86-12.9-5.02-12.04-12.04.06-.5.48-.88.98-.88Z" />
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 24 24"
      className={iconClass}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3.6" y="6.15" width="16.8" height="11.7" rx="0.35" />
      <path d="M4.05 6.7 12 12.55 19.95 6.7" />
    </svg>
  )
}

export function ContactCircles() {
  const { pathname } = useLocation()
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const lightPage =
    pathname === '/records' ||
    pathname === '/about' ||
    pathname.startsWith('/project/')

  useEffect(() => {
    if (!copiedId) return
    const timer = window.setTimeout(() => setCopiedId(null), 1400)
    return () => window.clearTimeout(timer)
  }, [copiedId])

  async function copyContact(id: string, value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedId(id)
    } catch {
      setCopiedId(null)
    }
  }

  return (
    <div className="pointer-events-none fixed top-0 left-0 z-50 p-2">
      <div className="pointer-events-auto flex items-start gap-1.5">
        {contacts.map((contact) => {
          const copied = copiedId === contact.id
          return (
            <div key={contact.id} className="flex w-9 flex-col items-center gap-0.5">
              <button
                type="button"
                aria-label={`复制${contact.label}`}
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border bg-transparent transition-colors ${
                  copied
                    ? 'border-burgundy text-burgundy'
                    : lightPage
                      ? 'border-charcoal text-charcoal hover:border-burgundy hover:text-burgundy'
                      : 'border-cream text-cream hover:border-burgundy hover:text-burgundy'
                }`}
                onClick={() => void copyContact(contact.id, contact.value)}
              >
                <ContactIcon id={contact.id} />
              </button>
              <span className="h-4 text-[10px] tracking-[0.14em] text-burgundy">
                {copied ? '已复制' : ''}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
