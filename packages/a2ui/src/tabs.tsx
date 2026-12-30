import { createComponentImplementation } from '@a2ui/react';
import { Tabs, type TabItem } from '@aristocraft/ui';
import { icons } from './icons';
import { TabsApi } from './tabs-schemas';

export const A2uiTabs = createComponentImplementation(TabsApi, ({ props, buildChild }) => {
  const items = props.items.map(({ value, label, content, icon, count, countLabel, disabled }): TabItem => ({
    value,
    label: label ?? '', // the data may hold nothing yet
    content: buildChild(content),
    icon: icon && icons[icon],
    disabled,
    ...(count === undefined ? {} : { count, countLabel: (countLabel ?? '').replaceAll('{count}', String(count)) }),
  }));
  return (
    <Tabs
      label={props.label ?? ''}
      items={items}
      value={props.value ? String(props.value) : undefined} // nothing in the data: the first tab
      onValueChange={(next) => props.setValue?.(next)}
      size={props.size}
      fullWidth={props.fullWidth}
    />
  );
});
