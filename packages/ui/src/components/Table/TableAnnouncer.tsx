import { useEffect, useRef, useState } from 'react';
import styles from './TableParts.module.css';

/** As in Toast: long enough to be picked up. Then it goes, so that nobody finds it a second time below the table. */
const READ_FOR = 7000;

/** Reads a new order and a new number of selected rows. `aria-sort` alone is not read when it changes (VoiceOver, TalkBack). */
export function TableAnnouncer({ sorted, selected }: { sorted: string; selected: string }) {
  const [text, setText] = useState('');
  const before = useRef({ sorted, selected });
  useEffect(() => {
    const last = before.current;
    before.current = { sorted, selected };
    const news = [sorted !== last.sorted && sorted, selected !== last.selected && selected].filter(Boolean).join(' ');
    if (!news) return;
    setText(news);
    const timer = setTimeout(() => setText(''), READ_FOR);
    return () => clearTimeout(timer);
  }, [sorted, selected]);
  return <div className={styles.visuallyHidden} aria-live="polite">{text}</div>;
}
