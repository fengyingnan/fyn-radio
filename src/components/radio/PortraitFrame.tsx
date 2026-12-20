import placeholder from '../../assets/portrait-placeholder.svg'

/** Pass `src` when the operator's photograph is ready. Until then the frame stays empty. */
export function PortraitFrame({
  src,
  mount = 'studio',
}: {
  src?: string
  mount?: 'studio' | 'paper'
}) {
  const image = src ?? placeholder
  const awaiting = src === undefined
  const frame =
    mount === 'studio'
      ? 'bg-cream text-charcoal'
      : 'border border-charcoal bg-cream text-charcoal shadow-[10px_10px_0_#1A1918]'

  return (
    <figure className={`p-3 ${frame}`}>
      <div className="relative aspect-[3/4] overflow-hidden bg-burgundy">
        <img
          src={image}
          alt={awaiting ? '' : 'FYN, the operator'}
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4 text-cream">
          <div className="flex justify-between font-mono text-[10px] tracking-[0.2em]">
            <span>01A</span>
            <span>FRAME</span>
          </div>
          {awaiting ? (
            <p className="text-[10px] tracking-[0.24em]">PORTRAIT TO BE PLACED</p>
          ) : null}
        </div>
      </div>
      <figcaption className="flex justify-between gap-4 pt-3 font-mono text-[10px] tracking-[0.16em] uppercase">
        <span>Operator</span>
        <span>{awaiting ? 'Awaiting photograph' : 'On file'}</span>
      </figcaption>
    </figure>
  )
}
