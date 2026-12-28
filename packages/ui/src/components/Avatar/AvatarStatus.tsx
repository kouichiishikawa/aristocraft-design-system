export type AvatarStatusValue = 'online' | 'away' | 'busy' | 'offline';

/** [bar width, bar height] of busy at each diameter, in px. Figma: Avatar Status */
const BAR = { 8: [4, 2], 12: [6, 2], 16: [8, 2], 20: [12, 4] } as const;
const RING = 2;
/** A disc of 100 without the disc of 86 around (15, 25). */
const MOON = 'M49.99 0A50 50 0 1 1 2.7 66.2A43 43 0 0 0 49.99 0Z';

/**
 * Four shapes, not four colors: a disc, a moon, a disc with a bar and a ring. Drawn in SVG with currentColor, so that they
 * stay different in forced-colors mode, where backgrounds drop out.
 */
export function AvatarStatus({ status, px, className, barClassName }: {
  status: AvatarStatusValue;
  px: keyof typeof BAR;
  className?: string;
  barClassName?: string;
}) {
  const [width, height] = BAR[px];
  return (
    <svg className={className} data-status={status} viewBox={status === 'away' ? '0 0 100 100' : `0 0 ${px} ${px}`} fill="currentColor" aria-hidden="true" focusable="false">
      {status === 'away' && <path d={MOON} />}
      {status === 'offline' && <circle cx={px / 2} cy={px / 2} r={(px - RING) / 2} fill="none" stroke="currentColor" strokeWidth={RING} />}
      {(status === 'online' || status === 'busy') && <circle cx={px / 2} cy={px / 2} r={px / 2} />}
      {status === 'busy' && <rect className={barClassName} x={(px - width) / 2} y={(px - height) / 2} width={width} height={height} />}
    </svg>
  );
}
