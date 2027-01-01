import { createComponentImplementation } from '@a2ui/react';
import { Catalog } from '@a2ui/web_core';
import { V10_VALIDATION_FUNCTION_IMPLEMENTATIONS } from '@a2ui/web_core/v1_0';
import { Badge, BadgeCount, BrandIcon, Button, Divider, Icon, IconButton, Link, Spinner, Tag, TextArea, TextField } from '@aristocraft/ui';
import { A2uiAccordion } from './accordions';
import { A2uiAvatar, A2uiAvatarGroup } from './avatars';
import { A2uiBanner } from './banners';
import { A2uiCard } from './cards';
import { renderChildren } from './children';
import { A2uiCheckbox, A2uiCheckboxGroup, A2uiRadioGroup } from './choices';
import { Stack } from './components/Stack';
import { Text } from './components/Text';
import { A2uiAppointmentPicker, A2uiDateField, A2uiDatePicker, A2uiDateRangePicker } from './dates';
import { allowedHref } from './href';
import { icons } from './icons';
import {
  BadgeApi, BadgeCountApi, BrandIconApi, ButtonApi, DividerApi, IconApi, IconButtonApi, LinkApi, SpinnerApi, StackApi,
  TagApi, TextApi,
} from './schemas';
import { TextAreaApi, TextFieldApi } from './field-schemas';
import { A2uiMenu } from './menus';
import { A2uiSegmentedControl } from './segmented';
import { A2uiMultiSelect, A2uiSelect } from './selects';
import { A2uiSwitch } from './switches';
import { A2uiTable } from './tables';
import { A2uiTabs } from './tabs';
import { INSTRUCTIONS } from './usage';
import { useChecks } from './use-checks';

const A2uiButton = createComponentImplementation(ButtonApi, ({ props, accessibilityRef }) => (
  <Button
    ref={accessibilityRef}
    variant={props.variant}
    size={props.size}
    shape={props.shape}
    iconBefore={props.iconBefore && icons[props.iconBefore]}
    iconAfter={props.iconAfter && icons[props.iconAfter]}
    fullWidth={props.fullWidth}
    loading={props.loading}
    disabled={props.disabled || props.isValid === false}
    onClick={() => void props.action?.()}
  >
    {props.label}
  </Button>
));

const A2uiIcon = createComponentImplementation(IconApi, ({ props }) => (
  <Icon icon={icons[props.icon]} size={props.size} label={props.label} />
));

const A2uiBrandIcon = createComponentImplementation(BrandIconApi, ({ props }) => (
  <BrandIcon brand={props.brand} size={props.size} label={props.label} />
));

const A2uiSpinner = createComponentImplementation(SpinnerApi, ({ props, accessibilityRef }) => (
  <Spinner ref={accessibilityRef} size={props.size} label={props.label} />
));

// The link is named by `label` and the × button by `removeLabel`, so there is no single element for accessibilityRef.
const A2uiTag = createComponentImplementation(TagApi, ({ props }) => (
  <Tag
    color={props.color}
    size={props.size}
    iconBefore={props.iconBefore && icons[props.iconBefore]}
    href={allowedHref(props.href)}
    onRemove={props.removeAction && (() => void props.removeAction?.())}
    removeLabel={props.removeLabel}
  >
    {props.label}
  </Tag>
));

const A2uiBadge = createComponentImplementation(BadgeApi, ({ props }) => (
  <Badge
    status={props.status}
    emphasis={props.emphasis}
    size={props.size}
    iconBefore={props.iconBefore && icons[props.iconBefore]}
  >
    {props.label}
  </Badge>
));

const A2uiBadgeCount = createComponentImplementation(BadgeCountApi, ({ props }) => (
  <BadgeCount count={props.count} label={props.label} />
));

// An address outside allowedHref leaves the label as plain text, as in Tag.
const A2uiLink = createComponentImplementation(LinkApi, ({ props, accessibilityRef }) => {
  const href = allowedHref(props.href);
  if (href === undefined) return <span>{props.label}</span>;
  return (
    <Link
      ref={accessibilityRef}
      href={href}
      variant={props.variant}
      external={props.external}
      externalLabel={props.externalLabel}
    >
      {props.label}
    </Link>
  );
});

// An address outside allowedHref leaves the icon as an image with the same name.
const A2uiIconButton = createComponentImplementation(IconButtonApi, ({ props, accessibilityRef }) => {
  const glyph = props.icon ? { icon: icons[props.icon] } : { brand: props.brand! };
  const look = { label: props.label, variant: props.variant, size: props.size, shape: props.shape };
  if (props.action) {
    return (
      <IconButton
        {...look}
        {...glyph}
        ref={accessibilityRef}
        pressed={props.pressed}
        loading={props.loading}
        disabled={props.disabled || props.isValid === false}
        onClick={() => void props.action?.()}
      />
    );
  }
  const href = allowedHref(props.href);
  if (href === undefined) {
    return props.icon ? <Icon icon={icons[props.icon]} label={props.label} /> : <BrandIcon brand={props.brand!} label={props.label} />;
  }
  return (
    <IconButton
      {...look}
      {...glyph}
      ref={accessibilityRef}
      href={href}
      external={props.external}
      externalLabel={props.externalLabel}
    />
  );
});

/** The part of TextField and TextArea that is the same: the value goes both ways, and the first failing check is the error. */
function useFieldProps(props: {
  value?: unknown;
  setValue: (value: string) => void;
  error?: string;
  validationErrors?: string[];
}) {
  const { leave, error } = useChecks(props);
  return { value: String(props.value ?? ''), onValueChange: props.setValue, onBlur: leave, error };
}

const A2uiTextField = createComponentImplementation(TextFieldApi, ({ props, buildChild }) => (
  <TextField
    label={props.label}
    hideLabel={props.hideLabel}
    description={props.description}
    placeholder={props.placeholder}
    required={props.required}
    disabled={props.disabled}
    readOnly={props.readOnly}
    maxLength={props.maxLength}
    showCount={props.showCount}
    type={props.type}
    size={props.size}
    shape={props.shape}
    before={renderChildren(props.before, buildChild)}
    after={renderChildren(props.after, buildChild)}
    clearable={props.clearable}
    clearLabel={props.clearLabel}
    {...useFieldProps(props)}
  />
));

const A2uiTextArea = createComponentImplementation(TextAreaApi, ({ props, buildChild }) => (
  <TextArea
    label={props.label}
    hideLabel={props.hideLabel}
    description={props.description}
    placeholder={props.placeholder}
    required={props.required}
    disabled={props.disabled}
    readOnly={props.readOnly}
    maxLength={props.maxLength}
    showCount={props.showCount}
    shape={props.shape}
    minRows={props.minRows}
    top={renderChildren(props.top, buildChild)}
    bottom={renderChildren(props.bottom, buildChild)}
    {...useFieldProps(props)}
  />
));

const A2uiText = createComponentImplementation(TextApi, ({ props }) => (
  <Text text={props.text} variant={props.variant} headingLevel={props.headingLevel} />
));

const A2uiDivider = createComponentImplementation(DividerApi, ({ props }) => (
  <Divider orientation={props.orientation} role={props.role} />
));

const A2uiStack = createComponentImplementation(StackApi, ({ props, buildChild }) => (
  <Stack direction={props.direction} gap={props.gap}>
    {renderChildren(props.children, buildChild)}
  </Stack>
));

/** Identifier only; nothing is served at this URL. Removing or redefining a component or property needs a new version (v2: the sizes of Icon, BrandIcon and Spinner were renamed). */
export const CATALOG_ID = 'https://kouichiishikawa.github.io/aristocraft-design-system/a2ui/v2/catalog.json';

/** The descriptions of the components are in schemas.ts and usage.ts. They do not change what is rendered. */
export const aristocraftCatalog = new Catalog(CATALOG_ID, '1.0', [
  A2uiButton,
  A2uiIcon,
  A2uiBrandIcon,
  A2uiSpinner,
  A2uiTag,
  A2uiBadge,
  A2uiBadgeCount,
  A2uiAvatar,
  A2uiAvatarGroup,
  A2uiLink,
  A2uiIconButton,
  A2uiMenu,
  A2uiTextField,
  A2uiTextArea,
  A2uiCheckbox,
  A2uiCheckboxGroup,
  A2uiRadioGroup,
  A2uiSelect,
  A2uiMultiSelect,
  A2uiDatePicker,
  A2uiDateField,
  A2uiDateRangePicker,
  A2uiAppointmentPicker,
  A2uiSegmentedControl,
  A2uiSwitch,
  A2uiTabs,
  A2uiAccordion,
  A2uiBanner,
  A2uiCard,
  A2uiTable,
  A2uiText,
  A2uiDivider,
  A2uiStack,
], [...V10_VALIDATION_FUNCTION_IMPLEMENTATIONS], {
  title: 'Aristocraft Design System',
  description: 'A catalog for building screens with only the components and tokens of Aristocraft.',
  instructions: INSTRUCTIONS,
});
