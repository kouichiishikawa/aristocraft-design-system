'use client';

import { AlertDialog as BaseAlertDialog } from '@base-ui/react/alert-dialog';
import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { useRef, type ComponentPropsWithRef, type ReactNode, type RefObject } from 'react';
import { OverlayFrame, type OverlayContentProps, type OverlayStateProps } from '../Overlay/OverlayFrame';
import overlay from '../Overlay/Overlay.module.css';
import { useVisibleArea } from '../Overlay/useVisibleArea';
import styles from './Dialog.module.css';

export type DialogSize = 'sm' | 'md' | 'lg';

interface CommonProps extends OverlayContentProps, OverlayStateProps {
  /** The element that has the focus after opening, such as the first field of a form. */
  initialFocus?: RefObject<HTMLElement | null>;
}

type KindProps =
  | {
      variant?: 'default';
      /** Width: sm 400px, md 560px, lg 720px. On a phone, the screen less 16px on each side. */
      size?: DialogSize;
      /** Buttons at the bottom, the main one last. One that closes goes into a DialogClose. */
      actions?: ReactNode;
      /** The name of the close button. */
      closeLabel?: string;
    }
  | {
      /**
       * Asks whether to really do something: `role="alertdialog"`, 400px wide. It has no close button and stays open on a
       * press outside, so that the answer is one of the buttons (or Escape). The first button has the focus, so cancel goes first.
       */
      variant: 'confirmation';
      actions: ReactNode;
      size?: never;
      closeLabel?: never;
    };

export type DialogProps = CommonProps & KindProps;

/** A window in the middle of the page. While it is open, the page behind cannot be used. */
export function Dialog({
  title,
  hideTitle,
  children,
  actions,
  variant = 'default',
  size = 'md',
  trigger,
  open,
  defaultOpen,
  onOpenChange,
  initialFocus,
  closeLabel = 'Close',
}: DialogProps) {
  const isConfirmation = variant === 'confirmation';
  const Base = isConfirmation ? BaseAlertDialog : BaseDialog;
  const actionsRef = useRef<HTMLDivElement>(null);
  const viewportRef = useVisibleArea();
  const firstAction = () => actionsRef.current?.querySelector<HTMLElement>('button, a[href]');
  return (
    <Base.Root open={open} defaultOpen={defaultOpen} onOpenChange={(next) => onOpenChange?.(next)}>
      {trigger && <Base.Trigger render={trigger} />}
      <Base.Portal className={overlay.portal}>
        <Base.Backdrop className={overlay.backdrop} forceRender />
        <Base.Viewport ref={viewportRef} className={`${overlay.viewport} ${styles.viewport}`}>
          <Base.Popup
            className={`${overlay.surface} ${styles.surface}`}
            data-size={isConfirmation ? 'sm' : size}
            initialFocus={initialFocus ?? (isConfirmation ? firstAction : undefined)}
          >
            <OverlayFrame
              title={title}
              hideTitle={hideTitle}
              actions={actions}
              actionsRef={actionsRef}
              closeLabel={!isConfirmation && closeLabel}
              content={isConfirmation ? Description : undefined}
            >
              {children}
            </OverlayFrame>
          </Base.Popup>
        </Base.Viewport>
      </Base.Portal>
    </Base.Root>
  );
}

/** A `<div>`: the content may be more than one paragraph. */
const Description = (props: ComponentPropsWithRef<'div'>) => <BaseAlertDialog.Description render={<div />} {...props} />;
