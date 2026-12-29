'use client';

import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { X } from 'lucide-react';
import { useId, type ElementType, type ReactElement, type ReactNode, type Ref } from 'react';
import { IconButton } from '../IconButton/IconButton';
import styles from './Overlay.module.css';
import { useOverflow } from './useOverflow';

export interface OverlayContentProps {
  /** Names the overlay, for everyone. Always needed: with `hideTitle` it is still read by screen readers. */
  title: string;
  /** Does not show the title, for example over a picture that speaks for itself. */
  hideTitle?: boolean;
  /** What is in it: text, fields, a menu, a picture. When it is long, only this part scrolls. */
  children: ReactNode;
}

export interface OverlayStateProps {
  /** The button that opens it. Leave it out when something else does, and use `open`. */
  trigger?: ReactElement;
  /** Whether it is open, when the parent decides. Then `onOpenChange` must change it. */
  open?: boolean;
  defaultOpen?: boolean;
  /** Called for every wish to open or close it. With `open`, it stays as it is until the parent changes `open`. */
  onOpenChange?: (open: boolean) => void;
}

interface OverlayFrameProps extends OverlayContentProps {
  actions?: ReactNode;
  actionsRef?: Ref<HTMLDivElement>;
  /** `false` leaves out the close button. */
  closeLabel: string | false;
  /** The element around the content, for the parts of Base UI that do something with it. */
  content?: ElementType;
}

/** The inside of Dialog and Drawer: title and close button, the content, the buttons. Not exported from the package. */
export function OverlayFrame({ title, hideTitle, children, actions, actionsRef, closeLabel, content: Content = 'div' }: OverlayFrameProps) {
  const titleId = useId();
  const [bodyRef, { above, below, cramped }] = useOverflow();
  const scrolls = above || below;
  return (
    <>
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <BaseDialog.Title id={titleId} className={hideTitle ? styles.visuallyHidden : styles.title}>{title}</BaseDialog.Title>
        </div>
        {/* No tooltip: the button takes the focus when a Dialog opens, so the name would pop up each time, and Escape would first close that. */}
        {closeLabel !== false && <BaseDialog.Close render={<IconButton label={closeLabel} icon={X} tooltip={false} />} />}
        <div className={styles.line} data-shown={above || undefined} />
      </div>
      {/* Where it scrolls, the keyboard must reach it: Safari does not see to that by itself. */}
      <div ref={bodyRef} className={styles.body} data-cramped={cramped || undefined} {...(scrolls && { tabIndex: 0, role: 'group', 'aria-labelledby': titleId })}>
        <Content className={styles.content}>{children}</Content>
      </div>
      <div className={styles.footer}>
        <div className={styles.line} data-shown={below || undefined} />
        {hasContent(actions) && <div ref={actionsRef} className={styles.actions}>{actions}</div>}
      </div>
    </>
  );
}

const hasContent = (node: ReactNode) => node != null && node !== false && node !== '';
