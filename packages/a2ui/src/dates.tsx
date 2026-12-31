import { createComponentImplementation } from '@a2ui/react';
import { DatePicker, type Weekday } from '@aristocraft/ui';
import { DateTimeInputApi } from './date-schemas';
import { useChecks } from './use-checks';

export const A2uiDatePicker = createComponentImplementation(DateTimeInputApi, ({ props }) => {
  const { leave, error } = useChecks(props);
  const closed = Array.isArray(props.unavailableDates) ? props.unavailableDates : []; // the data may hold nothing yet
  return (
    <DatePicker
      label={props.label}
      hideLabel={props.hideLabel}
      description={props.description}
      required={props.required}
      disabled={props.disabled}
      readOnly={props.readOnly}
      size={props.size}
      min={props.min}
      max={props.max}
      isDateUnavailable={(date) => closed.includes(date)}
      locale={props.locale}
      firstDayOfWeek={props.firstDayOfWeek as Weekday | undefined}
      value={String(props.value ?? '')}
      onValueChange={props.setValue}
      onBlur={leave}
      error={error}
    />
  );
});
