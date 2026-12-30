import type { Meta, StoryObj } from '@storybook/react-vite';
import { A2uiSurface } from '@a2ui/react';
import type { ActionListener, RendererErrorMessage } from '@a2ui/web_core';
import type { CSSProperties } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import contact from './examples/contact.json?raw';
import festival from './example-pictures/festival.svg?no-inline';
import plants from './example-pictures/plants.svg?no-inline';
import print from './example-pictures/print.svg?no-inline';
import workCards from './examples/work-cards.json?raw';
import workDetail from './examples/work-detail.json?raw';
import works from './examples/works.json?raw';
import { createAristocraftProcessor } from './processor';

type Processor = ReturnType<typeof createAristocraftProcessor>;

interface Args {
  /** A JSON array of A2UI messages. The same text is rendered above and shown below. */
  json: string;
  onAction: ActionListener;
  onError: (error: RendererErrorMessage) => void;
}

// Only the frame around the example and the JSON listing are styled here; the section itself is all from the JSON.
const frame: CSSProperties = { display: 'grid', gap: 'var(--ac-dimension-space-1200)', maxWidth: 'var(--ac-layout-container-prose)' };
const listing: CSSProperties = {
  margin: 0,
  padding: 'var(--ac-dimension-space-400)',
  border: 'var(--ac-border-width-default) solid var(--ac-color-border-default)',
  borderRadius: 'var(--ac-dimension-radius-200)',
  background: 'var(--ac-elevation-surface-sunken)',
  fontFamily: 'var(--ac-font-family-mono)',
  fontSize: 'var(--ac-font-label-mono-sm-font-size)',
  lineHeight: 1.6,
  // Wraps instead of scrolling, so the listing needs no keyboard focus of its own.
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
};

const meta = {
  title: 'A2UI/Examples',
  args: { json: '[]', onAction: fn(), onError: fn() },
  argTypes: { json: { control: false } },
  loaders: [
    ({ args }) => {
      const processor = createAristocraftProcessor({ onAction: args.onAction, onError: args.onError });
      processor.processMessages(JSON.parse(args.json));
      return { processor };
    },
  ],
  render: ({ json }, { loaded }) => {
    const surface = (loaded.processor as Processor).getSurface('main');
    return (
      <div style={frame}>
        <div data-testid="surface">{surface && <A2uiSurface surface={surface} />}</div>
        <figure style={{ margin: 0, minWidth: 0 }}>
          <figcaption style={{ marginBlockEnd: 'var(--ac-dimension-space-200)' }}>描画に使ったJSON</figcaption>
          <pre style={listing}>{json}</pre>
        </figure>
      </div>
    );
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

const shownJson = (canvasElement: HTMLElement) => canvasElement.querySelector('pre')?.textContent;

/** Contact section: heading, body, button and social icons. */
export const Contact: Story = {
  args: { json: contact },
  play: async ({ args, canvasElement }) => {
    const surface = within(within(canvasElement).getByTestId('surface'));
    // A2uiSurface shows its content shortly after it mounts, so the first query waits.
    await expect(await surface.findByRole('heading', { level: 2, name: 'ご相談（見本）' })).toBeVisible();
    await expect(surface.getByText(/相談できる内容/)).toBeVisible();
    await expect(surface.getAllByRole('img').map((icon) => icon.getAttribute('aria-label'))).toEqual(['GitHub', 'LinkedIn', 'X']);

    await userEvent.click(surface.getByRole('button', { name: '相談する' }));
    await waitFor(() => expect(args.onAction).toHaveBeenCalledTimes(1));
    await expect(args.onAction).toHaveBeenCalledWith(expect.objectContaining({ name: 'contact' }));

    await expect(shownJson(canvasElement)).toBe(args.json);
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** List section: one set of components, repeated for each item of `/works` in the data model. */
export const Works: Story = {
  args: { json: works },
  play: async ({ args, canvasElement }) => {
    const surface = within(within(canvasElement).getByTestId('surface'));
    const names = (await surface.findAllByRole('heading', { level: 3 })).map((heading) => heading.textContent);
    await expect(names).toEqual(['見本の事例A', '見本の事例B', '見本の事例C']);
    await expect(surface.getAllByRole('button')).toHaveLength(3);

    // The action carries the data of the item whose button was pressed.
    await userEvent.click(surface.getByRole('button', { name: '事例Bを見る' }));
    await waitFor(() => expect(args.onAction).toHaveBeenCalledTimes(1));
    await expect(args.onAction).toHaveBeenCalledWith(expect.objectContaining({ name: 'open_work', context: { id: 'b' } }));

    await expect(shownJson(canvasElement)).toBe(args.json);
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** Detail section: each component used for what its description says (kind, state, move, action, toggle). */
export const WorkDetail: Story = {
  args: { json: workDetail },
  play: async ({ args, canvasElement }) => {
    const surface = within(within(canvasElement).getByTestId('surface'));
    await expect(await surface.findByRole('heading', { level: 2, name: '見本の事例A' })).toBeVisible();
    await expect(surface.getByText('公開中')).toHaveAttribute('data-status', 'success');
    await expect(surface.getByRole('link', { name: '制作の過程を読む' })).toHaveAttribute('href', '/works/a');
    await expect(surface.getByRole('link', { name: 'GitHub （新しいタブで開く）' })).toHaveAttribute('target', '_blank');
    await expect(surface.getByRole('button', { name: 'お気に入り' })).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(surface.getByRole('button', { name: 'この作品について相談する' }));
    await waitFor(() => expect(args.onAction).toHaveBeenCalledTimes(1));
    await expect(args.onAction).toHaveBeenCalledWith(expect.objectContaining({ name: 'contact', context: { id: 'a' } }));

    await expect(shownJson(canvasElement)).toBe(args.json);
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** The same list with pictures: each card is one link, named by its title. The addresses of the pictures come with the data. */
export const WorkCards: Story = {
  args: {
    // Where this Storybook serves the pictures: another place in dev, in the tests and in the published one.
    json: Object.entries({ festival, plants, print }).reduce((json, [name, url]) => json.replace(`/pictures/${name}.svg`, new URL(url, document.baseURI).href), workCards),
  },
  play: async ({ args, canvasElement }) => {
    const surface = within(within(canvasElement).getByTestId('surface'));
    const links = await surface.findAllByRole('link');
    await expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([['見本の事例A', '#work-a'], ['見本の事例B', '#work-b'], ['見本の事例C', '#work-c']]);
    await expect(surface.getAllByRole('heading', { level: 3 })).toHaveLength(3);
    const pictures = [...within(canvasElement).getByTestId('surface').querySelectorAll('img')];
    await expect(pictures).toHaveLength(3);
    await waitFor(() => expect(pictures.every((picture) => picture.complete && picture.naturalWidth > 0)).toBe(true));
    await expect(surface.getByText('アプリ')).toBeVisible();

    await expect(shownJson(canvasElement)).toBe(args.json);
    await expect(args.onError).not.toHaveBeenCalled();
  },
};
