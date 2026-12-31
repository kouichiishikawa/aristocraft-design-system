import { createComponentImplementation } from '@a2ui/react';
import { DatePicker, DateRangePicker, type Weekday } from '@aristocraft/ui';
import { DateRangeInputApi, DateTimeInputApi } from './date-schemas';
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

export const A2uiDateRangePicker = createComponentImplementation(DateRangeInputApi, ({ props }) => {
  const { leave, error } = useChecks(props);
  const closed = Array.isArray(props.unavailableDates) ? props.unavailableDates : [];
  const { countLabel } = props;
  return (
    <DateRangePicker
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
      allowUnavailableInside={props.allowUnavailableInside}
      presets={props.presets?.map(({ label, start, end }) => ({ label: String(label ?? ''), value: { start: String(start ?? ''), end: String(end ?? '') } }))}
      countLabel={countLabel ? ({ nights, days }) => countLabel.replaceAll('{nights}', String(nights)).replaceAll('{days}', String(days)) : undefined}
      locale={props.locale}
      firstDayOfWeek={props.firstDayOfWeek as Weekday | undefined}
      value={{ start: String(props.start ?? ''), end: String(props.end ?? '') }}
      onValueChange={({ start, end }) => { props.setStart(start); props.setEnd(end); }}
      onBlur={leave}
      error={error}
    />
  );
});
