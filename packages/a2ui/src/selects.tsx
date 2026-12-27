import { createComponentImplementation } from '@a2ui/react';
import { Select, type SelectOption, type SelectOptionGroup } from '@aristocraft/ui';
import { optionProps } from './choices';
import { icons, type IconName } from './icons';
import { MultiSelectApi, SelectApi } from './select-schemas';
import { useChecks } from './use-checks';

type Option = Parameters<typeof optionProps>[0] & { icon?: IconName; group?: string };

/** The message has one flat list, so that every option is written the same way. Here the neighbors go under one heading. */
function toOptions(options: readonly Option[]) {
  const result: (SelectOption | (SelectOptionGroup & { options: SelectOption[] }))[] = [];
  for (const { icon, group, ...rest } of options) {
    const props = optionProps(rest);
    const option: SelectOption = { ...props, label: props.label ?? '', icon: icon && icons[icon] };
    const last = result.at(-1);
    if (!group) result.push(option);
    else if (last && 'options' in last && last.label === group) last.options.push(option);
    else result.push({ label: group, options: [option] });
  }
  return result;
}

export const A2uiSelect = createComponentImplementation(SelectApi, ({ props }) => {
  const { leave, error } = useChecks(props);
  return (
    <Select
      label={props.label}
      hideLabel={props.hideLabel}
      description={props.description}
      placeholder={props.placeholder}
      required={props.required}
      disabled={props.disabled}
      readOnly={props.readOnly}
      size={props.size}
      shape={props.shape}
      options={toOptions(props.options)}
      value={String(props.value ?? '')} // the data may hold nothing yet
      onValueChange={props.setValue}
      onBlur={leave}
      error={error}
    />
  );
});

export const A2uiMultiSelect = createComponentImplementation(MultiSelectApi, ({ props }) => {
  const { leave, error } = useChecks(props);
  return (
    <Select
      multiple
      label={props.label}
      hideLabel={props.hideLabel}
      description={props.description}
      placeholder={props.placeholder}
      separator={props.separator}
      required={props.required}
      disabled={props.disabled}
      readOnly={props.readOnly}
      size={props.size}
      shape={props.shape}
      options={toOptions(props.options)}
      value={Array.isArray(props.value) ? props.value : []}
      onValueChange={props.setValue}
      onBlur={leave}
      error={error}
    />
  );
});
