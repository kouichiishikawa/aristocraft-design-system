'use client';

import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react';
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { Icon } from '../Icon/Icon';
import { IconButton } from '../IconButton/IconButton';
import { collapse } from './collapse';
import styles from './Banner.module.css';

export type BannerStatus = 'info' | 'success' | 'warning' | 'error' | 'neutral';

/** The icon belongs to the status: it is what tells the kinds apart without color, so it cannot be changed or left out. */
const LOOK = {
  info: { icon: Info, name: 'Information' },
  success: { icon: CircleCheck, name: 'Success' },
  warning: { icon: TriangleAlert, name: 'Warning' },
  error: { icon: CircleAlert, name: 'Error' },
  neutral: { icon: Info, name: 'Note' },
} as const;

/** How long the live region stands empty before the text is in it. Text that arrives together with its region may not be read. */
const ANNOUNCE_DELAY = 100;

export interface BannerProps extends Omit<ComponentProps<'div'>, 'title' | 'role'> {
  status?: BannerStatus;
  /** Read before the text and not shown, e.g. `エラー`. Defaults to the English name of the status. */
  statusLabel?: string;
  /** One short line. Leave it out when one sentence says it all. */
  title?: string;
  /** Makes the title a heading: 3 = `<h3>`. Without it the title is text. The look stays the same. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** The text: one or two sentences, which may hold a Link. It is never cut. */
  children: ReactNode;
  /** One or two Buttons of `size="sm"`: the first `default`, the second `tertiary`. */
  actions?: ReactNode;
  /** Shows the close button. Runs once the box has closed; take the Banner out of the page here, and move the focus. */
  onClose?: () => void;
  closeLabel?: string;
  /** Only for one that appears later: screen readers read it by themselves, an `error` at once and the others at the next pause. */
  announce?: boolean;
}

/**
 * A notice inside the content, which stays until it is closed or until what it says is solved.
 * Once closed it draws nothing. Being closed is not remembered: a new one (another `key`) is shown again.
 */
export function Banner({
  status = 'info', statusLabel, title, headingLevel, children, actions, onClose, closeLabel = 'Close', announce = false,
  className, ...rest
}: BannerProps) {
  const box = useRef<HTMLDivElement>(null);
  const [closed, setClosed] = useState(false);
  const [regionReady, setRegionReady] = useState(false);
  useEffect(() => {
    if (!announce) return;
    const timer = setTimeout(() => setRegionReady(true), ANNOUNCE_DELAY);
    return () => clearTimeout(timer);
  }, [announce]);

  if (closed) return null;

  const { icon, name } = LOOK[status];
  const Title = headingLevel ? (`h${headingLevel}` as const) : 'p';
  const close = async () => {
    if (!(await collapse(box.current!.parentElement!))) return;
    setClosed(true);
    onClose?.();
  };
  return (
    <div {...rest} className={className ? `${styles.banner} ${className}` : styles.banner} data-status={status}>
      <div ref={box} className={styles.box}>
        <Icon icon={icon} size="md" className={styles.icon} />
        <div className={styles.main}>
          {/* Only the text is in the live region: buttons in it would be read as text. */}
          <div className={styles.words} role={announce ? (status === 'error' ? 'alert' : 'status') : undefined}>
            <div aria-hidden={announce && !regionReady ? true : undefined}>
              <span className={styles.visuallyHidden}>{`${statusLabel ?? name}: `}</span>
              {title && <Title className={styles.title}>{title}</Title>}
              <div className={styles.text} data-titled={title ? '' : undefined}>{children}</div>
            </div>
          </div>
          {actions && <div className={styles.actions}>{actions}</div>}
        </div>
        {onClose && (
          <div className={styles.close}>
            <IconButton icon={X} label={closeLabel} size="sm" tooltip={false} onClick={() => void close()} />
          </div>
        )}
      </div>
    </div>
  );
}
