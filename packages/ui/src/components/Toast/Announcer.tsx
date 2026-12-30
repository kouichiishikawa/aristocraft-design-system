import { useEffect, useState } from 'react';
import type { ToastState } from './ToastBox';
import styles from './Toast.module.css';

/** Long enough for every screen reader to pick the text up. Then it goes, so that nobody finds it a second time below the toast. */
const READ_FOR = 7000;

/** Reads the toasts: an error at once, the others when the screen reader has finished its sentence. Only the text, not the buttons. */
export function Announcer({ toasts }: { toasts: ToastState[] }) {
  const isError = (toast: ToastState) => toast.type === 'error';
  // A new state of the same toast (loading → done) is a new element, so it is read again.
  const lines = (list: ToastState[]) => list.map((toast) => <Line key={`${toast.id} ${toast.updateKey}`} toast={toast} />);
  return (
    <>
      <div className={styles.visuallyHidden} aria-live="polite" aria-relevant="additions">{lines(toasts.filter((toast) => !isError(toast)))}</div>
      <div className={styles.visuallyHidden} aria-live="assertive" aria-relevant="additions">{lines(toasts.filter(isError))}</div>
    </>
  );
}

function Line({ toast: { title, description } }: { toast: ToastState }) {
  const [isRead, setRead] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setRead(true), READ_FOR);
    return () => clearTimeout(timer);
  }, []);
  return isRead ? null : <div>{title} {description}</div>;
}
