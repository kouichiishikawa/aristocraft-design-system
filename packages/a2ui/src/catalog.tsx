import { createComponentImplementation } from '@a2ui/react';
import { Catalog } from '@a2ui/web_core';
import { BrandIcon, Button, Icon, Spinner } from '@aristocraft/ui';
import { Fragment } from 'react';
import { Stack } from './components/Stack';
import { Text } from './components/Text';
import { icons } from './icons';
import { BrandIconApi, ButtonApi, IconApi, SpinnerApi, StackApi, TextApi } from './schemas';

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

/** Identifier only; nothing is served at this URL. Removing or redefining a component or property needs /v2/. */
export const CATALOG_ID = 'https://kouichiishikawa.github.io/aristocraft-design-system/a2ui/v1/catalog.json';

export const aristocraftCatalog = new Catalog(CATALOG_ID, '1.0', [
  A2uiButton,
  A2uiIcon,
  A2uiBrandIcon,
  A2uiSpinner,
  A2uiText,
  A2uiStack,
]);
