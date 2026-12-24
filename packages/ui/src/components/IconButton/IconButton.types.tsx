import { X } from 'lucide-react';
import { IconButton } from './IconButton';

/** Checked by tsc, never rendered: each of these combinations must be a type error. */
export const typeErrors = () => [
  // @ts-expect-error a name is required
  <IconButton icon={X} />,
  // @ts-expect-error an icon or a brand is required
  <IconButton label="x" />,
  // @ts-expect-error not both
  <IconButton label="x" icon={X} brand="github" />,
  // @ts-expect-error a link cannot be on or off
  <IconButton label="x" icon={X} href="#x" pressed />,
  // @ts-expect-error a link cannot be disabled
  <IconButton label="x" icon={X} href="#x" disabled />,
  // @ts-expect-error a link cannot be loading
  <IconButton label="x" icon={X} href="#x" loading />,
  // @ts-expect-error only a link opens another site
  <IconButton label="x" icon={X} external />,
];
