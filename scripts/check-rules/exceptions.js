// What the checks let through, each with its reason. An entry that is no longer needed fails too, so the lists stay true.
// How to add one: docs/rule-checks.md

/** Rule 1 of AGENTS.md: the places where a package may point at one above it. */
export const crossPackage = [
  {
    file: 'packages/ui/.storybook/main.ts',
    specifier: '../../a2ui/src/**/*.stories.@(ts|tsx)',
    reason: 'One published Storybook for both packages (ADR 0005 §1).',
  },
];

/** npm packages that packages/ui may use at run time. Not on the list = the check fails, so a new library is a decision. */
export const uiPackages = [
  'react',
  'react-dom',
  '@base-ui/react', // the only headless library (ADR 0002)
  'lucide-react', // docs/icons.md
  'simple-icons', // docs/icons.md
];

/** Also allowed in *.stories, *.test, *.testing and *.types files, which are not published. */
export const uiTestPackages = ['storybook', '@storybook/react-vite', 'vitest'];

/**
 * Raw values in packages/ui/src CSS. `where` is the selector as written ("@keyframes name" inside keyframes).
 * file '*' applies to every component.
 */
export const rawValues = [
  {
    file: '*',
    where: '.visuallyHidden',
    values: { width: ['1px'], height: ['1px'], 'clip-path': ['50%'] },
    reason: 'The usual way to hide text from the screen but not from screen readers. Nothing of it is visible.',
  },
  {
    file: 'packages/ui/src/styles/corner.module.css',
    where: '.corner',
    values: { 'border-radius': ['1.6'] },
    reason: "Figma's outline (Corner Smoothing 60%) starts to bend at 1.6 times the radius (docs/pf-08-primitive-tokens.md §7, DEV-1258).",
  },
  {
    file: 'packages/ui/src/components/Button/Button.module.css',
    where: '.button',
    values: { '--button-press-scale': ['0.98'] },
    reason: 'The size while pressed has no token by decision ("pressed" in docs/pf-08-motion-state.md, DEV-1243).',
  },
  {
    file: 'packages/ui/src/components/Dialog/Dialog.module.css',
    where: '.surface',
    values: { width: ['560px'], 'max-width': ['2'], 'max-height': ['2'] },
    reason: 'The approved width, for this component only (docs/components/dialog.md). The 2 is for the space on both sides, which is a token.',
  },
  {
    file: 'packages/ui/src/components/Dialog/Dialog.module.css',
    where: ".surface[data-size='sm']",
    values: { width: ['400px'] },
    reason: 'The approved width, for this component only (docs/components/dialog.md).',
  },
  {
    file: 'packages/ui/src/components/Dialog/Dialog.module.css',
    where: ".surface[data-size='lg']",
    values: { width: ['720px'] },
    reason: 'The approved width, for this component only (docs/components/dialog.md).',
  },
  {
    file: 'packages/ui/src/components/Dialog/Overlay.module.css',
    where: '.close',
    values: { 'margin-block': ['2'], 'margin-inline': ['2'] },
    reason: 'Shares the difference between the 40px button and its smaller place between both sides. The sizes are tokens.',
  },
  {
    file: 'packages/ui/src/components/Dialog/Overlay.module.css',
    where: '.actions > *',
    values: { 'min-width': ['2'] },
    reason: 'Half of the row for each of two buttons.',
  },
  {
    file: 'packages/ui/src/components/Dialog/Overlay.module.css',
    where: '@container',
    values: { width: ['480px'] },
    reason: 'breakpoint.sm: no CSS variable works here (docs/components/README.md §2.4).',
  },
  {
    file: 'packages/ui/src/components/Drawer/Drawer.module.css',
    where: ".surface[data-side='bottom']",
    values: { 'max-height': ['88%'] },
    reason: 'The approved share of the screen (docs/components/drawer.md).',
  },
  {
    file: 'packages/ui/src/components/Drawer/Drawer.module.css',
    where: ".surface[data-side='right']",
    values: { width: ['400px'], 'max-width': ['56px'] },
    reason: 'The approved width, and what stays free of the page on a phone (docs/components/drawer.md).',
  },
  {
    file: 'packages/ui/src/components/IconButton/IconButton.module.css',
    where: '.iconButton[data-size][data-shape]::after',
    values: { inset: ['50%'], translate: ['-50%'] },
    reason: 'Centers the 48px target on the button. Half of the box, not a size.',
  },
  {
    file: 'packages/ui/src/components/Link/Link.module.css',
    where: '.label',
    values: { 'text-decoration': ['1px'], 'text-underline-offset': ['0.2em'] },
    reason: 'The underline follows the text size, so it has no token (docs/components/link.md).',
  },
  {
    file: 'packages/ui/src/components/Link/Link.module.css',
    where: ".link[data-variant='standalone']",
    values: { 'padding-block': ['1lh', '2'] },
    reason: 'Shares what is missing to size.600 (24px, WCAG 2.5.8) between top and bottom. The 24px is a token.',
  },
  {
    file: 'packages/ui/src/components/Link/Link.module.css',
    where: '.link .glyph',
    values: { width: ['1em'], height: ['1em'], 'vertical-align': ['-0.136em'] },
    reason: 'The arrow is as large as the text around it and centered on its line (docs/components/link.md).',
  },
  {
    file: 'packages/ui/src/components/Spinner/Spinner.module.css',
    where: '.spinner',
    values: { '--spinner-duration': ['1s'] },
    reason: 'The period belongs to this component, not to motion.duration (docs/components/spinner.md).',
  },
  {
    file: 'packages/ui/src/components/Spinner/Spinner.module.css',
    where: '.dot',
    values: { top: ['50%'], left: ['50%'], width: ['0.2'], height: ['0.2'], margin: ['-0.1'], transform: ['45deg', '-0.34'] },
    reason: 'Geometry of the original drawing, as ratios of --spinner-size (docs/components/spinner.md).',
  },
  {
    file: 'packages/ui/src/components/Spinner/Spinner.module.css',
    where: '.dot::before',
    values: { 'border-radius': ['50%'], 'animation-delay': ['8'] },
    reason: 'A round dot, and 8 dots that each start 1/8 of the period later (docs/components/spinner.md).',
  },
  {
    file: 'packages/ui/src/components/Spinner/Spinner.module.css',
    where: '@keyframes pulse',
    values: { opacity: ['0.25', '0.75', '0.35'], transform: ['0.65', '0.85', '0.7'] },
    reason: 'The pulse of the original drawing (docs/components/spinner.md).',
  },
];

/**
 * Components without their own doc in docs/components/, a story or an A2UI registration: { Name: { reason } }.
 * For a doc kept elsewhere, `file` names it, and the check makes sure it is there and names the component.
 */
export const coverage = {
  story: {},
  doc: {
    Icon: { file: 'docs/icons.md', reason: 'The icon set and both components are described together.' },
    BrandIcon: { file: 'docs/icons.md', reason: 'The icon set and both components are described together.' },
  },
  a2ui: {
    Tooltip: { reason: 'IconButton shows its name by itself, and a tooltip never appears on touch: an agent could hide needed text in it (docs/a2ui.md).' },
    TooltipProvider: { reason: 'Only timing for the tooltips of IconButton; it draws nothing.' },
    Dialog: { reason: 'An action of A2UI only tells the app: it cannot close the window first, so a forgotten answer would block the page (docs/a2ui.md).' },
    DialogClose: { reason: 'Only works inside a Dialog or a Drawer.' },
    Drawer: { reason: 'The same as Dialog (docs/a2ui.md).' },
    Radio: { reason: 'RadioGroup draws it from its options. It does not work outside a RadioGroup.' },
  },
};
