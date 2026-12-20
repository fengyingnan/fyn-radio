export function CdFace({ accent }: { accent: string }) {
  return (
    <div
      className="relative h-full w-full rounded-full shadow-[0_16px_28px_rgba(26,25,24,0.28)]"
      style={{ backgroundColor: '#141312' }}
    >
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            'repeating-radial-gradient(circle at 50% 50%, rgba(243,232,215,0.22) 0 1px, transparent 1px 3px)',
          WebkitMaskImage:
            'radial-gradient(circle, transparent 0 31%, #000 32% 100%)',
          maskImage: 'radial-gradient(circle, transparent 0 31%, #000 32% 100%)',
        }}
      />
      <div
        className="absolute inset-0 rounded-full opacity-70"
        style={{
          background:
            'conic-gradient(from 210deg, transparent 0 68%, rgba(243,232,215,0.22) 76%, transparent 86%)',
        }}
      />
      <div
        className="absolute top-1/2 left-1/2 h-[31%] w-[31%] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ backgroundColor: accent }}
      />
      <div className="absolute top-1/2 left-1/2 h-[15%] w-[15%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cream shadow-[inset_0_0_0_1px_rgba(26,25,24,0.35)]" />
      <div className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgba(243,232,215,0.3)]" />
    </div>
  )
}
