// The numbers of Avatar, shared by avatar-stage.js, avatar-group-stage.js and avatar-doc-stage.js. Design: docs/components/avatar.md
// md first: Figma takes the top-left variant as the default.
// [px, Text Style, Icon size, corner of Rounded, its px, [status size, px], [icon badge size, px] or null (24 and 32 are too small)]
export const SIZES = {
  Medium: { px: 40, box: 'Dimension/Size/1000', style: 'Font/Label/MD', icon: 'Medium', radius: ['Dimension/Radius/300', 12], status: ['Medium', 12], badge: ['Small', 16], overlap: ['Dimension/Space/Negative/150', 6] },
  'Extra Small': { px: 24, box: 'Dimension/Size/600', style: 'Font/Label/XS', icon: 'Extra Small', radius: ['Dimension/Radius/100', 4], status: ['Small', 8], overlap: ['Dimension/Space/Negative/100', 4] },
  Small: { px: 32, box: 'Dimension/Size/800', style: 'Font/Label/SM', icon: 'Small', radius: ['Dimension/Radius/200', 8], status: ['Medium', 12], overlap: ['Dimension/Space/Negative/100', 4] },
  Large: { px: 48, box: 'Dimension/Size/1200', style: 'Font/Label/LG', icon: 'Large', radius: ['Dimension/Radius/300', 12], status: ['Medium', 12], badge: ['Medium', 20], overlap: ['Dimension/Space/Negative/200', 8] },
  'Extra Large': { px: 64, box: 'Dimension/Size/1600', style: 'Font/Heading/MD', icon: 'Extra Large', radius: ['Dimension/Radius/400', 16], status: ['Large', 16], badge: ['Large', 24] },
  'Extra Extra Large': { px: 96, box: 'Dimension/Size/2400', style: 'Font/Heading/XXL', icon: 'Extra Extra Large', radius: ['Dimension/Radius/600', 24], status: ['Extra Large', 20], badge: ['Extra Large', 32] },
};
export const HUES = ['Blue', 'Sky', 'Cyan', 'Teal', 'Green', 'Lime', 'Amber', 'Orange', 'Red', 'Pink', 'Purple', 'Violet'];
export const COLORS = {
  Neutral: ['Color/Background/Neutral/Default/Hovered', 'Color/Text/Default'],
  ...Object.fromEntries(HUES.map((h) => [h, [`Color/Background/Accent/${h}/Default`, `Color/Text/Accent/${h}/Bold`]])),
};
export const SHAPES = ['Circle', 'Rounded'];
export const COUNT = 20;
export const DOT = { 8: 'Dimension/Space/200', 12: 'Dimension/Size/300', 16: 'Dimension/Size/400', 20: 'Dimension/Size/500', 24: 'Dimension/Size/600', 32: 'Dimension/Size/800' };
export const GRID = { colW: 160, rowH: 112, pad: 32, groupGap: 0 };
/** The middle of a mark, from the left and the top: the point of the edge at 45 degrees. */
export const edge = (px, radius) => px - radius * (1 - Math.SQRT1_2);
export const markAt = (size, shape) => edge(SIZES[size].px, shape === 'Circle' ? SIZES[size].px / 2 : SIZES[size].radius[1]);
