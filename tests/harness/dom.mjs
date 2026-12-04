// Test-only harness: a minimal fake DOM for running browser modules in plain Node.
// It is not a browser. It implements just the element, document and window surface the
// game's UI modules touch, records what was mounted, and builds the starting tree from
// index.html (ids, tags, attributes) so lookups by id behave as they do in the page.
import { readFileSync } from 'node:fs';

class FakeClassList {
  constructor(el) { this.el = el; this.set = new Set(); }
  add(...c) { for (const x of c) this.set.add(x); }
  remove(...c) { for (const x of c) this.set.delete(x); }
  toggle(c, force) { const on = force ?? !this.set.has(c); if (on) this.set.add(c); else this.set.delete(c); return on; }
  contains(c) { return this.set.has(c); }
  replace(a, b) { if (this.set.delete(a)) this.set.add(b); }
  get value() { return [...this.set].join(' '); }
  toString() { return this.value; }
  [Symbol.iterator]() { return this.set[Symbol.iterator](); }
}

function styleObject() {
  const store = {};
  return new Proxy(store, {
    get(t, k) {
      if (k === 'setProperty') return (n, v) => { t[n] = String(v); };
      if (k === 'removeProperty') return (n) => { delete t[n]; };
      if (k === 'getPropertyValue') return (n) => t[n] ?? '';
      return t[k] ?? '';
    },
    set(t, k, v) { t[k] = v; return true; },
  });
}

function fake2d() {
  // Canvas 2D context: every drawing call is accepted and ignored.
  const ctx = { canvas: null, measureText: (s) => ({ width: String(s).length * 6 }), getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)), width: w, height: h }), createImageData: (w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)), width: w, height: h }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), createPattern: () => ({}) };
  return new Proxy(ctx, { get(t, k) { if (k in t) return t[k]; return typeof k === 'string' ? () => {} : undefined; }, set(t, k, v) { t[k] = v; return true; } });
}

export class FakeEvent {
  constructor(type, init = {}) { Object.assign(this, init); this.type = type; this.defaultPrevented = false; this.propagationStopped = false; }
  preventDefault() { this.defaultPrevented = true; }
  stopPropagation() { this.propagationStopped = true; }
  stopImmediatePropagation() { this.propagationStopped = true; }
}

class FakeTarget {
  constructor() { this.listeners = new Map(); }
  addEventListener(type, fn) { if (!fn) return; if (!this.listeners.has(type)) this.listeners.set(type, []); this.listeners.get(type).push(fn); }
  removeEventListener(type, fn) { const l = this.listeners.get(type); if (l) this.listeners.set(type, l.filter((f) => f !== fn)); }
  dispatchEvent(ev) {
    if (!ev.target) ev.target = this;
    ev.currentTarget = this;
    for (const fn of [...(this.listeners.get(ev.type) ?? [])]) (typeof fn === 'function' ? fn : fn.handleEvent).call(this, ev);
    const parent = this.parentNode;
    if (ev.bubbles && !ev.propagationStopped && parent && parent.dispatchEvent) parent.dispatchEvent(ev);
    return !ev.defaultPrevented;
  }
}

export class FakeElement extends FakeTarget {
  constructor(tag, doc) {
    super();
    this.tagName = String(tag).toUpperCase();
    this.nodeName = this.tagName;
    this.nodeType = 1;
    this.ownerDocument = doc;
    this.children = [];
    this.parentNode = null;
    this.attributes = {};
    this.style = styleObject();
    this.classList = new FakeClassList(this);
    this.dataset = {};
    this._text = '';
    this.hidden = false;
    this.disabled = false;
    this.checked = false;
    this.value = '';
    this.width = 300;
    this.height = 150;
    this.scrollTop = 0;
    this.tabIndex = 0;
  }
  get id() { return this.attributes.id ?? ''; }
  set id(v) { this.attributes.id = String(v); }
  get className() { return this.classList.value; }
  set className(v) { this.classList.set = new Set(String(v).split(/\s+/).filter(Boolean)); }
  get parentElement() { return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null; }
  get childNodes() { return this.children; }
  get firstChild() { return this.children[0] ?? null; }
  get firstElementChild() { return this.children[0] ?? null; }
  get lastChild() { return this.children[this.children.length - 1] ?? null; }
  get lastElementChild() { return this.lastChild; }
  get childElementCount() { return this.children.length; }
  get nextElementSibling() { const p = this.parentNode; if (!p) return null; return p.children[p.children.indexOf(this) + 1] ?? null; }
  get previousElementSibling() { const p = this.parentNode; if (!p) return null; return p.children[p.children.indexOf(this) - 1] ?? null; }
  get isConnected() { let n = this; while (n.parentNode) n = n.parentNode; return n === this.ownerDocument; }
  get textContent() { return this._text + this.children.map((c) => c.textContent).join(''); }
  set textContent(v) { this.children.forEach((c) => { c.parentNode = null; }); this.children = []; this._text = v == null ? '' : String(v); }
  get innerText() { return this.textContent; }
  set innerText(v) { this.textContent = v; }
  get innerHTML() { return this._text; }
  set innerHTML(v) { this.textContent = String(v).replace(/<[^>]*>/g, ''); }
  get offsetWidth() { return 100; }
  get offsetHeight() { return 20; }
  get clientWidth() { return 100; }
  get clientHeight() { return 20; }
  get options() { return this.children.filter((c) => c.tagName === 'OPTION'); }
  setAttribute(k, v) { if (k === 'class') this.className = v; else if (k === 'id') this.id = v; else this.attributes[k] = String(v); if (k === 'value') this.value = String(v); }
  getAttribute(k) { if (k === 'class') return this.className || null; return this.attributes[k] ?? null; }
  hasAttribute(k) { return this.getAttribute(k) !== null; }
  removeAttribute(k) { delete this.attributes[k]; }
  toggleAttribute(k, force) { const on = force ?? !this.hasAttribute(k); if (on) this.attributes[k] = ''; else delete this.attributes[k]; return on; }
  appendChild(c) { if (c && c.isFragment) { for (const k of [...c.children]) this.appendChild(k); return c; } if (c.parentNode) c.parentNode.removeChild(c); c.parentNode = this; this.children.push(c); this.ownerDocument?._mounted(c); return c; }
  append(...cs) { for (const c of cs) this.appendChild(typeof c === 'string' ? this.ownerDocument.createTextNode(c) : c); }
  prepend(...cs) { for (const c of cs.reverse()) this.insertBefore(typeof c === 'string' ? this.ownerDocument.createTextNode(c) : c, this.children[0] ?? null); }
  insertBefore(c, ref) { if (c.parentNode) c.parentNode.removeChild(c); const i = ref ? this.children.indexOf(ref) : -1; c.parentNode = this; if (i < 0) this.children.push(c); else this.children.splice(i, 0, c); this.ownerDocument?._mounted(c); return c; }
  removeChild(c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); c.parentNode = null; return c; }
  replaceChildren(...cs) { this.textContent = ''; this.append(...cs); }
  replaceWith(n) { const p = this.parentNode; if (p) { p.insertBefore(n, this); p.removeChild(this); } }
  remove() { if (this.parentNode) this.parentNode.removeChild(this); }
  contains(n) { while (n) { if (n === this) return true; n = n.parentNode; } return false; }
  cloneNode() { const c = this.ownerDocument.createElement(this.tagName); Object.assign(c.attributes, this.attributes); return c; }
  closest(sel) { let n = this; while (n && n.nodeType === 1) { if (matches(n, sel)) return n; n = n.parentNode; } return null; }
  matches(sel) { return matches(this, sel); }
  querySelector(sel) { return this.querySelectorAll(sel)[0] ?? null; }
  querySelectorAll(sel) { const out = []; const walk = (n) => { for (const c of n.children) { if (c.nodeType === 1 && sel.split(',').some((s) => matches(c, s.trim()))) out.push(c); walk(c); } }; walk(this); return out; }
  getElementsByTagName(t) { return this.querySelectorAll(t); }
  getElementsByClassName(c) { return this.querySelectorAll('.' + c); }
  getBoundingClientRect() { return { x: 0, y: 0, left: 0, top: 0, right: 100, bottom: 20, width: 100, height: 20 }; }
  getClientRects() { return [this.getBoundingClientRect()]; }
  focus() { this.ownerDocument.activeElement = this; }
  blur() { if (this.ownerDocument.activeElement === this) this.ownerDocument.activeElement = this.ownerDocument.body; }
  click() { this.dispatchEvent(new FakeEvent('click', { bubbles: true })); }
  scrollIntoView() {}
  scrollTo() {}
  animate(_frames, opts) {
    // Web Animations: finishes after its duration on the virtual clock, firing 'finish'.
    const anim = new FakeTarget();
    const ms = typeof opts === 'number' ? opts : Number(opts?.duration ?? 0);
    let resolve;
    anim.finished = new Promise((r) => { resolve = r; });
    anim.playState = 'running';
    const done = () => { if (anim.playState !== 'running') return; anim.playState = 'finished'; anim.onfinish?.(); anim.dispatchEvent(new FakeEvent('finish')); resolve(anim); };
    const id = globalThis.window.setTimeout(done, Number.isFinite(ms) ? ms : 0);
    anim.cancel = () => { anim.playState = 'idle'; globalThis.window.clearTimeout(id); };
    anim.finish = () => { globalThis.window.clearTimeout(id); done(); };
    anim.pause = () => {};
    anim.play = () => {};
    anim.currentTime = 0;
    return anim;
  }
  setPointerCapture() {}
  releasePointerCapture() {}
  showModal() { this.attributes.open = ''; }
  close() { delete this.attributes.open; }
  getContext() { if (!this._ctx) { this._ctx = fake2d(); this._ctx.canvas = this; } return this._ctx; }
  toDataURL() { return 'data:,'; }
}

function matches(el, sel) {
  // Supports tag, #id, .class, [attr], [attr="v"] and their simple compounds.
  if (!sel || el.nodeType !== 1) return false;
  const last = sel.trim().split(/\s+|>/).filter(Boolean).pop();
  const parts = last.match(/^[a-zA-Z0-9-]+|#[\w-]+|\.[\w-]+|\[[^\]]+\]|:[\w-]+(\([^)]*\))?/g) ?? [];
  return parts.every((p) => {
    if (p[0] === '#') return el.id === p.slice(1);
    if (p[0] === '.') return el.classList.contains(p.slice(1));
    if (p[0] === ':') return true;
    if (p[0] === '[') { const m = p.slice(1, -1).match(/^([\w-]+)(?:([~^$*]?=)"?([^"]*)"?)?$/); if (!m) return false; const v = el.getAttribute(m[1]); return m[2] ? v === m[3] : v !== null; }
    return el.tagName === p.toUpperCase();
  });
}

class FakeText {
  constructor(t, doc) { this.nodeType = 3; this.data = String(t); this.ownerDocument = doc; this.parentNode = null; this.children = []; }
  get textContent() { return this.data; }
  set textContent(v) { this.data = String(v); }
  remove() { if (this.parentNode) this.parentNode.removeChild(this); }
}

export class FakeDocument extends FakeTarget {
  constructor() {
    super();
    this.nodeType = 9;
    this.children = [];
    this.mounted = [];
    this.documentElement = new FakeElement('html', this);
    this.documentElement.parentNode = this;
    this.children.push(this.documentElement);
    this.head = new FakeElement('head', this);
    this.body = new FakeElement('body', this);
    this.documentElement.appendChild(this.head);
    this.documentElement.appendChild(this.body);
    this.activeElement = this.body;
    this.visibilityState = 'visible';
    this.hidden = false;
    this.fonts = { ready: Promise.resolve(), load: () => Promise.resolve([]) };
  }
  _mounted(el) { this.mounted.push(el); }
  createElement(tag) { return new FakeElement(tag, this); }
  createElementNS(_ns, tag) { return new FakeElement(tag, this); }
  createTextNode(t) { return new FakeText(t, this); }
  createDocumentFragment() { const f = new FakeElement('#fragment', this); f.isFragment = true; return f; }
  getElementById(id) { return this.documentElement.querySelector('#' + id); }
  querySelector(s) { return this.documentElement.querySelector(s); }
  querySelectorAll(s) { return this.documentElement.querySelectorAll(s); }
  getElementsByTagName(t) { return this.documentElement.querySelectorAll(t); }
  getElementsByClassName(c) { return this.documentElement.querySelectorAll('.' + c); }
  elementFromPoint() { return null; }
  hasFocus() { return true; }
  exitPointerLock() {}
}

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

/** Build the body tree from an HTML file: tags, ids, classes and attributes. Scripts and styles are skipped. */
export function mountHtml(doc, html) {
  const body = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '');
  const start = body.search(/<body\b[^>]*>/i);
  const src = start >= 0 ? body.slice(body.indexOf('>', start) + 1) : body;
  const stack = [doc.body];
  const re = /<\/?([a-zA-Z][\w-]*)([^>]*)>|([^<]+)/g;
  let m;
  while ((m = re.exec(src))) {
    const top = stack[stack.length - 1];
    if (m[3] !== undefined) { if (m[3].trim()) top._text += m[3].trim(); continue; }
    const tag = m[1].toLowerCase();
    if (m[0][1] === '/') { if (tag === 'body') break; for (let i = stack.length - 1; i > 0; i--) if (stack[i].tagName === tag.toUpperCase()) { stack.length = i; break; } continue; }
    const el = doc.createElement(tag);
    for (const a of m[2].matchAll(/([\w:-]+)(?:\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
      const v = a[3] ?? a[4] ?? a[5] ?? '';
      el.setAttribute(a[1], v);
      if (a[1] === 'hidden') el.hidden = true;
      if (a[1] === 'checked') el.checked = true;
      if (a[1] === 'disabled') el.disabled = true;
    }
    top.appendChild(el);
    if (tag === 'option' && el.hasAttribute('selected')) top.value = el.getAttribute('value');
    if (tag === 'select' && !el.value) el.value = '';
    if (!VOID.has(tag) && !m[2].trim().endsWith('/')) stack.push(el);
  }
  for (const sel of doc.querySelectorAll('select')) if (!sel.value && sel.options[0]) sel.value = sel.options[0].getAttribute('value') ?? '';
  doc.mounted.length = 0;
  return doc;
}

export class MemoryStorage {
  constructor() { this.map = new Map(); }
  get length() { return this.map.size; }
  key(i) { return [...this.map.keys()][i] ?? null; }
  getItem(k) { return this.map.has(k) ? this.map.get(k) : null; }
  setItem(k, v) { this.map.set(k, String(v)); }
  removeItem(k) { this.map.delete(k); }
  clear() { this.map.clear(); }
}

/**
 * Install document/window/navigator globals. Timers are virtual: nothing fires until the
 * test calls `advanceTimers(ms)`, so runs are deterministic.
 */
export function installDom({ search = '', html = 'index.html' } = {}) {
  const doc = new FakeDocument();
  if (html) mountHtml(doc, readFileSync(new URL('../../' + html, import.meta.url), 'utf8'));
  const timers = new Map();
  let nextId = 1;
  let now = 0;
  // A virtual performance clock: the game's only clock read is performance.now(), so it must
  // follow the fake timers (advanceTimers), not Node's real process uptime. Other members
  // delegate to the real object so code that touches marks/measures still works.
  const realPerformance = globalThis.performance;
  const virtualPerformance = {
    now: () => now,
    get timeOrigin() { return realPerformance?.timeOrigin ?? 0; },
    mark: (...args) => realPerformance?.mark?.(...args),
    measure: (...args) => realPerformance?.measure?.(...args),
    getEntriesByName: (...args) => realPerformance?.getEntriesByName?.(...args) ?? [],
    getEntriesByType: (...args) => realPerformance?.getEntriesByType?.(...args) ?? [],
    clearMarks: (...args) => realPerformance?.clearMarks?.(...args),
    clearMeasures: (...args) => realPerformance?.clearMeasures?.(...args),
    toJSON: () => ({ ...(realPerformance?.toJSON?.() ?? {}), now, timeOrigin: realPerformance?.timeOrigin ?? 0 }),
  };
  const win = new FakeTarget();
  const storage = new MemoryStorage();
  // Every localStorage touch made by app code is logged with the src/ file that made it.
  const storageAccess = [];
  const srcFile = () => {
    for (const line of (new Error().stack ?? '').split('\n').slice(2)) {
      const m = /\/src\/([^?:)\s]+\.ts)/.exec(line);
      if (m) return m[1];
    }
    return null;
  };
  const trackedStorage = new Proxy(storage, {
    get(t, key) {
      const v = Reflect.get(t, key, t);
      if (typeof key !== 'string') return v;
      const from = srcFile();
      if (typeof v !== 'function') {
        if (from) storageAccess.push({ from, op: key, key: null });
        return v;
      }
      return (...args) => {
        if (from) storageAccess.push({ from, op: key, key: args[0] ?? null });
        return v.apply(t, args);
      };
    },
  });
  Object.assign(win, {
    document: doc,
    localStorage: trackedStorage,
    innerWidth: 1280,
    innerHeight: 720,
    devicePixelRatio: 1,
    location: { search, href: 'http://localhost/' + search, hash: '', pathname: '/', protocol: 'http:', host: 'localhost', origin: 'http://localhost' },
    setTimeout: (fn, ms = 0, ...a) => { const id = nextId++; timers.set(id, { at: now + Math.max(0, ms), fn, a }); return id; },
    clearTimeout: (id) => { timers.delete(id); },
    setInterval: (fn, ms = 0) => { const id = nextId++; timers.set(id, { at: now + ms, fn, a: [], every: Math.max(1, ms) }); return id; },
    clearInterval: (id) => { timers.delete(id); },
    requestAnimationFrame: (fn) => win.setTimeout(() => fn(now), 16),
    cancelAnimationFrame: (id) => timers.delete(id),
    matchMedia: (q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }),
    getComputedStyle: (el) => el.style,
    scrollTo() {},
    focus() {},
    open() { return null; },
    isSecureContext: false,
    navigator: { userAgent: 'node-harness', language: 'en', languages: ['en'], maxTouchPoints: 0, getGamepads: () => [], vibrate: () => false },
    performance: virtualPerformance,
  });
  win.window = win;
  win.self = win;
  doc.defaultView = win;
  const advanceTimers = (ms) => {
    const end = now + ms;
    for (;;) {
      let pick = null;
      for (const [id, t] of timers) if (t.at <= end && (!pick || t.at < pick[1].at)) pick = [id, t];
      if (!pick) break;
      const [id, t] = pick;
      now = t.at;
      if (t.every) t.at += t.every; else timers.delete(id);
      t.fn(...t.a);
    }
    now = end;
  };
  const prev = {};
  const set = (k, v) => { prev[k] = Object.getOwnPropertyDescriptor(globalThis, k); Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true }); };
  set('window', win);
  set('document', doc);
  set('navigator', win.navigator);
  set('location', win.location);
  set('localStorage', trackedStorage);
  set('performance', virtualPerformance);
  for (const k of ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame', 'matchMedia', 'getComputedStyle', 'innerWidth', 'innerHeight', 'devicePixelRatio']) set(k, win[k]);
  set('HTMLElement', FakeElement);
  // Tag-specific element classes: `x instanceof HTMLInputElement` checks the tag name.
  const TAGS = { Canvas: 'CANVAS', Input: 'INPUT', Select: 'SELECT', Button: 'BUTTON', Style: 'STYLE', Div: 'DIV', Span: 'SPAN', Option: 'OPTION', TextArea: 'TEXTAREA', Label: 'LABEL', Image: 'IMG', Anchor: 'A', Dialog: 'DIALOG', Paragraph: 'P', Heading: 'H1' };
  for (const [name, tag] of Object.entries(TAGS)) {
    set('HTML' + name + 'Element', class extends FakeElement { static [Symbol.hasInstance](x) { return x instanceof FakeElement && (tag === 'H1' ? /^H[1-6]$/.test(x.tagName) : x.tagName === tag); } });
  }
  set('Element', FakeElement);
  set('Node', FakeElement);
  set('Event', FakeEvent);
  set('KeyboardEvent', FakeEvent);
  set('MouseEvent', FakeEvent);
  set('PointerEvent', FakeEvent);
  set('CustomEvent', FakeEvent);
  set('Image', class extends FakeElement {
    constructor(w = 32, h = 32) { super('img', doc); this.width = w; this.height = h; this.naturalWidth = w; this.naturalHeight = h; this.complete = true; }
    set src(v) { this._src = String(v); queueMicrotask(() => { this.onload?.(); this.dispatchEvent(new FakeEvent('load')); }); }
    get src() { return this._src ?? ''; }
    decode() { return Promise.resolve(); }
  });
  set('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  set('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} });
  // Restore every global this install replaced, newest first. The real performance object comes
  // back exactly as it was, so a later install starts from the same state.
  const teardown = () => {
    for (const k of Object.keys(prev).reverse()) {
      const desc = prev[k];
      if (desc) Object.defineProperty(globalThis, k, desc);
      else delete globalThis[k];
    }
  };
  return { window: win, document: doc, storage, storageAccess, advanceTimers, now: () => now, teardown };
}
