import { Popover } from '@base-ui/react/popover';
import { Calendar as CalendarIcon } from 'lucide-react';
import { useRef, useState, type ReactNode, type Ref, type RefObject } from 'react';
import { Drawer } from '../Drawer/Drawer';
import { IconButton } from '../IconButton/IconButton';
import type { TextFieldSize } from '../TextField/TextField';
import styles from './DatePicker.module.css';

/** Below this width the calendar comes from the bottom of the screen: 44px for a day do not fit under a field. */
const NARROW = '(width < 480px)';

interface Options {
  /** Whether this is one of the inputs of the field. */
  isInput: (element: Element) => boolean;
  /** False for a field that is disabled or read-only. */
  canOpen: boolean;
  onOpen: () => void;
  /** The user has left the field and its calendar. */
  onLeave: () => void;
}

/** What a field with a calendar shares: whether it is open, in which form, and when the user has left it. Not exported from the package. */
export function usePickerSurface({ isInput, canOpen, onOpen, onLeave }: Options) {
  const button = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const day = useRef<HTMLButtonElement>(null);
  const isPressing = useRef(false);
  const [wantsOpen, setWantsOpen] = useState(false);
  const [isSheet, setSheet] = useState(false);
  const open = wantsOpen && canOpen;

  const isInside = (element: Element | null) => !!element && (isInput(element) || element === button.current || !!popup.current?.contains(element));
  const leave = (to: Element | null) => { if (!open && !isPressing.current && !isInside(to)) onLeave(); };
  /** Safari gives a button no focus when it is pressed, so the field would seem to be left. The others do it on their own,
      and only then is there no ring on the day that gets the focus next. */
  const press = () => { isPressing.current = true; setTimeout(endPress); };
  const endPress = () => {
    if (!isPressing.current) return;
    isPressing.current = false;
    if (!isInside(document.activeElement)) button.current?.focus();
  };

  /** The size of the screen counts when it opens. It does not change its form in the user's hand. */
  const setOpen = (next: boolean) => {
    if (next) {
      endPress(); // a quick press opens before the timer, which would then take the focus away from the day
      onOpen();
      setSheet(window.matchMedia(NARROW).matches);
    }
    setWantsOpen(next);
  };
  return { open, setOpen, isSheet, leave, press, button, popup, day };
}
export type PickerSurface = ReturnType<typeof usePickerSurface>;

interface PopoverProps {
  surface: PickerSurface;
  /** The name of the button. */
  label: string;
  size: TextFieldSize;
  disabled?: boolean;
  /** The name of the calendar. */
  title: string;
  closeLabel: string;
  /** The box of the field. */
  anchor: () => Element | null;
  /** Stays in view below the calendar. */
  footer?: ReactNode;
  children: ReactNode;
}

/** The button at the end of the field, and the calendar below it. */
export function PickerPopover({ surface, label, size, disabled, title, closeLabel, anchor, footer, children }: PopoverProps) {
  const { open, setOpen, isSheet, leave, press, button, popup, day } = surface;
  const trigger = (
    <IconButton
      ref={button as Ref<HTMLElement> as Ref<HTMLButtonElement>}
      icon={CalendarIcon}
      label={label}
      size={size === 'lg' ? 'md' : 'sm'}
      tooltip={false} // the focus comes back here after each choice, and the name would cover the label
      className={styles.button}
      disabled={disabled}
      onMouseDown={press}
      onBlur={(event) => leave(event.relatedTarget)}
    />
  );
  return (
    <Popover.Root
      open={open && !isSheet}
      modal="trap-focus" // Tab goes round in it, as in the sheet, and so reaches the heading from the days
      onOpenChange={setOpen}
      onOpenChangeComplete={(next) => { if (!next) leave(document.activeElement); }}
    >
      <Popover.Trigger render={trigger} />
      <Popover.Portal>
        <Popover.Positioner className={styles.positioner} anchor={anchor} align="start" sideOffset={4 /* space.100 */}>
          <Popover.Popup ref={popup} className={styles.popup} aria-label={title} initialFocus={day} finalFocus={button}>
            {footer ? <div className={styles.frame}><div className={styles.scroll}>{children}</div>{footer}</div> : <div className={styles.scroll}>{children}</div>}
            {/* The way out for a screen reader on a touch screen, where there is no Esc. Without it, Tab does not go round either. */}
            <Popover.Close className={styles.visuallyHidden} tabIndex={-1}>{closeLabel}</Popover.Close>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

interface SheetProps { surface: PickerSurface; title: string; closeLabel: string; actions?: ReactNode; children: ReactNode }

/** The same on a phone. It stands outside the field, whose box would answer to every press in it. */
export const PickerSheet = ({ surface: { open, isSheet, setOpen, day }, title, closeLabel, actions, children }: SheetProps) => (
  <Drawer {...{ title, closeLabel, actions }} open={open && isSheet} onOpenChange={setOpen} initialFocus={day as RefObject<HTMLElement | null>}>{children}</Drawer>
);
