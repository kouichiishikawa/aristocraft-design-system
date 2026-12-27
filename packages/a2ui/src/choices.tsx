import { createComponentImplementation } from '@a2ui/react';
import { Checkbox, CheckboxGroup, Radio, RadioGroup } from '@aristocraft/ui';
import type { FocusEvent } from 'react';
import { CheckboxApi, CheckboxGroupApi, RadioGroupApi } from './choice-schemas';
import { useChecks } from './use-checks';

interface GroupProps {
  error?: string;
  validationErrors?: string[];
}

/** Moving from one option to the next does not leave the group. */
function useGroupChecks(props: GroupProps) {
  const { leave, error } = useChecks(props);
  return {
    error,
    onBlur: (event: FocusEvent<HTMLElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget)) leave();
    },
  };
}

/** Picked one by one: the renderer adds setters such as `setLabel` to every option, and they would end up on the element. */
export const optionProps = ({ value, label, description, disabled }: { value: string; label?: string; description?: string; disabled?: boolean }) => ({
  value, label, description, disabled,
});

export const A2uiCheckbox = createComponentImplementation(CheckboxApi, ({ props }) => {
  const { leave, error } = useChecks(props);
  return (
    <Checkbox
      label={props.label}
      description={props.description}
      required={props.required}
      disabled={props.disabled}
      readOnly={props.readOnly}
      size={props.size}
      checked={props.checked === true} // the data may hold nothing yet
      onCheckedChange={props.setChecked}
      onBlur={leave}
      error={error}
    />
  );
});

export const A2uiCheckboxGroup = createComponentImplementation(CheckboxGroupApi, ({ props }) => (
  <CheckboxGroup
    label={props.label}
    hideLabel={props.hideLabel}
    description={props.description}
    required={props.required}
    requiredLabel={props.requiredLabel}
    disabled={props.disabled}
    readOnly={props.readOnly}
    size={props.size}
    orientation={props.orientation}
    value={Array.isArray(props.value) ? props.value : []}
    onValueChange={props.setValue}
    {...useGroupChecks(props)}
  >
    {props.options.map((option) => <Checkbox key={option.value} {...optionProps(option)} />)}
  </CheckboxGroup>
));

export const A2uiRadioGroup = createComponentImplementation(RadioGroupApi, ({ props }) => (
  <RadioGroup
    label={props.label}
    hideLabel={props.hideLabel}
    description={props.description}
    required={props.required}
    disabled={props.disabled}
    readOnly={props.readOnly}
    size={props.size}
    orientation={props.orientation}
    value={props.value || null}
    onValueChange={props.setValue}
    {...useGroupChecks(props)}
  >
    {props.options.map((option) => <Radio key={option.value} {...optionProps(option)} />)}
  </RadioGroup>
));
