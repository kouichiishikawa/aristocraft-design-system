'use client';

import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import { cloneElement, useId, type ReactElement, type ReactNode } from 'react';
import { TooltipBase, type TooltipSide } from './TooltipBase';

export type { TooltipSide } from './TooltipBase';

export interface TooltipProps {
  /** A short text. It does not appear on touch, so never put anything here that the user must read. */
  content: string;
  /** Where it appears. On the opposite side when there is no room. */
  side?: TooltipSide;
  /** One element that takes the focus, such as a Button or a Link. */
  children: ReactElement<{ id?: string; 'aria-describedby'?: string }>;
}

/**
 * A short addition to a Button or a Link, shown on hover and on keyboard focus. Screen readers read it as the
 * description. IconButton shows its own name by itself, so it needs no Tooltip.
 */
export function Tooltip({ content, side, children }: TooltipProps) {
  const id = useId();
  const describedBy = [children.props['aria-describedby'], content && id].filter(Boolean).join(' ') || undefined;
  return (
    <>
      <TooltipBase content={content} side={side}>{cloneElement(children, { 'aria-describedby': describedBy })}</TooltipBase>
      {/* Always there, unlike the box: read on touch too, and ready when the focus arrives. */}
      {content && <span id={id} hidden>{content}</span>}
    </>
  );
}

/** Around buttons that sit together, such as a toolbar: after the first tooltip, the next ones appear at once. */
export function TooltipProvider({ children }: { children?: ReactNode }) {
  return <BaseTooltip.Provider>{children}</BaseTooltip.Provider>;
}
