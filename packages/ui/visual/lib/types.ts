// What a run keeps on disk, and the conditions every picture is taken under.
export const THEMES = ['light', 'dark'] as const;
/** Width and height of the window. The height only matters to what is fixed to the window (a dialog, a toast). */
export const WINDOWS = { 390: 844, 768: 1024, 1440: 900 } as const;
export const WIDTHS = [390, 768, 1440] as const;
export type Theme = (typeof THEMES)[number];
export type Width = (typeof WIDTHS)[number];

export interface Story { id: string; title: string; name: string }
export interface Plan { story: Story; theme: Theme; width: Width }
export const keyOf = ({ story, theme, width }: Plan) => `${width}-${theme}/${story.id}`;

/** A sign that something may be broken. A person decides whether it is. */
export interface Finding { kind: 'wide' | 'outside' | 'cut' | 'overlap' | 'empty'; what: string }

export interface Shot {
  key: string;
  hash: string;
  /** Why `play` stopped or the story threw. The picture shows the state it stopped in. */
  error?: string;
  /** What went wrong in `play` before it went well, one line for each try. */
  retried?: string[];
  /** Two pictures in a row were never the same within the time limit. */
  restless?: true;
  findings: Finding[];
}

export interface Run {
  name: string;
  commit: string;
  /** Files under packages/ (without this tool) differed from the commit. */
  changed: boolean;
  only: string | null;
  startedAt: string;
  finishedAt: string | null;
  chromium: string;
  stories: Story[];
  planned: number;
  taken: number;
  /** What could not be taken, with the reason. */
  missed: Record<string, string>;
}

export const planOf = (stories: readonly Story[]): Plan[] =>
  WIDTHS.flatMap((width) => THEMES.flatMap((theme) => stories.map((story) => ({ story, theme, width }))));
