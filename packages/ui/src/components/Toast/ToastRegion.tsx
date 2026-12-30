'use client';

import { Toast as BaseToast } from '@base-ui/react/toast';
import { useState, type FocusEvent, type KeyboardEvent } from 'react';
import { useVisibleArea } from '../Dialog/useVisibleArea';
import { Announcer } from './Announcer';
import styles from './Toast.module.css';
import { toastManager, type ToastData } from './toast';
import { ToastBox } from './ToastBox';

export interface ToastRegionProps {
  /** The name of the place where the toasts appear, for screen readers. */
  label?: string;
  /** The name of the close buttons. */
  closeLabel?: string;
}

/** The place where the toasts appear. Put it once at the outer end of the app; `toast()` then works everywhere. */
export function ToastRegion({ label = 'Notifications', closeLabel = 'Close' }: ToastRegionProps) {
  return (
    <BaseToast.Provider toastManager={toastManager}>
      <BaseToast.Portal>
        <Toasts label={label} closeLabel={closeLabel} />
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}

function Toasts({ label, closeLabel }: Required<ToastRegionProps>) {
  const { toasts, close } = BaseToast.useToastManager<ToastData>();
  const viewportRef = useVisibleArea();
  const isStacked = useStacked(toasts.filter((toast) => toast.transitionStatus !== 'ending').length);

  /** F6 brings the focus to the region (Base UI). It goes on to the newest toast, so that Escape closes that one. */
  function enterNewest({ target, currentTarget }: FocusEvent<HTMLElement>) {
    if (target === currentTarget) currentTarget.querySelector<HTMLElement>('[data-toast]:not([inert], [data-ending-style])')?.focus();
  }
  /** A second F6 would make Base UI forget where the focus came from. */
  function ignoreF6(event: KeyboardEvent) {
    if (event.key !== 'F6') return;
    event.preventDefault();
    event.stopPropagation();
  }
  return (
    <>
      {/* aria-live is off: Base UI reads the buttons along with the text, and hides an error from everyone who has not
          pressed F6, buttons included. The Announcer reads the text only, and the toasts stay in reach. The attribute itself
          must stay: a Dialog hides everything around it except what has aria-live. */}
      <BaseToast.Viewport
        ref={viewportRef}
        className={styles.viewport}
        aria-live="off"
        aria-label={label}
        data-stacked={isStacked || undefined}
        onFocus={enterNewest}
        onKeyDown={ignoreF6}
        onMouseDown={(event) => event.preventDefault()} // a press takes no focus: it would be lost together with the toast
      >
        {toasts.map((toast) => <ToastBox key={toast.id} toast={toast} closeLabel={closeLabel} onClose={() => close(toast.id)} />)}
      </BaseToast.Viewport>
      <Announcer toasts={toasts} />
    </>
  );
}

/** Once two are there together, they are equally wide, and stay so until the last one is gone: no box changes its width while it is read. */
function useStacked(count: number) {
  const [isStacked, setStacked] = useState(false);
  const next = count > 1 || (isStacked && count > 0);
  if (next !== isStacked) setStacked(next);
  return next;
}
