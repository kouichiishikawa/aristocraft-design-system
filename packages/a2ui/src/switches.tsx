import { createComponentImplementation } from '@a2ui/react';
import { Switch } from '@aristocraft/ui';
import { SwitchApi } from './switch-schemas';

export const A2uiSwitch = createComponentImplementation(SwitchApi, ({ props }) => (
  <Switch
    label={props.label}
    description={props.description}
    size={props.size}
    disabled={props.disabled}
    readOnly={props.readOnly}
    checked={props.checked === true} // the data may hold nothing yet
    onCheckedChange={props.setChecked}
  />
));
