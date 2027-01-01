import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ProcessableMessage, RendererErrorMessage } from '@a2ui/web_core';
import { CommonSchemas } from '@a2ui/web_core/v1_0';
import Ajv from 'ajv/dist/2020.js';
import { describe, expect, it } from 'vitest';
import { aristocraftCatalog, CATALOG_ID } from './catalog';
import { STACK_GAPS } from './components/Stack';
import { TEXT_VARIANTS } from './components/Text';
import { allowedHref, allowedSrc } from './href';
import { icons } from './icons';
import { createAristocraftProcessor } from './processor';

const require = createRequire(import.meta.url);
const read = (file: string) => readFileSync(file, 'utf8');
const here = path.dirname(fileURLToPath(import.meta.url));

describe('catalog JSON', () => {
  // The official 1.0 schemas ship inside @a2ui/web_core, next to its entry point (src/v1_0/index.js).
  const schemas = path.join(path.dirname(require.resolve('@a2ui/web_core/v1_0')), 'schemas');
  const schema = (name: string) => JSON.parse(read(path.join(schemas, name)));
  const ajv = new Ajv({ strict: false, allErrors: true });
  ajv.addSchema(schema('common_types.json'));
  const validate = ajv.compile(schema('catalog_definition.json'));
  const json = JSON.parse(JSON.stringify(aristocraftCatalog.toJson()));

  it('passes the official catalog_definition.json (1.0)', () => {
    validate(json);
    expect(validate.errors ?? []).toEqual([]);
    expect(json).toMatchObject({ catalogId: CATALOG_ID, protocolVersion: '1.0' });
    const { catalogId: _, ...withoutId } = json;
    expect(validate(withoutId)).toBe(false);
  });

  it('holds exactly the thirty-three components and the functions that check a value', () => {
    expect(Object.keys(json.components).sort()).toEqual([
      'Accordion', 'AppointmentInput', 'Avatar', 'AvatarGroup', 'Badge', 'BadgeCount', 'Banner', 'BrandIcon', 'Button', 'Card', 'Checkbox', 'CheckboxGroup', 'DateRangeInput', 'DateTimeInput', 'Divider', 'Icon', 'IconButton', 'KnownDateInput', 'Link', 'Menu', 'MultiSelect',
      'RadioGroup', 'SegmentedControl', 'Select', 'Spinner', 'Stack', 'Switch', 'Table', 'Tabs', 'Tag', 'Text', 'TextArea', 'TextField',
    ]);
    expect(Object.keys(json.functions).sort()).toEqual(['email', 'length', 'numeric', 'regex', 'required']);
  });
});

describe('descriptions', () => {
  type Property = { $ref?: string; description?: string };
  const json = JSON.parse(JSON.stringify(aristocraftCatalog.toJson())) as {
    instructions: string;
    components: Record<string, { description?: string; properties: Record<string, Property> }>;
  };
  const components = Object.entries(json.components);
  const summaryOf = (description = '') => description.split('\n')[0]!;

  // A2UI's common types come with a general text ("Represents a string"), which says nothing about our property.
  const textOf = (schema: { description?: string }) => schema.description?.replace(/^REF:[^|]*\|?/, '');
  const inherited = new Set(
    [...Object.values(CommonSchemas), CommonSchemas.Checkable.shape['@checks']].map((schema) => textOf(schema)),
  );

  it.each(components)('%s says what it is, when to use it and when not to', (_, { description }) => {
    expect(description).toMatch(/^.+\nWhen to use: .+\nWhen not to use: .+$/);
  });

  it.each(components)('every property of %s has a description of its own', (_, { properties }) => {
    const names = Object.keys(properties).filter((name) => name !== 'component');
    expect(names).not.toEqual([]);
    const missing = names.filter((name) => !properties[name]!.description || inherited.has(properties[name]!.description));
    expect(missing).toEqual([]);
  });

  it('are in English, with Japanese only as sample UI text inside 「」', () => {
    const { catalogId: _, ...texts } = json as Record<string, unknown>;
    const outside = JSON.stringify(texts).replace(/「[^「」]*」/g, '');
    expect(outside.match(/[^"]*[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}ー、。「」『』（）・][^"]*/gu) ?? []).toEqual([]);
  });

  it('keep the reference to the common type', () => {
    const ref = (component: string, property: string) => json.components[component]!.properties[property]!.$ref;
    expect(ref('Button', 'label')).toBe('common_types.json#/$defs/DynamicString');
    expect(ref('Button', 'action')).toBe('common_types.json#/$defs/Action');
    expect(ref('IconButton', 'pressed')).toBe('common_types.json#/$defs/DynamicBoolean');
    expect(ref('BadgeCount', 'count')).toBe('common_types.json#/$defs/DynamicNumber');
    expect(ref('Avatar', 'name')).toBe('common_types.json#/$defs/DynamicString');
    expect(ref('Avatar', 'count')).toBe('common_types.json#/$defs/DynamicNumber');
    expect(ref('TextField', 'value')).toBe('common_types.json#/$defs/DynamicString');
    expect(ref('TextArea', 'bottom')).toBe('common_types.json#/$defs/ChildList');
    expect(ref('Checkbox', 'checked')).toBe('common_types.json#/$defs/DynamicBoolean');
    expect(ref('CheckboxGroup', 'value')).toBe('common_types.json#/$defs/DynamicStringList');
    expect(ref('RadioGroup', 'value')).toBe('common_types.json#/$defs/DynamicString');
    expect(ref('Select', 'value')).toBe('common_types.json#/$defs/DynamicString');
    expect(ref('MultiSelect', 'value')).toBe('common_types.json#/$defs/DynamicStringList');
    expect(ref('DateTimeInput', 'value')).toBe('common_types.json#/$defs/DynamicString');
    expect(ref('DateTimeInput', 'unavailableDates')).toBe('common_types.json#/$defs/DynamicStringList');
    expect(ref('AppointmentInput', 'freeTimes')).toBe('common_types.json#/$defs/DynamicStringList');
    expect(ref('DateRangeInput', 'start')).toBe('common_types.json#/$defs/DynamicString');
    expect(ref('DateRangeInput', 'end')).toBe('common_types.json#/$defs/DynamicString');
    expect(ref('SegmentedControl', 'value')).toBe('common_types.json#/$defs/DynamicString');
    expect(ref('Tabs', 'value')).toBe('common_types.json#/$defs/DynamicString');
    expect(ref('Accordion', 'value')).toBe('common_types.json#/$defs/DynamicStringList');
    expect(ref('Table', 'selected')).toBe('common_types.json#/$defs/DynamicStringList');
    expect(ref('Table', 'selectionActions')).toBe('common_types.json#/$defs/ChildList');
    expect(ref('Banner', 'text')).toBe('common_types.json#/$defs/DynamicString');
    expect(ref('Banner', 'closeAction')).toBe('common_types.json#/$defs/Action');
    expect(ref('Switch', 'checked')).toBe('common_types.json#/$defs/DynamicBoolean');
    expect(ref('Card', 'title')).toBe('common_types.json#/$defs/DynamicString');
    expect(ref('Card', 'footer')).toBe('common_types.json#/$defs/ChildList');
    expect(ref('Stack', 'children')).toBe('common_types.json#/$defs/ChildList');
  });

  it.each(components)('the summary of %s is in the instructions and in docs/a2ui.md', (name, { description }) => {
    expect(json.instructions).toContain(`- ${name}: ${summaryOf(description)}\n`);
    expect(read(path.join(here, '../../../docs/a2ui.md'))).toContain(`| \`${name}\` | ${summaryOf(description)} |`);
  });

  it('say that the button of a form takes no @checks', () => {
    const rule = 'Do not put @checks on the Button or IconButton that submits a form; put them on the input fields.';
    expect(json.instructions).toContain(rule);
    for (const name of ['Button', 'IconButton']) {
      expect(json.components[name]!.properties['@checks']!.description).toContain(rule);
    }
  });
});

describe('examples', () => {
  const folder = path.join(here, 'examples');
  const doc = read(path.join(here, '../../../docs/a2ui.md'));

  it.each(readdirSync(folder))('%s is accepted and listed in docs/a2ui.md', (file) => {
    const errors: string[] = [];
    const processor = createAristocraftProcessor({ onError: (e: RendererErrorMessage) => errors.push(e.error.code) });
    processor.processMessages(JSON.parse(read(path.join(folder, file))));
    expect(errors).toEqual([]);
    expect(doc).toContain(`packages/a2ui/src/examples/${file}`);
  });
});

describe('tokens', () => {
  const tokens = new Set(read(require.resolve('@aristocraft/tokens/css')).match(/--ac-[\w-]+(?=:)/g));
  const css = (name: string) => read(path.join(here, 'components', `${name}.module.css`));
  /** The value of a data attribute → the --ac-* variables its rule uses. */
  const rules = (name: string, attribute: string) =>
    new Map(
      [...css(name).matchAll(new RegExp(`\\[data-${attribute}='([^']+)'\\] \\{([^}]*)\\}`, 'g'))].map(
        ([, value, body]) => [value!, body!.match(/--ac-[\w-]+/g) ?? []],
      ),
    );

  it('every CSS file uses only variables that exist', () => {
    const files = readdirSync(path.join(here, 'components')).filter((file) => file.endsWith('.module.css'));
    expect(files).toHaveLength(2);
    const used = files.flatMap((file) => read(path.join(here, 'components', file)).match(/--ac-[\w-]+/g) ?? []);
    expect(used.filter((name) => !tokens.has(name))).toEqual([]);
  });

  it('Text variants are exactly the Text Styles, each using its own five variables', () => {
    const styles = [...tokens].flatMap((name) => /^--ac-font-(.+)-font-size$/.exec(name)?.[1] ?? []);
    expect([...TEXT_VARIANTS].sort()).toEqual(styles.sort());
    const byVariant = rules('Text', 'variant');
    expect([...byVariant.keys()]).toEqual([...TEXT_VARIANTS]);
    for (const [variant, names] of byVariant) {
      expect(names).toEqual(
        ['font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing'].map((p) => `--ac-font-${variant}-${p}`),
      );
    }
  });

  it('Stack gaps are exactly the non-negative space steps, each using its own variable', () => {
    const steps = [...tokens].flatMap((name) => /^--ac-dimension-space-(\d+)$/.exec(name)?.[1] ?? []);
    expect([...STACK_GAPS].sort()).toEqual(steps.sort());
    const byGap = rules('Stack', 'gap');
    expect([...byGap.keys()]).toEqual([...STACK_GAPS]);
    for (const [gap, names] of byGap) expect(names).toEqual([`--ac-dimension-space-${gap}`]);
  });
});

describe('icon names', () => {
  // Read as a file on purpose: @aristocraft/ui does not export icons.json.
  const manifest = JSON.parse(read(path.join(here, '../../ui/icons.json'))) as {
    lucide: { groups: Record<string, string[]> };
  };

  it('match packages/ui/icons.json, each mapped to the Lucide icon of the same name', async () => {
    expect(Object.keys(icons).sort()).toEqual(Object.values(manifest.lucide.groups).flat().sort());
    const lucide = (await import('lucide-react')) as unknown as Record<string, unknown>;
    for (const [name, icon] of Object.entries(icons)) {
      const exportName = name.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());
      expect(icon, name).toBe(lucide[exportName]);
    }
  });
});

describe('allowedHref', () => {
  it.each(['https://example.com/a', 'HTTP://example.com', 'mailto:a@example.com', '/works/a', '/', '#top', '?page=2'])(
    'keeps %s',
    (href) => expect(allowedHref(href)).toBe(href),
  );

  it.each([
    'javascript:alert(1)', ' javascript:alert(1)', 'java\tscript:alert(1)', 'data:text/html,x', 'tel:1',
    '//example.com', '/\\example.com', 'works/a', '', undefined,
  ])('drops %j', (href) => expect(allowedHref(href)).toBeUndefined());
});

describe('allowedSrc', () => {
  it.each(['https://example.com/a.png', 'HTTP://example.com/a.png', '/people/a.png'])('keeps %s', (src) => expect(allowedSrc(src)).toBe(src));

  it.each(['javascript:alert(1)', 'data:image/svg+xml,x', 'blob:x', 'mailto:a@example.com', '//example.com/a.png', '/\\example.com/a.png', 'a.png', '#a', '', undefined])(
    'drops %j',
    (src) => expect(allowedSrc(src)).toBeUndefined(),
  );
});

describe('processor', () => {
  const errorsFor = (component: Record<string, unknown>, catalogId = CATALOG_ID) => {
    const errors: string[] = [];
    const processor = createAristocraftProcessor({ onError: (e: RendererErrorMessage) => errors.push(e.error.code) });
    processor.processMessages([
      { version: '1.0', createSurface: { surfaceId: 's', catalogId, components: [{ id: 'root', ...component }] } },
    ] as unknown as ProcessableMessage[]);
    expect(processor.getSurface('s') === undefined).toBe(errors.length > 0);
    return errors;
  };

  const action = { event: { name: 'go' } };

  it.each([
    ['a Text', { component: 'Text', text: 'ok', variant: 'heading-md' }],
    ['an IconButton with an action', { component: 'IconButton', label: 'x', icon: 'x', action, pressed: true }],
    ['an IconButton with an href', { component: 'IconButton', label: 'x', brand: 'github', href: '/', external: true }],
    ['a TextField with checks', {
      component: 'TextField', label: 'x', value: { '@path': '/x' },
      '@checks': [{ condition: { '@call': 'required', args: { value: { '@path': '/x' } } }, message: 'x' }],
    }],
    ['a TextArea', { component: 'TextArea', label: 'x', value: { '@path': '/x' }, minRows: 1, bottom: [] }],
    ['a Checkbox', { component: 'Checkbox', label: 'x', checked: { '@path': '/x' }, required: true }],
    ['a CheckboxGroup', { component: 'CheckboxGroup', label: 'x', value: { '@path': '/x' }, options: [{ value: 'a', label: { '@path': '/a' } }] }],
    ['a RadioGroup', { component: 'RadioGroup', label: 'x', value: { '@path': '/x' }, options: [{ value: 'a', label: 'a', disabled: true }] }],
    ['a Select with an icon and an empty value', { component: 'Select', label: 'x', value: { '@path': '/x' }, options: [{ value: '', label: 'a', icon: 'x', group: 'g' }] }],
    ['a Menu', { component: 'Menu', label: 'x', iconOnly: true, align: 'end', items: [{ label: 'a', icon: 'copy', action: { event: { name: 'a' } } }, { label: 'b', group: 'g', href: '/b' }, { label: 'c', danger: true, divider: true, disabled: { '@path': '/x' }, action: { event: { name: 'c' } } }] }],
    ['a DateTimeInput as in the Basic Catalog', { component: 'DateTimeInput', label: 'x', value: { '@path': '/x' }, enableDate: true, enableTime: false, min: '2027-01-04', max: { '@path': '/max' } }],
    ['a DateTimeInput with a time', { component: 'DateTimeInput', label: 'x', value: { '@path': '/x' }, enableDate: true, enableTime: true, min: '2027-01-04T09:00', timeStep: 15 }],
    ['a KnownDateInput', { component: 'KnownDateInput', label: 'x', value: { '@path': '/x' }, min: '1900-01-01', max: { '@path': '/today' }, locale: 'en-GB', ownBirthday: true }],
    ['an AppointmentInput', { component: 'AppointmentInput', label: 'x', value: { '@path': '/x' }, freeTimes: { '@path': '/free' }, takenTimes: ['2027-01-15T10:00'], size: 'lg' }],
    ['an AppointmentInput on the page', { component: 'AppointmentInput', label: 'x', value: { '@path': '/x' }, freeTimes: ['2027-01-15T10:30'], inline: true }],
    ['a DateRangeInput', { component: 'DateRangeInput', label: 'x', start: { '@path': '/a' }, end: { '@path': '/b' } }],
    ['a DateRangeInput with presets and a length', { component: 'DateRangeInput', label: 'x', start: { '@path': '/a' }, end: { '@path': '/b' }, countLabel: '{nights}泊', allowUnavailableInside: true, presets: [{ label: '過去7日', start: '2027-01-09', end: { '@path': '/today' } }] }],
    ['a DateTimeInput with closed days', { component: 'DateTimeInput', label: 'x', value: { '@path': '/x' }, unavailableDates: ['2027-01-10'], locale: 'en-GB', firstDayOfWeek: 1 }],
    ['a MultiSelect', { component: 'MultiSelect', label: 'x', value: { '@path': '/x' }, separator: ', ', options: [{ value: 'a', label: 'a' }] }],
    ['a SegmentedControl of icons', { component: 'SegmentedControl', label: 'x', value: { '@path': '/x' }, iconOnly: true, options: [{ value: 'a', label: 'a', icon: 'sun' }, { value: 'b', label: { '@path': '/b' }, icon: 'moon' }] }],
    ['a Switch', { component: 'Switch', label: 'x', description: { '@path': '/note' }, checked: { '@path': '/x' }, size: 'sm', readOnly: true }],
    ['Tabs with an icon, a count and a value', { component: 'Tabs', label: 'x', value: { '@path': '/x' }, fullWidth: true, items: [{ value: 'a', label: 'a', content: 'one', icon: 'image', count: { '@path': '/n' }, countLabel: '{count}件' }, { value: 'b', label: { '@path': '/b' }, content: 'two', icon: 'users', disabled: { '@path': '/off' } }] }],
    ['an Accordion of one', { component: 'Accordion', items: [{ value: 'a', title: { '@path': '/a' }, content: 'one' }] }],
    ['an Accordion with everything', { component: 'Accordion', value: { '@path': '/open' }, multiple: false, headingLevel: 'h2', items: [{ value: 'a', title: 'a', content: 'one', description: { '@path': '/d' }, detail: { '@path': '/v' }, icon: 'eye', disabled: { '@path': '/off' } }, { value: 'b', title: 'b', content: 'two', icon: 'globe' }] }],
    ['a Table', { component: 'Table', label: 'x', columns: [{ key: 'title', header: '作品名' }, { key: 'views', header: '閲覧数', align: 'end' }], rows: [{ value: 'a', cells: [{ text: 'a' }, { text: '1' }] }] }],
    ['a Table without rows yet', { component: 'Table', label: 'x', columns: [{ key: 'title', header: '作品名' }, { key: 'views', header: '閲覧数', align: 'end' }], rows: [], loading: { '@path': '/loading' }, empty: { title: 'x', description: { '@path': '/d' } }, emptyAction: 'add' }],
    ['a Table with everything', { component: 'Table', label: { '@path': '/l' }, columns: [{ key: 'title', header: { '@path': '/h' }, text: 'truncate', width: 200, sortable: true }, { key: 'state', header: 'b', align: 'end' }], rows: [{ value: 'a', cells: [{ text: { '@path': '/t' } }, { text: { '@path': '/state' }, status: 'success' }], href: '/a', menu: [{ label: 'a', href: '/a' }] }, { value: 'b', cells: [{ text: 'b' }, {}], action: { event: { name: 'open' } } }], total: [{ text: 'x' }, { text: '1' }], sortKey: { '@path': '/k' }, sortDirection: { '@path': '/o' }, sortAction: { event: { name: 'sort' } }, selected: { '@path': '/s' }, selectionActions: ['go'], selectionMenu: [{ label: 'a', href: '/a' }], narrow: 'stack', maxHeight: 400, labels: { select: '{name}を選ぶ' } }],
    ['a Banner', { component: 'Banner', statusLabel: 'お知らせ', text: { '@path': '/text' } }],
    ['a Banner with everything', { component: 'Banner', status: 'error', statusLabel: 'エラー', title: { '@path': '/title' }, headingLevel: 'h2', text: 'x', announce: true, closeLabel: '閉じる', closeAction: { event: { name: 'close' } }, actions: [{ label: { '@path': '/a' }, action: { event: { name: 'a' } } }, { label: 'b', action: { event: { name: 'b' } } }] }],
    ['an Avatar with a status and a count', { component: 'Avatar', name: { '@path': '/name' }, src: '/a.png', status: 'busy', count: { '@path': '/n' }, countLabel: '未読{count}件' }],
    ['an AvatarGroup', { component: 'AvatarGroup', label: 'x', max: 3, people: [{ name: { '@path': '/a' }, src: '/a.png' }, { name: 'b', color: 'teal' }] }],
    ['a Card', { component: 'Card', title: { '@path': '/title' }, href: '/works/a', media: { src: { '@path': '/src' }, alt: '' }, headingLevel: 'h2', ratio: '1/1', children: [], footer: [] }],
    ['a Card on its picture', { component: 'Card', title: 'x', variant: 'cover', media: { src: '/a.png', alt: 'x' }, top: [] }],
    ['an AvatarGroup of nobody', { component: 'AvatarGroup', label: 'x', people: [] }],
  ])('accepts %s', (_, component) => {
    expect(errorsFor(component)).toEqual([]);
  });

  it.each([
    ['a value outside the enum', { component: 'Text', text: 'x', variant: 'huge' }],
    ['a negative space step', { component: 'Stack', children: [], gap: 'negative-100' }],
    ['an icon outside icons.json', { component: 'Icon', icon: 'rocket' }],
    ['a Tag color outside the palette', { component: 'Tag', label: 'x', color: 'brand' }],
    ['a Badge without a label', { component: 'Badge', status: 'error' }],
    ['a Link without an href', { component: 'Link', label: 'x' }],
    ['an IconButton without an icon', { component: 'IconButton', label: 'x', href: '/' }],
    ['an IconButton with an icon and a brand', { component: 'IconButton', label: 'x', href: '/', icon: 'x', brand: 'github' }],
    ['an IconButton that does nothing', { component: 'IconButton', label: 'x', icon: 'x' }],
    ['an IconButton with an action and an href', { component: 'IconButton', label: 'x', icon: 'x', href: '/', action }],
    ['a pressed link', { component: 'IconButton', label: 'x', icon: 'x', href: '/', pressed: false }],
    ['external without an href', { component: 'IconButton', label: 'x', icon: 'x', action, external: true }],
    ['a TextField without a label', { component: 'TextField', value: { '@path': '/x' } }],
    ['a TextField whose value has no path', { component: 'TextField', label: 'x', value: 'typed text would be lost' }],
    ['a TextArea without a value', { component: 'TextArea', label: 'x' }],
    ['a Checkbox whose checked has no path', { component: 'Checkbox', label: 'x', checked: true }],
    ['a CheckboxGroup whose value has no path', { component: 'CheckboxGroup', label: 'x', value: ['a'], options: [{ value: 'a', label: 'a' }] }],
    ['a RadioGroup without options', { component: 'RadioGroup', label: 'x', value: { '@path': '/x' }, options: [] }],
    ['an option without a value', { component: 'RadioGroup', label: 'x', value: { '@path': '/x' }, options: [{ label: 'a' }] }],
    ['a Menu item that does nothing', { component: 'Menu', label: 'x', items: [{ label: 'a' }] }],
    ['a Menu item with an action and a link', { component: 'Menu', label: 'x', items: [{ label: 'a', href: '/a', action: { event: { name: 'a' } } }] }],
    ['a disabled link in a Menu', { component: 'Menu', label: 'x', items: [{ label: 'a', href: '/a', disabled: true }] }],
    ['a Menu that starts with a line', { component: 'Menu', label: 'x', items: [{ label: 'a', href: '/a', divider: true }] }],
    ['a Menu without items', { component: 'Menu', label: 'x', items: [] }],
    ['a Select whose value has no path', { component: 'Select', label: 'x', value: 'a', options: [{ value: 'a', label: 'a' }] }],
    ['a Select with the same value twice', { component: 'Select', label: 'x', value: { '@path': '/x' }, options: [{ value: 'a', label: 'a' }, { value: 'a', label: 'b' }] }],
    ['a Select that takes many', { component: 'Select', label: 'x', value: { '@path': '/x' }, multiple: true, options: [{ value: 'a', label: 'a' }] }],
    ['a DateRangeInput whose end has no path', { component: 'DateRangeInput', label: 'x', start: { '@path': '/a' }, end: '2027-01-15' }],
    ['a DateRangeInput without an end', { component: 'DateRangeInput', label: 'x', start: { '@path': '/a' } }],
    ['a DateRangeInput with a value', { component: 'DateRangeInput', label: 'x', value: { '@path': '/x' } }],
    ['a DateRangeInput whose length has no number', { component: 'DateRangeInput', label: 'x', start: { '@path': '/a' }, end: { '@path': '/b' }, countLabel: '泊' }],
    ['a DateRangeInput without a preset', { component: 'DateRangeInput', label: 'x', start: { '@path': '/a' }, end: { '@path': '/b' }, presets: [] }],
    ['a DateTimeInput with only a time', { component: 'DateTimeInput', label: 'x', value: { '@path': '/x' }, enableDate: false, enableTime: true }],
    ['a DateTimeInput with a step and no time', { component: 'DateTimeInput', label: 'x', value: { '@path': '/x' }, timeStep: 15 }],
    ['a KnownDateInput whose value has no path', { component: 'KnownDateInput', label: 'x', value: '1990-04-12' }],
    ['a KnownDateInput with closed days', { component: 'KnownDateInput', label: 'x', value: { '@path': '/x' }, unavailableDates: ['1990-04-12'] }],
    ['a KnownDateInput with a time', { component: 'KnownDateInput', label: 'x', value: { '@path': '/x' }, enableTime: true }],
    ['an AppointmentInput without times', { component: 'AppointmentInput', label: 'x', value: { '@path': '/x' } }],
    ['an AppointmentInput whose value has no path', { component: 'AppointmentInput', label: 'x', value: '', freeTimes: [] }],
    ['an AppointmentInput on the page with a size', { component: 'AppointmentInput', label: 'x', value: { '@path': '/x' }, freeTimes: [], inline: true, size: 'sm' }],
    ['a DateTimeInput whose value has no path', { component: 'DateTimeInput', label: 'x', value: '2027-01-15' }],
    ['a DateTimeInput without a label', { component: 'DateTimeInput', value: { '@path': '/x' } }],
    ['a MultiSelect with an empty value', { component: 'MultiSelect', label: 'x', value: { '@path': '/x' }, options: [{ value: '', label: 'a' }] }],
    ['a SegmentedControl whose value has no path', { component: 'SegmentedControl', label: 'x', value: 'a', options: [{ value: 'a', label: 'a' }, { value: 'b', label: 'b' }] }],
    ['a SegmentedControl of one', { component: 'SegmentedControl', label: 'x', value: { '@path': '/x' }, options: [{ value: 'a', label: 'a' }] }],
    ['a SegmentedControl of five', { component: 'SegmentedControl', label: 'x', value: { '@path': '/x' }, options: ['a', 'b', 'c', 'd', 'e'].map((value) => ({ value, label: value })) }],
    ['a SegmentedControl with the same value twice', { component: 'SegmentedControl', label: 'x', value: { '@path': '/x' }, options: [{ value: 'a', label: 'a' }, { value: 'a', label: 'b' }] }],
    ['a SegmentedControl of icons with one missing', { component: 'SegmentedControl', label: 'x', value: { '@path': '/x' }, iconOnly: true, options: [{ value: 'a', label: 'a', icon: 'sun' }, { value: 'b', label: 'b' }] }],
    ['a SegmentedControl with an error', { component: 'SegmentedControl', label: 'x', value: { '@path': '/x' }, error: 'x', options: [{ value: 'a', label: 'a' }, { value: 'b', label: 'b' }] }],
    ['a Switch without a label', { component: 'Switch', checked: { '@path': '/x' } }],
    ['a Switch whose checked has no path', { component: 'Switch', label: 'x', checked: true }],
    ['a Switch with an error', { component: 'Switch', label: 'x', checked: { '@path': '/x' }, error: 'x' }],
    ['a Switch with checks', { component: 'Switch', label: 'x', checked: { '@path': '/x' }, '@checks': [{ condition: { '@path': '/x' }, message: 'x' }] }],
    ['Tabs of one', { component: 'Tabs', label: 'x', items: [{ value: 'a', label: 'a', content: 'one' }] }],
    ['a tab without content', { component: 'Tabs', label: 'x', items: [{ value: 'a', label: 'a', content: 'one' }, { value: 'b', label: 'b' }] }],
    ['Tabs with the same value twice', { component: 'Tabs', label: 'x', items: [{ value: 'a', label: 'a', content: 'one' }, { value: 'a', label: 'b', content: 'two' }] }],
    ['Tabs whose value has no path', { component: 'Tabs', label: 'x', value: 'a', items: [{ value: 'a', label: 'a', content: 'one' }, { value: 'b', label: 'b', content: 'two' }] }],
    ['Tabs with an icon missing', { component: 'Tabs', label: 'x', items: [{ value: 'a', label: 'a', content: 'one', icon: 'image' }, { value: 'b', label: 'b', content: 'two' }] }],
    ['a count of a tab that says nothing', { component: 'Tabs', label: 'x', items: [{ value: 'a', label: 'a', content: 'one', count: 3 }, { value: 'b', label: 'b', content: 'two' }] }],
    ['an Accordion of nothing', { component: 'Accordion', items: [] }],
    ['an Accordion item without content', { component: 'Accordion', items: [{ value: 'a', title: 'a' }] }],
    ['an Accordion with the same value twice', { component: 'Accordion', items: [{ value: 'a', title: 'a', content: 'one' }, { value: 'a', title: 'b', content: 'two' }] }],
    ['an Accordion whose value has no path', { component: 'Accordion', value: ['a'], items: [{ value: 'a', title: 'a', content: 'one' }] }],
    ['an Accordion with an icon missing', { component: 'Accordion', items: [{ value: 'a', title: 'a', content: 'one', icon: 'eye' }, { value: 'b', title: 'b', content: 'two' }] }],
    ['an Accordion as the title of the page', { component: 'Accordion', headingLevel: 'h1', items: [{ value: 'a', title: 'a', content: 'one' }] }],
    ['a Table of one column', { component: 'Table', label: 'x', columns: [{ key: 'a', header: 'a' }], rows: [] }],
    ['a Table with the same column twice', { component: 'Table', label: 'x', columns: [{ key: 'a', header: 'a' }, { key: 'a', header: 'b' }], rows: [] }],
    ['a Table with the same row twice', { component: 'Table', label: 'x', columns: [{ key: 'title', header: '作品名' }, { key: 'views', header: '閲覧数', align: 'end' }], rows: [{ value: 'a', cells: [{ text: 'a' }, {}] }, { value: 'a', cells: [{ text: 'b' }, {}] }] }],
    ['a Table row with a cell missing', { component: 'Table', label: 'x', columns: [{ key: 'title', header: '作品名' }, { key: 'views', header: '閲覧数', align: 'end' }], rows: [{ value: 'a', cells: [{ text: 'a' }] }] }],
    ['a Table total with a cell too many', { component: 'Table', label: 'x', columns: [{ key: 'title', header: '作品名' }, { key: 'views', header: '閲覧数', align: 'end' }], rows: [{ value: 'a', cells: [{ text: 'a' }, { text: '1' }] }], total: [{ text: 'a' }, {}, {}] }],
    ['a Table row without a title', { component: 'Table', label: 'x', columns: [{ key: 'title', header: '作品名' }, { key: 'views', header: '閲覧数', align: 'end' }], rows: [{ value: 'a', cells: [{}, { text: 'a' }] }] }],
    ['a Table cell with a status and no text', { component: 'Table', label: 'x', columns: [{ key: 'title', header: '作品名' }, { key: 'views', header: '閲覧数', align: 'end' }], rows: [{ value: 'a', cells: [{ text: 'a' }, { status: 'success' }] }] }],
    ['a Table row with a link and an action', { component: 'Table', label: 'x', columns: [{ key: 'title', header: '作品名' }, { key: 'views', header: '閲覧数', align: 'end' }], rows: [{ value: 'a', cells: [{ text: 'a' }, {}], href: '/a', action: { event: { name: 'a' } } }] }],
    ['a Table whose selected has no path', { component: 'Table', label: 'x', columns: [{ key: 'title', header: '作品名' }, { key: 'views', header: '閲覧数', align: 'end' }], rows: [{ value: 'a', cells: [{ text: 'a' }, { text: '1' }] }], selected: ['a'] }],
    ['a Table with actions for rows that cannot be selected', { component: 'Table', label: 'x', columns: [{ key: 'title', header: '作品名' }, { key: 'views', header: '閲覧数', align: 'end' }], rows: [{ value: 'a', cells: [{ text: 'a' }, { text: '1' }] }], selectionActions: ['go'] }],
    ['a sortable Table column without an action', { component: 'Table', label: 'x', columns: [{ key: 'a', header: 'a', sortable: true }, { key: 'b', header: 'b' }], rows: [], sortKey: { '@path': '/k' }, sortDirection: { '@path': '/o' } }],
    ['a Table that sorts by no column', { component: 'Table', label: 'x', columns: [{ key: 'title', header: '作品名' }, { key: 'views', header: '閲覧数', align: 'end' }], rows: [{ value: 'a', cells: [{ text: 'a' }, { text: '1' }] }], sortKey: { '@path': '/k' }, sortDirection: { '@path': '/o' }, sortAction: { event: { name: 'sort' } } }],
    ['a Table whose sortKey has no path', { component: 'Table', label: 'x', columns: [{ key: 'a', header: 'a', sortable: true }, { key: 'b', header: 'b' }], rows: [], sortKey: 'a', sortDirection: { '@path': '/o' }, sortAction: { event: { name: 'sort' } } }],
    ['a Table with a word it does not know', { component: 'Table', label: 'x', columns: [{ key: 'title', header: '作品名' }, { key: 'views', header: '閲覧数', align: 'end' }], rows: [{ value: 'a', cells: [{ text: 'a' }, { text: '1' }] }], labels: { close: 'x' } }],
    ['a Banner that does not say its kind', { component: 'Banner', text: 'x' }],
    ['a Banner without text', { component: 'Banner', statusLabel: 'x', title: 'x' }],
    ['a Banner with three buttons', { component: 'Banner', statusLabel: 'x', text: 'x', actions: ['a', 'b', 'c'].map((name) => ({ label: name, action: { event: { name } } })) }],
    ['a Banner with a button that does nothing', { component: 'Banner', statusLabel: 'x', text: 'x', actions: [{ label: 'x' }] }],
    ['a Banner whose × has no name', { component: 'Banner', statusLabel: 'x', text: 'x', closeAction: { event: { name: 'close' } } }],
    ['a Banner with the level of no title', { component: 'Banner', statusLabel: 'x', text: 'x', headingLevel: 'h2' }],
    ['a Banner with an icon of its own', { component: 'Banner', statusLabel: 'x', text: 'x', icon: 'mail' }],
    ['an Avatar without a name', { component: 'Avatar', src: '/a.png' }],
    ['an Avatar with a status and an icon', { component: 'Avatar', name: 'x', status: 'online', badgeIcon: 'check' }],
    ['a count that says nothing', { component: 'Avatar', name: 'x', count: 3 }],
    ['an Avatar with an action', { component: 'Avatar', name: 'x', action }],
    ['an AvatarGroup of large avatars', { component: 'AvatarGroup', label: 'x', people: [{ name: 'a' }], size: 'xxl' }],
    ['a person in a group with a status', { component: 'AvatarGroup', label: 'x', people: [{ name: 'a', status: 'online' }] }],
    ['an AvatarGroup that shows nobody', { component: 'AvatarGroup', label: 'x', people: [{ name: 'a' }], max: 0 }],
    ['a Card without a picture', { component: 'Card', title: 'x' }],
    ['a Card whose picture has no text', { component: 'Card', title: 'x', media: { src: '/a.png' } }],
    ['a Card whose picture is a component', { component: 'Card', title: 'x', media: 'picture' }],
    ['a top without the picture under it', { component: 'Card', title: 'x', media: { src: '/a.png', alt: '' }, top: [] }],
    ['a ratio on cover', { component: 'Card', title: 'x', media: { src: '/a.png', alt: '' }, variant: 'cover', ratio: '1/1' }],
    ['a Card as the title of the page', { component: 'Card', title: 'x', media: { src: '/a.png', alt: '' }, headingLevel: 'h1' }],
    ['a property that is not offered', { component: 'Text', text: 'x', className: 'mine' }],
    ['a function call', { component: 'Text', text: { '@call': 'formatString', args: { value: 'x' } } }],
  ])('rejects %s', (_, component) => {
    expect(errorsFor(component)).toEqual(['VALIDATION_FAILED']);
  });

  it('reports a catalogId that is not registered', () => {
    expect(errorsFor({ component: 'Text', text: 'x' }, 'https://example.com/other.json')).toEqual(['CATALOG_NOT_FOUND']);
  });
});
