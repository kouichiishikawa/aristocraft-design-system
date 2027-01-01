import { createComponentImplementation } from '@a2ui/react';
import { AppointmentPicker, DateField, DatePicker, DateRangePicker, DateTimePicker, type AppointmentTime, type Weekday } from '@aristocraft/ui';
import { AppointmentInputApi, DateRangeInputApi, DateTimeInputApi, KnownDateInputApi } from './date-schemas';
import { useChecks } from './use-checks';

const listOf = (data: unknown): string[] => (Array.isArray(data) ? data.map(String) : []); // the data may hold nothing yet

/** DateTimeInput is one component in A2UI: with `enableTime` it is DateTimePicker. */
export const A2uiDatePicker = createComponentImplementation(DateTimeInputApi, ({ props }) => {
  const { leave, error } = useChecks(props);
  const closed = listOf(props.unavailableDates);
  const Picker = props.enableTime ? DateTimePicker : DatePicker;
  return (
    <Picker
      {...(props.enableTime && { step: props.timeStep })}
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

export const A2uiDateField = createComponentImplementation(KnownDateInputApi, ({ props }) => {
  const { leave, error } = useChecks(props);
  return (
    <DateField
      label={props.label}
      hideLabel={props.hideLabel}
      description={props.description}
      required={props.required}
      disabled={props.disabled}
      readOnly={props.readOnly}
      size={props.size}
      min={props.min}
      max={props.max}
      locale={props.locale}
      autoComplete={props.ownBirthday ? 'bday' : 'off'}
      value={String(props.value ?? '')}
      onValueChange={props.setValue}
      onBlur={leave}
      error={error}
    />
  );
});

export const A2uiDateRangePicker = createComponentImplementation(DateRangeInputApi, ({ props }) => {
  const { leave, error } = useChecks(props);
  const closed = listOf(props.unavailableDates);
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

export const A2uiAppointmentPicker = createComponentImplementation(AppointmentInputApi, ({ props }) => {
  const { leave, error } = useChecks(props);
  const days = timesByDay(listOf(props.freeTimes), listOf(props.takenTimes));
  // Until the data holds the free times, nobody knows whether the one that was given is free.
  const isKnown = Array.isArray(props.freeTimes), given = String(props.value ?? '').split('T')[0];
  const form = props.inline ? { inline: true as const } : { readOnly: props.readOnly, size: props.size };
  return (
    <AppointmentPicker
      {...form}
      label={props.label}
      hideLabel={props.hideLabel}
      description={props.description}
      required={props.required}
      disabled={props.disabled}
      min={props.min}
      max={props.max}
      isDateUnavailable={(date) => !days.has(date) && (isKnown || date !== given)}
      times={(date) => (isKnown ? (days.get(date) ?? []) : null)}
      locale={props.locale}
      firstDayOfWeek={props.firstDayOfWeek as Weekday | undefined}
      value={String(props.value ?? '')}
      onValueChange={props.setValue}
      onBlur={leave}
      error={error}
    />
  );
});

/** The times of each day in their order. One that is in both lists is taken. */
function timesByDay(free: string[], taken: string[]) {
  const isTaken = new Set(taken), days = new Map<string, AppointmentTime[]>();
  for (const moment of [...new Set([...free, ...taken])].sort()) {
    const [date, time] = moment.split('T');
    if (!date || !/^\d\d:\d\d$/.test(time ?? '')) continue;
    days.set(date, [...(days.get(date) ?? []), { time: time!, disabled: isTaken.has(moment) }]);
  }
  return days;
}
