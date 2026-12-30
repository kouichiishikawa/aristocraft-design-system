'use client';

import { Accordion as BaseAccordion } from '@base-ui/react/accordion';
import { ChevronDown, type LucideIcon } from 'lucide-react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { Divider } from '../Divider/Divider';
import { Icon } from '../Icon/Icon';
import styles from './Accordion.module.css';

export interface AccordionItem {
  value: string;
  /** A question, or the name of what is inside. A long one wraps; it is never cut. */
  title: string;
  /** Shown below while the item is open. Anything but another Accordion. */
  content: ReactNode;
  /** A second line under the title. */
  description?: string;
  /** A few words at the right, such as the value that is set now. */
  detail?: string;
  /** An icon from `lucide-react` before the title. Give it to all items or to none. */
  icon?: LucideIcon;
  /** Shown, but it can be neither opened nor closed. Tab still stops on it, so that a screen reader finds it. */
  disabled?: boolean;
}

export interface AccordionProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'defaultValue' | 'onChange'> {
  /** One is enough. */
  items: readonly AccordionItem[];
  /** The `value` of every open item. */
  value?: readonly string[];
  /** Without `value`: what is open at first. Left out, everything is closed. */
  defaultValue?: readonly string[];
  /** Gets every item that is open now. Also called when a search in the page opens one. */
  onValueChange?: (value: string[]) => void;
  /** `false` = opening one closes the other. All of them can still be closed. */
  multiple?: boolean;
  /** The level of the titles in the page: 3 = `<h3>`. The look stays the same. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

/** More landmarks than this only get in the way of a screen reader (W3C, ARIA Authoring Practices). */
const MAX_REGIONS = 6;

/**
 * A list of titles that open and close what is below them. What everybody has to read does not belong in it.
 * Closed content stays in the page: a search of the browser finds and opens it, and it is printed.
 */
export function Accordion({
  items, value, defaultValue, onValueChange, multiple = true, headingLevel = 3, className, ...rest
}: AccordionProps) {
  const Heading = `h${headingLevel}` as const;
  const isRegion = !multiple || items.length <= MAX_REGIONS;
  return (
    <BaseAccordion.Root
      {...rest}
      value={value as string[] | undefined}
      defaultValue={defaultValue as string[] | undefined}
      onValueChange={onValueChange}
      multiple={multiple}
      className={className ? `${styles.accordion} ${className}` : styles.accordion}
    >
      {items.map((item, i) => (
        <BaseAccordion.Item key={item.value} value={item.value} disabled={item.disabled} className={styles.item}>
          {i > 0 && <Divider className={styles.line} />}
          <BaseAccordion.Header render={<Heading />} className={styles.heading}>
            <BaseAccordion.Trigger className={styles.trigger}>
              {item.icon && <Icon icon={item.icon} size="md" className={styles.glyph} />}
              <span className={styles.main}>
                <span className={styles.words}>
                  <span className={styles.title}>{item.title}</span>
                  {item.description && <span className={styles.description}>{item.description}</span>}
                </span>
                {item.detail && <span className={styles.detail}>{item.detail}</span>}
              </span>
              <span className={styles.chevron}><Icon icon={ChevronDown} size="md" /></span>
            </BaseAccordion.Trigger>
          </BaseAccordion.Header>
          {/* Disabled: a search must not open it, so it is hidden from that too. */}
          <BaseAccordion.Panel
            keepMounted
            hiddenUntilFound={!item.disabled}
            className={styles.panel}
            // Closed content keeps its box, and an empty landmark would be left there.
            render={(props, { open }) => <div {...props} {...(isRegion && open ? {} : { role: undefined, 'aria-labelledby': undefined })} />}
          >
            <div className={styles.content}>{item.content}</div>
          </BaseAccordion.Panel>
        </BaseAccordion.Item>
      ))}
    </BaseAccordion.Root>
  );
}
