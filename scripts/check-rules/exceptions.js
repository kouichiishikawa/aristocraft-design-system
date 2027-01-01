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
  '@internationalized/date', // only the arithmetic of dates: no component and no style (docs/components/date-picker.md)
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
    file: 'packages/ui/src/components/Accordion/Accordion.module.css',
    where: '.trigger[data-panel-open] > .chevron > svg',
    values: { rotate: ['180deg'] },
    reason: 'Half a turn: the arrow points up while the item is open. An angle has no token.',
  },
  {
    file: 'packages/ui/src/components/Accordion/Accordion.module.css',
    where: '.detail',
    values: { 'max-width': ['2'] },
    reason: 'Halves the row: the text at the right never gets more than the title (docs/components/accordion.md).',
  },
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
    file: 'packages/ui/src/components/Banner/Banner.module.css',
    where: '@container',
    values: { width: ['480px'] },
    reason: 'breakpoint.sm: no CSS variable works here (docs/components/README.md §2.4).',
  },
  {
    file: 'packages/ui/src/components/Button/Button.module.css',
    where: '.button',
    values: { '--button-press-scale': ['0.98'] },
    reason: 'The size while pressed has no token by decision ("pressed" in docs/pf-08-motion-state.md, DEV-1243).',
  },
  {
    file: 'packages/ui/src/components/Card/Card.module.css',
    where: '.surface',
    values: { '--card-press-scale': ['0.98'] },
    reason: 'The size while pressed has no token by decision (docs/pf-08-motion-state.md).',
  },
  {
    file: 'packages/ui/src/components/Card/Card.module.css',
    where: '.scrim, .topScrim',
    values: {
      '--card-fade': [
        'rgb(0 0 0 / 0.028)', 'rgb(0 0 0 / 0.104)', 'rgb(0 0 0 / 0.216)', 'rgb(0 0 0 / 0.352)', 'rgb(0 0 0 / 0.5)',
        'rgb(0 0 0 / 0.648)', 'rgb(0 0 0 / 0.784)', 'rgb(0 0 0 / 0.896)', 'rgb(0 0 0 / 0.972)', '#000',
        '10%', '20%', '30%', '40%', '50%', '60%', '70%', '80%', '90%',
      ],
    },
    reason: 'The curve of the mask, not a color: the color of the veil is a token (docs/components/card.md).',
  },
  {
    file: 'packages/ui/src/components/Card/Card.module.css',
    where: '.blur',
    values: { mask: ['#000'] },
    reason: 'The opaque end of a mask, not a color.',
  },
  {
    file: 'packages/ui/src/components/Card/Card.module.css',
    where: ".blur[data-step='1']",
    values: { '--card-blur': ['1px'] },
    reason: 'The strength of the blur has no token (docs/components/card.md).',
  },
  {
    file: 'packages/ui/src/components/Card/Card.module.css',
    where: ".blur[data-step='2']",
    values: { '--card-blur': ['2px'] },
    reason: 'The strength of the blur has no token (docs/components/card.md).',
  },
  {
    file: 'packages/ui/src/components/Card/Card.module.css',
    where: ".blur[data-step='3']",
    values: { '--card-blur': ['4px'] },
    reason: 'The strength of the blur has no token (docs/components/card.md).',
  },
  {
    file: 'packages/ui/src/components/Card/Card.module.css',
    where: ".blur[data-step='4']",
    values: { '--card-blur': ['6px'] },
    reason: 'The strength of the blur has no token (docs/components/card.md).',
  },
  {
    file: 'packages/ui/src/components/Card/Card.module.css',
    where: '.link:hover',
    values: { 'text-decoration': ['0.08em'], 'text-underline-offset': ['0.2em'] },
    reason: 'The underline follows the text size, so it has no token (docs/components/card.md).',
  },
  {
    file: 'packages/ui/src/components/Card/Card.module.css',
    where: '.surface:has(.link:hover) .picture',
    values: { scale: ['1.02'] },
    reason: 'How far the picture grows has no token by decision (docs/pf-08-motion-state.md).',
  },
  {
    file: 'packages/ui/src/components/Card/Card.module.css',
    where: '@container',
    values: { width: ['480px'] },
    reason: 'breakpoint.sm: no CSS variable works here (docs/components/README.md §2.4).',
  },
  {
    file: 'packages/ui/src/components/Dialog/Dialog.module.css',
    where: '.surface',
    values: { width: ['560px'] },
    reason: 'The approved width, for this component only (docs/components/dialog.md).',
  },
  {
    file: 'packages/ui/src/components/Dialog/Dialog.module.css',
    where: ".surface[data-size='sm']",
    values: { width: ['400px'] },
    reason: 'The approved width, for this component only (docs/components/dialog.md).',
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
    where: ".surface[data-side='right']",
    values: { width: ['400px'] },
    reason: 'The approved width, for this component only (docs/components/drawer.md).',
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
    file: 'packages/ui/src/components/Link/Link.module.css',
    where: '.pen',
    values: { width: ['1em'], height: ['1em'] },
    reason: 'The box of the underline is as large as the text: pen.ts sees a new text size in it (docs/components/link.md).',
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
  {
    file: 'packages/ui/src/components/Table/Table.module.css',
    where: '@container',
    values: { width: ['480px'] },
    reason: 'breakpoint.sm: no CSS variable works here (docs/components/README.md §2.4).',
  },
  {
    file: 'packages/ui/src/components/Toast/Toast.module.css',
    where: '.toast',
    values: { '--scale': ['0.05'], 'max-width': ['400px'] },
    reason: 'How much smaller each one behind is, and the approved width, for this component only (docs/components/toast.md).',
  },
  {
    file: 'packages/ui/src/components/Toast/Toast.module.css',
    where: '@media',
    values: { width: ['480px'] },
    reason: 'breakpoint.sm: no CSS variable works here (docs/components/README.md §2.4).',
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
    DateTimePicker: { reason: 'DateTimeInput of A2UI takes a day or a day and a time: A2uiDatePicker draws it with enableTime (docs/a2ui.md).' },
    Radio: { reason: 'RadioGroup draws it from its options. It does not work outside a RadioGroup.' },
    ToastRegion: { reason: 'A toast tells about something that has just ended, not a part of a screen: the app calls toast() when it gets the action (docs/components/toast.md).' },
  },
};
