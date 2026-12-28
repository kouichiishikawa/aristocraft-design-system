'use client';

import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import { createContext, use, type ReactElement } from 'react';
import styles from './Tooltip.module.css';

export type TooltipSide = 'top' | 'right' | 'bottom' | 'left';

const InsideTooltip = createContext(false);

/** True for the element a Tooltip is put around: IconButton then leaves out its own, so that only one is shown. */
export const useInsideTooltip = () => use(InsideTooltip);

interface TooltipBaseProps {
  content: string;
  side?: TooltipSide;
  disabled?: boolean;
  /** One element that takes the focus and passes its props and ref on to the DOM. */
  children: ReactElement<{ id?: string }>;
}

/**
 * The box and when it is shown; not exported from the package. The box is hidden from screen readers: what it says is
 * already the name of the element (IconButton) or its description (Tooltip), so it is never read twice.
 */
export function TooltipBase({ content, side = 'top', disabled = false, children }: TooltipBaseProps) {
  return (
    <BaseTooltip.Root disabled={disabled || content === ''}>
      <InsideTooltip value>
        <BaseTooltip.Trigger id={children.props.id} render={children} />
      </InsideTooltip>
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner className={styles.positioner} side={side} sideOffset={8 /* space.200 */}>
          <BaseTooltip.Popup className={styles.popup} aria-hidden="true">{content}</BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
