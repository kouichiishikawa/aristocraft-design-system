// A small stand-in for the `figma` global, so *-stage.js output can run in a test without touching the real file. It models
// only what label-set.js relies on, and is strict where the real API has bitten us:
//   - hidden instances expose no children, unless the script sets skipInvisibleInstanceChildren to false
//   - deleting a component property drops the value every instance set for it
//   - Text Style bug: a write on a linked text is copied to all texts of the property; a text linked in a later run (after
//     `commit()`) takes the property's style
//   - instances mirror their main component by layer id, so a removed layer loses its overrides
//   - a description is returned with < and > escaped
//   - a slot belongs to a property of the component; combineAsVariants makes one property of those with the same name
// It is not proof of how Figma itself behaves.
import variablesJson from '@aristocraft/tokens/figma' with { type: 'json' };

const plain = (key) => key.replace(/#[^#]*$/, '');

export function createFakeFigma() {
  let nextId = 1;
  const instances = new Set(), all = [];
  const id = () => `1:${nextId++}`;

  class Node {
    constructor(type, name = type) {
      Object.assign(this, { id: id(), type, name, parent: null, kids: [], x: 0, y: 0, width: 100, height: 20, fills: [], strokes: [], cornerSmoothing: 0, boundVariables: {}, refs: null, shown: true });
      all.push(this);
    }
    get children() { return this.kids; }
    set children(_) { throw new Error('children is read-only'); }
    appendChild(n) { this.insertChild(this.kids.length, n); }
    insertChild(at, n) {
      if (n.parent) { const i = n.parent.kids.indexOf(n); n.parent.kids.splice(i, 1); if (n.parent === this && i < at) at--; }
      n.parent = this; this.kids.splice(at, 0, n);
    }
    remove() { this.parent.kids.splice(this.parent.kids.indexOf(this), 1); this.parent = null; this.removed = true; }
    findAll(test) { return this.children.flatMap((n) => [...(test(n) ? [n] : []), ...(n.findAll?.(test) ?? [])]); }
    findOne(test) { return this.findAll(test)[0] ?? null; }
    findChild(test) { return this.children.find(test) ?? null; }
    findAllWithCriteria({ types }) { return this.findAll((n) => types.includes(n.type)); }
    setBoundVariable(field, variable) {
      if (field === 'strokeWeight' && ['RECTANGLE', 'FRAME', 'COMPONENT'].includes(this.type)) return; // these keep one weight per side, and the real file has none here
      if (variable) this.boundVariables[field] = { type: 'VARIABLE_ALIAS', id: variable.id }; else delete this.boundVariables[field];
    }
    setExplicitVariableModeForCollection() {}
    setRangeFills() {} // ranges of a text are not modelled
    setRangeTextDecoration() {}
    getRangeAllFontNames() { return [{ family: 'Font of', style: this.style }]; }
    resize(w, h) { this.width = w; this.height = h; }
    resizeWithoutConstraints(w, h) { this.resize(w, h); }
    // component properties: `owner` is the set, or the component that is not in a set
    get owner() { let n = this; while (n && n.type !== 'COMPONENT') n = n.parent; return n?.parent?.type === 'COMPONENT_SET' ? n.parent : n; }
    get componentPropertyReferences() { return this.refs; }
    set componentPropertyReferences(refs) {
      for (const [field, key] of Object.entries(refs)) {
        const def = this.owner?.defs?.[key];
        if (!def) throw new Error(`no property ${key}`);
        if (field === 'characters' && this.refs?.characters !== key && def.committedStyle) this.style = def.committedStyle;
      }
      this.refs = { ...refs };
    }
    linkedDef(field) { return this.refs?.[field] ? this.owner.defs[this.refs[field]] : undefined; }
    get visible() { return this.linkedDef('visible')?.defaultValue ?? this.shown; }
    set visible(x) { const d = this.linkedDef('visible'); if (d) d.defaultValue = x; else this.shown = x; }
    get characters() { return this.linkedDef('characters')?.defaultValue ?? this.text; }
    set characters(x) { const d = this.linkedDef('characters'); if (d) d.defaultValue = x; else this.text = x; }
    get textStyleId() { return this.style; }
    set textStyleId(x) {
      this.style = x;
      const key = this.refs?.characters;
      if (key) for (const n of this.owner.findAll((m) => m.refs?.characters === key)) n.style = x;
    }
  }

  class Component extends Node {
    constructor(type, name) { super(type, name); this.defs = {}; this.about = ''; }
    get description() { return this.about.replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
    set description(x) { this.about = x; }
    get componentPropertyDefinitions() {
      if (this.parent?.type === 'COMPONENT_SET') throw new Error('Can only get component property definitions of a component set or non-variant component');
      return structuredClone(this.defs);
    }
    addComponentProperty(name, type, defaultValue) { const key = `${name}#${id()}`; this.defs[key] = { type, defaultValue }; return key; }
    editComponentProperty(key, change) { if (!this.defs[key]) throw new Error(`no property ${key}`); Object.assign(this.defs[key], change); return key; }
    createSlot() { const n = new Node('SLOT'); this.appendChild(n); n.componentPropertyReferences = { slotContentId: this.addComponentProperty('Slot', 'SLOT') }; return n; }
    get key() { return `key:${this.id}`; }
    deleteComponentProperty(key) {
      for (const n of this.findAll((m) => Object.values(m.refs ?? {}).includes(key))) {
        n.text = n.characters; n.shown = n.visible;
        n.refs = Object.fromEntries(Object.entries(n.refs).filter(([, k]) => k !== key));
      }
      delete this.defs[key];
      for (const inst of instances) delete inst.values[key];
    }
    createInstance() { const inst = new Instance(this, null); inst.id = id(); return inst; }
    async getInstancesAsync() { return [...instances].filter((i) => !i.base && i.main === this && !i.removed); }
  }

  /** A layer inside an instance: reads fall through to the layer it mirrors unless they were set here. */
  const mirror = (base, host) => {
    if (base instanceof Instance) { const inst = new Instance(null, base); inst.id = `${host.id.startsWith('I') ? '' : 'I'}${host.id};${base.id.replace(/^I/, '')}`; inst.host = host; return inst; }
    const own = {}, kids = () => (own.kids ??= base.kids.map((n) => { const m = mirror(n, host); m.parent = me; return m; })), propOf = (field) => (base.refs?.[field] && host.values2(base.refs[field]));
    const me = new Proxy(base, {
      get: (_, k) => {
        if (k === 'children' || k === 'kids') return kids(); // what a script changes here stays in this instance
        if (k === 'id') return `${host.id.startsWith('I') ? '' : 'I'}${host.id};${base.id.replace(/^I/, '')}`;
        if (k in own) return own[k];
        if (k === 'characters' || k === 'visible') return propOf(k) ?? base[k];
        return base[k];
      },
      set: (_, k, x) => { own[k] = x; return true; },
    });
    return me;
  };

  class Instance extends Node {
    constructor(main, base) {
      super('INSTANCE', base?.name ?? main.name);
      Object.assign(this, { ownMain: main, base, values: {}, mirrors: new Map(), host: null });
      if (base) { Object.defineProperty(this, 'name', { get: () => base.name }); this.ownShown = undefined; }
      instances.add(this);
    }
    get main() { return this.ownMain ?? this.base.main; }
    get defsOwner() { return this.main.parent?.type === 'COMPONENT_SET' ? this.main.parent : this.main; }
    values2(key) { return this.values[key] ?? this.base?.values2(key) ?? this.defsOwner.defs[key]?.defaultValue; }
    get variant() { return this.defsOwner === this.main ? {} : Object.fromEntries(this.main.name.split(', ').map((p) => p.split('='))); }
    get componentProperties() {
      const own = Object.entries(this.defsOwner.defs).map(([k, d]) => [k, { type: d.type, value: this.values2(k) }]);
      return Object.fromEntries([...own, ...Object.entries(this.variant).map(([k, value]) => [k, { type: 'VARIANT', value }])]);
    }
    setProperties(props) {
      for (const [k, x] of Object.entries(props)) {
        if (k in this.variant) {
          const name = Object.entries({ ...this.variant, [k]: x }).map((p) => p.join('=')).join(', '), main = this.defsOwner.children.find((c) => c.name === name);
          if (!main) throw new Error(`no variant ${name}`);
          this.ownMain = main;
        } else if (this.defsOwner.defs[k]) this.values[k] = x;
        else throw new Error(`no property ${k}`);
      }
    }
    async getMainComponentAsync() { return this.main; }
    get mainComponent() { return this.main; }
    swapComponent(main) { this.ownMain = main; }
    get visible() {
      if (!this.base) return super.visible;
      const key = this.base.refs?.visible;
      return this.ownShown ?? (key ? this.host.values2(key) : this.base.visible);
    }
    set visible(x) { if (this.base) this.ownShown = x; else super.visible = x; }
    layers() {
      const from = this.ownMain ? this.ownMain.kids : this.base.layers();
      return from.map((n) => { if (!this.mirrors.has(n.id)) this.mirrors.set(n.id, mirror(n, this)); return this.mirrors.get(n.id); });
    }
    get children() { return this.visible || !figma.skipInvisibleInstanceChildren ? this.layers() : []; }
  }

  const root = new Node('DOCUMENT', 'Document');
  const variables = variablesJson.collections.flatMap((c) => c.variables.map((x) => ({ id: `VariableID:${x.name}`, name: x.name })));
  const figma = {
    root, currentPage: null, all, skipInvisibleInstanceChildren: true,
    variables: {
      getLocalVariablesAsync: async () => variables,
      getLocalVariableCollectionsAsync: async () => [{ id: 'C:Color', name: 'Semantic - Color', modes: ['Light', 'Dark'].map((name) => ({ name, modeId: name })) }],
      setBoundVariableForPaint: (paint, field, variable) => ({ ...paint, boundVariables: { [field]: { type: 'VARIABLE_ALIAS', id: variable.id } } }),
    },
    getNodeByIdAsync: async (x) => all.find((n) => n.id === x) ?? null,
    getLocalTextStylesAsync: async () => variablesJson.textStyles.map((s) => ({ id: `S:${s.name}`, name: s.name, fontName: s.figmaFont })),
    getLocalEffectStylesAsync: async () => [{ id: 'S:Elevation/Shadow/Floating', name: 'Elevation/Shadow/Floating' }],
    loadFontAsync: async () => {},
    setCurrentPageAsync: async (p) => { if (p?.type !== 'PAGE') throw new Error('not a page'); figma.currentPage = p; },
    createPage: () => { const p = new Node('PAGE', 'Page'); root.appendChild(p); return p; },
    createFrame: () => { const n = new Node('FRAME'); figma.currentPage.appendChild(n); return n; },
    createVector: () => { const n = new Node('VECTOR'); figma.currentPage.appendChild(n); return n; },
    createEllipse: () => { const n = new Node('ELLIPSE'); figma.currentPage.appendChild(n); return n; },
    createRectangle: () => { const n = new Node('RECTANGLE'); figma.currentPage.appendChild(n); return n; },
    subtract: (list, parent) => { const n = new Node('BOOLEAN_OPERATION'); parent.appendChild(n); for (const x of list) n.appendChild(x); return n; },
    createText: () => { const n = new Node('TEXT'); n.text = ''; figma.currentPage.appendChild(n); return n; },
    createComponent: () => { const n = new Component('COMPONENT'); figma.currentPage.appendChild(n); return n; },
    createAutoLayout: (dir, props) => Object.assign(figma.createFrame(), { layoutMode: dir }, props),
    combineAsVariants: (list, parent) => {
      const s = new Component('COMPONENT_SET'), keys = {}; parent.appendChild(s);
      for (const c of list) {
        s.appendChild(c);
        for (const n of c.findAll((x) => x.refs?.slotContentId)) n.componentPropertyReferences = { ...n.refs, slotContentId: (keys[n.name] ??= s.addComponentProperty(n.name, 'SLOT')) };
      }
      return s;
    },
  };
  const page = async (name) => { const p = figma.createPage(); p.name = name; await figma.setCurrentPageAsync(p); return p; };

  return {
    figma,
    page,
    /** Runs a stage script the way `use_figma` does (the body of an async function), then commits. */
    async run(script) {
      const AsyncFunction = (async () => {}).constructor;
      let result;
      try { result = await new AsyncFunction('figma', script)(figma); } finally { figma.skipInvisibleInstanceChildren = true; } // a setting of one run
      for (const owner of all.filter((n) => n instanceof Component)) for (const [key, def] of Object.entries(owner.defs)) {
        def.committedStyle = owner.findOne((n) => n.refs?.characters === key)?.style;
      }
      return result;
    },
    /** The pages every stage script reads: Icons (the glyphs and the Icon set) and Focus Ring. */
    async seed(glyphNames, iconSizes) {
      await page('Icons');
      const glyphs = glyphNames.map((name) => { const c = figma.createComponent(); c.name = name; return c; });
      const icons = iconSizes.map((size) => { const c = figma.createComponent(); c.name = `Size=${size}`; c.appendChild(new Node('VECTOR', 'Glyph')); return c; });
      const set = figma.combineAsVariants(icons, figma.currentPage); set.name = 'Icon';
      set.addComponentProperty('Glyph', 'INSTANCE_SWAP', glyphs[0].id);
      await page('Focus Ring');
      figma.createComponent().name = 'Focus Ring';
      await page('——— Internal ———');
    },
    /** A set of another script, on a page of its own: variants without layers, with text and boolean properties. */
    async seedSet(name, variantNames, properties = {}) {
      await page(name);
      const set = figma.combineAsVariants(variantNames.map((v) => { const c = figma.createComponent(); c.name = v; return c; }), figma.currentPage); set.name = name;
      for (const [k, [type, value]] of Object.entries(properties)) set.addComponentProperty(k, type, value);
      return set;
    },
    /** The blocks of the document pages (doc-page-stage.js). */
    async seedDoc() {
      await page('_Doc');
      const block = (name, texts) => { const c = figma.createComponent(); c.name = name; for (const t of texts) c.addComponentProperty(t, 'TEXT', ''); return c; };
      const headers = ['Draft', 'Ready'].map((s) => { const c = block('Status=' + s, []), t = new Node('TEXT', 'Storybook'); c.appendChild(t); return c; });
      const header = figma.combineAsVariants(headers, figma.currentPage); header.name = '_Doc/Page Header';
      for (const t of ['Title', 'Summary', 'Updated']) header.addComponentProperty(t, 'TEXT', '');
      block('_Doc/Section Head', ['Heading', 'Description']); block('_Doc/Caption', ['Text']); block('_Doc/Caption Strong', ['Text']);
    },
    propKey: (owner, name) => Object.keys(owner.componentPropertyDefinitions).find((k) => plain(k) === name),
  };
}
