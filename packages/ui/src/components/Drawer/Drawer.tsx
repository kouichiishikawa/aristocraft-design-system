'use client';

import { Drawer as BaseDrawer } from '@base-ui/react/drawer';
import type { ReactNode, RefObject } from 'react';
import { OverlayFrame, type OverlayContentProps, type OverlayStateProps } from '../Dialog/OverlayFrame';
import overlay from '../Dialog/Overlay.module.css';
import { useVisibleArea } from '../Dialog/useVisibleArea';
import styles from './Drawer.module.css';

export type DrawerSide = 'bottom' | 'right';

export interface DrawerProps extends OverlayContentProps, OverlayStateProps {
  /** `bottom`: as high as its content, `right`: 400px wide, as high as the screen. Both leave 48px of the page in view. */
  side?: DrawerSide;
  /** Buttons at the bottom, the main one last. One that closes goes into a DialogClose. */
  actions?: ReactNode;
  /** The name of the close button. It is always there: not everyone can swipe (WCAG 2.2, 2.5.7). */
  closeLabel?: string;
  /** The element that has the focus after opening. Left out, it is the drawer itself, so that its name is read. */
  initialFocus?: RefObject<HTMLElement | null>;
}

/** A sheet that comes from the edge of the page, floats 8px off it, and can be swiped away. While it is open, the page behind cannot be used. */
export function Drawer({ title, hideTitle, children, side = 'bottom', actions, trigger, open, defaultOpen, onOpenChange, initialFocus, closeLabel = 'Close' }: DrawerProps) {
  const viewportRef = useVisibleArea();
  return (
    <BaseDrawer.Root open={open} defaultOpen={defaultOpen} onOpenChange={(next) => onOpenChange?.(next)} swipeDirection={side === 'right' ? 'right' : 'down'}>
      {trigger && <BaseDrawer.Trigger render={trigger} />}
      <BaseDrawer.Portal className={overlay.portal}>
        <BaseDrawer.Backdrop className={overlay.backdrop} forceRender />
        <BaseDrawer.Viewport ref={viewportRef} className={`${overlay.viewport} ${styles.viewport}`} data-side={side}>
          <BaseDrawer.Popup className={`${overlay.surface} ${styles.surface}`} data-side={side} initialFocus={initialFocus}>
            {side === 'bottom' && <div className={styles.handle} />}
            <OverlayFrame title={title} hideTitle={hideTitle} actions={actions} closeLabel={closeLabel} content={BaseDrawer.Content}>
              {children}
            </OverlayFrame>
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    </BaseDrawer.Root>
  );
}
