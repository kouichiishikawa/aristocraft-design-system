import { Toast as BaseToast } from '@base-ui/react/toast';

/** How long a toast without a button stays. It waits while someone points at it, is in it, or looks at another window. */
const SHORT_WHILE = 5000;

export type ToastType = 'default' | 'success' | 'error' | 'loading';

export interface ToastAction {
  /** Says what it does, such as 「元に戻す」. */
  label: string;
  /** The toast closes first, then this runs. */
  onClick: () => void;
}

export interface ToastOptions {
  /** A second line, when one sentence is not enough. */
  description?: string;
  /** One button. The toast then stays until it is pressed or closed. */
  action?: ToastAction;
}

/** What `toast.promise` shows at one stage: a sentence, or a sentence with options. */
export type ToastContent = string | ({ message: string } & ToastOptions);

export interface ToastPromiseMessages<Value> {
  /** It cannot be closed, so it has no button. */
  loading: string | { message: string; description?: string };
  success: ToastContent | ((value: Value) => ToastContent);
  error: ToastContent | ((reason: unknown) => ToastContent);
}

export interface ToastData {
  action?: ToastAction;
}

export const toastManager = BaseToast.createToastManager<ToastData>();

/** Every key is there each time: Base UI lays the new state over the old one, so a missing key would keep what was there. */
const stateOf = (type: ToastType, message: string, { description, action }: ToastOptions = {}) => ({
  type,
  title: message,
  description,
  data: { action },
  timeout: action || type === 'error' || type === 'loading' ? 0 : SHORT_WHILE,
});

const stateFrom = (type: ToastType, content: ToastContent) =>
  typeof content === 'string' ? stateOf(type, content) : stateOf(type, content.message, content);

const show = (type: ToastType) => (message: string, options?: ToastOptions) => toastManager.add(stateOf(type, message, options));

/** From a loading toast to the result, in the same box. */
function showPromise<Value>(promise: Promise<Value>, { loading, success, error }: ToastPromiseMessages<Value>): Promise<Value> {
  const result = toastManager.promise(promise, {
    loading: stateFrom('loading', loading),
    success: (value: Value) => stateFrom('success', typeof success === 'function' ? success(value) : success),
    error: (reason: unknown) => stateFrom('error', typeof error === 'function' ? error(reason) : error),
  });
  // The toast tells about a failure, so ignoring the result is no unhandled rejection. Whoever awaits it still gets the error.
  result.catch(() => {});
  return result;
}

/**
 * Shows the result of what someone just did, at the bottom of the screen. Works anywhere in the browser, also outside
 * React. It needs one `<ToastRegion>` on the page. Returns an id for `toast.close`.
 */
export const toast = Object.assign(show('default'), {
  success: show('success'),
  /** Only for a small failure that can be tried again. It stays until it is closed. */
  error: show('error'),
  promise: showPromise,
  /** Closes one toast, or all of them without an id. */
  close: (id?: string) => toastManager.close(id),
});
