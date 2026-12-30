import { Toast as BaseToast } from '@base-ui/react/toast';
import { CircleAlert, CircleCheck, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '../Button/Button';
import { Icon } from '../Icon/Icon';
import { IconButton } from '../IconButton/IconButton';
import { Spinner } from '../Spinner/Spinner';
import styles from './Toast.module.css';
import type { ToastData, ToastType } from './toast';

export type ToastState = BaseToast.Root.ToastObject<ToastData>;

/** The text says what happened, so the icon is not read. */
const GLYPHS: Record<ToastType, ReactNode> = {
  default: null,
  success: <Icon icon={CircleCheck} size="md" />,
  error: <Icon icon={CircleAlert} size="md" />,
  loading: <Spinner size="md" />,
};

interface ToastBoxProps {
  toast: ToastState;
  closeLabel: string;
  onClose: () => void;
}

/** One toast. Not exported from the package. */
export function ToastBox({ toast, closeLabel, onClose }: ToastBoxProps) {
  const type = toast.type as ToastType;
  // Closing it would also throw away the result: a failure would then stay unknown.
  const isLoading = type === 'loading';
  const action = toast.data?.action;

  return (
    <BaseToast.Root
      toast={toast}
      className={styles.toast}
      swipeDirection={isLoading ? [] : ['down', 'left', 'right']}
      aria-hidden={undefined}
      data-toast=""
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        event.stopPropagation(); // a Dialog that is open behind it stays open
        if (isLoading) event.preventBaseUIHandler();
      }}
    >
      <BaseToast.Content className={styles.content}>
        {GLYPHS[type] && <span className={styles.glyph} aria-hidden="true">{GLYPHS[type]}</span>}
        <div className={styles.words}>
          <BaseToast.Title render={<p />} className={toast.description ? styles.title : styles.message} />
          <BaseToast.Description className={styles.description} />
        </div>
        {!isLoading && (
          <div className={styles.end}>
            {action && <Button size="sm" onClick={() => { onClose(); action.onClick(); }}>{action.label}</Button>}
            {/* No tooltip: it would lie over the toast, and the × is known well enough. */}
            <IconButton label={closeLabel} icon={X} size="sm" tooltip={false} onClick={onClose} />
          </div>
        )}
      </BaseToast.Content>
    </BaseToast.Root>
  );
}
