import { createComponentImplementation } from '@a2ui/react';
import { SegmentedControl } from '@aristocraft/ui';
import { icons } from './icons';
import { SegmentedControlApi } from './segmented-schemas';

export const A2uiSegmentedControl = createComponentImplementation(SegmentedControlApi, ({ props }) => {
  const shared = {
    label: props.label ?? '',
    value: String(props.value ?? ''), // the data may hold nothing yet
    onValueChange: props.setValue,
    size: props.size,
    shape: props.shape,
    fullWidth: props.fullWidth,
    disabled: props.disabled,
  };
  const options = props.options.map(({ value, label, disabled, icon }) => ({ value, label: label ?? '', disabled, icon: icon && icons[icon] }));
  // The schema has made sure that every option has an icon.
  if (props.iconOnly) return <SegmentedControl {...shared} iconOnly options={options.map((option) => ({ ...option, icon: option.icon! }))} />;
  return <SegmentedControl {...shared} options={options} />;
});
