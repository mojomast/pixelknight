// Test-only call recorder shared by the spy wrappers and the fakes.
// Every record is { mod, name, args }: a function call is `name`, a constructor is `new Name`,
// an instance or static method is `Name.method`. To keep long runs small, each mod/name keeps its first
// 40 and its latest 40 records plus a total count.
const KEEP = 40;
const store = (globalThis.__harnessCallStore ??= new Map());

export function record(mod, name, args) {
  const key = mod + '\u0000' + name;
  let e = store.get(key);
  if (!e) store.set(key, (e = { mod, name, count: 0, first: [], last: [] }));
  e.count += 1;
  const rec = { mod, name, args };
  if (e.first.length < KEEP) e.first.push(rec);
  else { e.last.push(rec); if (e.last.length > KEEP) e.last.shift(); }
}

/** Records (first and latest) whose name matches, optionally limited to one module. */
export function called(name, mod) {
  const out = [];
  for (const e of store.values()) if (e.name === name && (mod === undefined || e.mod === mod)) out.push(...e.first, ...e.last);
  return out;
}

/** How many times a name was recorded in total. */
export function count(name, mod) {
  let n = 0;
  for (const e of store.values()) if (e.name === name && (mod === undefined || e.mod === mod)) n += e.count;
  return n;
}

/** Every distinct name recorded for a module (or all modules). */
export function names(mod) {
  return [...new Set([...store.values()].filter((e) => mod === undefined || e.mod === mod).map((e) => e.name))].sort();
}

export function resetCalls() {
  store.clear();
}

// Classes that stand behind an engine port; their instances log member use.
const TRACK_MEMBERS = new Set(['Input']);

const isClass = (v) => typeof v === 'function' && /^class\b/.test(Function.prototype.toString.call(v));

export function spy(mod, name, value) {
  if (isClass(value)) {
    const Spied = class extends value {
      constructor(...args) {
        super(...args);
        record(mod, 'new ' + name, args);
        // Port-backed instances also log which members the game touches (`Name#member`).
        // Methods are bound to the real instance so the class's own reads are not counted.
        if (TRACK_MEMBERS.has(name)) {
          const self = this;
          return new Proxy(self, {
            get(t, key) {
              if (typeof key === 'string') record(mod, name + '#' + key, []);
              const v = Reflect.get(t, key, t);
              return typeof v === 'function' ? v.bind(t) : v;
            },
            set(t, key, v) {
              if (typeof key === 'string') record(mod, name + '#' + key, [v]);
              return Reflect.set(t, key, v, t);
            },
          });
        }
      }
    };
    Object.defineProperty(Spied, 'name', { value: name });
    for (const key of Object.getOwnPropertyNames(value.prototype)) {
      if (key === 'constructor') continue;
      const d = Object.getOwnPropertyDescriptor(value.prototype, key);
      if (typeof d.value !== 'function') continue;
      Object.defineProperty(Spied.prototype, key, {
        configurable: true,
        writable: true,
        value: function (...args) {
          record(mod, name + '.' + key, args);
          return d.value.apply(this, args);
        },
      });
    }
    for (const key of Object.getOwnPropertyNames(value)) {
      if (['length', 'name', 'prototype'].includes(key)) continue;
      const d = Object.getOwnPropertyDescriptor(value, key);
      if (typeof d.value !== 'function') continue;
      Object.defineProperty(Spied, key, {
        configurable: true,
        writable: true,
        value: function (...args) {
          record(mod, name + '.' + key, args);
          return d.value.apply(this, args);
        },
      });
    }
    return Spied;
  }
  if (typeof value === 'function') {
    const wrapped = function (...args) {
      record(mod, name, args);
      return new.target ? new value(...args) : value.apply(this, args);
    };
    Object.defineProperty(wrapped, 'name', { value: name });
    return wrapped;
  }
  return value;
}
