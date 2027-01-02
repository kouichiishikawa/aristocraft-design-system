// Shared `use_figma` snippet: an icon at the end of a pill. The padding of the component is the one for a label, and an icon keeps
// 4px less. Figma cannot change a padding when a layer is shown, so the icon sits in a "… Slot" frame that is 4px narrower than
// the icon and lets it stick out on the outside (DEV-1402). The code does the same with a negative margin.
export const SLOT_LIB = String.raw`
/** The layers of a variant, whether they are in a slot or not. */
const __layers = (c) => c.children.flatMap((n) => (n.type === 'FRAME' && n.name.endsWith(' Slot') ? n.children : [n]));
/** What is shown and hidden for a layer: its slot, or the layer itself. */
const __holder = (n) => (n?.parent?.type === 'FRAME' && n.parent.name.endsWith(' Slot') ? n.parent : n);
/** Puts a layer of the variant into its slot. The layer keeps its id, so instances keep what they changed on it. side = 'start' | 'end'. */
const __intoSlot = (layer, side, width) => {
  let slot = __holder(layer);
  if (slot === layer) {
    const c = layer.parent, visible = layer.visible, refs = { ...layer.componentPropertyReferences };
    slot = figma.createFrame(); slot.name = layer.name + ' Slot'; slot.fills = []; slot.clipsContent = false;
    c.insertChild(c.children.indexOf(layer), slot);
    slot.appendChild(layer); slot.resize(layer.width, layer.height);
    slot.layoutMode = 'HORIZONTAL'; slot.counterAxisAlignItems = 'CENTER'; slot.primaryAxisSizingMode = 'FIXED'; slot.counterAxisSizingMode = 'AUTO';
    layer.componentPropertyReferences = {}; layer.visible = true;
    slot.visible = visible; if (refs.visible) slot.componentPropertyReferences = { visible: refs.visible };
  }
  const align = side === 'start' ? 'MAX' : 'MIN';
  if (slot.primaryAxisAlignItems !== align) slot.primaryAxisAlignItems = align;
  if (slot.boundVariables?.width?.id !== width.id) slot.setBoundVariable('width', width);
  return slot;
};`;
