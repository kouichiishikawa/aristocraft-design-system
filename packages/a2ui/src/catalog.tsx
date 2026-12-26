import { createComponentImplementation } from '@a2ui/react';
import { Catalog } from '@a2ui/web_core';
import { Badge, BadgeCount, BrandIcon, Button, Icon, IconButton, Link, Spinner, Tag } from '@aristocraft/ui';
import { Fragment } from 'react';
import { Stack } from './components/Stack';
import { Text } from './components/Text';
import { allowedHref } from './href';
import { icons } from './icons';
import {
  BadgeApi, BadgeCountApi, BrandIconApi, ButtonApi, IconApi, IconButtonApi, LinkApi, SpinnerApi, StackApi, TagApi,
  TextApi,
} from './schemas';
import { INSTRUCTIONS } from './usage';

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

const A2uiText = createComponentImplementation(TextApi, ({ props }) => (
  <Text text={props.text} variant={props.variant} headingLevel={props.headingLevel} />
));

const A2uiStack = createComponentImplementation(StackApi, ({ props, buildChild }) => (
  <Stack direction={props.direction} gap={props.gap}>
    {props.children?.map((child) => {
      // A list of ids gives strings; a template ({ path, componentId }) gives one id with the data path of each item.
      const { id, basePath } = typeof child === 'string' ? { id: child, basePath: undefined } : child;
      return <Fragment key={`${id}:${basePath ?? ''}`}>{buildChild(id, basePath)}</Fragment>;
    })}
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
  A2uiLink,
  A2uiIconButton,
  A2uiText,
  A2uiStack,
], [], {
  title: 'Aristocraft Design System',
  description: 'A catalog for building screens with only the components and tokens of Aristocraft.',
  instructions: INSTRUCTIONS,
});
