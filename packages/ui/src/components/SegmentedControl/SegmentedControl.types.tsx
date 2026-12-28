import { Moon, Sun } from 'lucide-react';
import { SegmentedControl } from './SegmentedControl';

const words = [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }];
const icons = [{ value: 'a', label: 'A', icon: Sun }, { value: 'b', label: 'B', icon: Moon }];

/** Checked by tsc, never rendered: each of these combinations must be a type error. */
export const typeErrors = () => [
  // @ts-expect-error a name is required
  <SegmentedControl options={words} />,
  // @ts-expect-error every option needs an icon when only the icons are shown
  <SegmentedControl label="x" options={words} iconOnly />,
  // @ts-expect-error a tooltip only shows the label that is not on the screen
  <SegmentedControl label="x" options={icons} tooltip="bottom" />,
];
