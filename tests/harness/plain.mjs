// Test-only: runtime check that a value is plain data: primitives, arrays and plain objects
// all the way down. A function, class instance, Map, Set, Date or getter fails, which is
// what "holds data, not code" means for a content table.
export function plainDataProblems(value, path = 'value', seen = new Set()) {
  if (value === null || ['string', 'number', 'boolean'].includes(typeof value)) return [];
  if (typeof value !== 'object') return [path + ' is a ' + typeof value];
  if (seen.has(value)) return [];
  seen.add(value);
  const proto = Object.getPrototypeOf(value);
  if (!Array.isArray(value) && proto !== Object.prototype && proto !== null) return [path + ' is a ' + (proto?.constructor?.name ?? 'non-plain') + ' instance'];
  const out = [];
  for (const key of Object.keys(value)) {
    const d = Object.getOwnPropertyDescriptor(value, key);
    if (d.get || d.set) out.push(path + '.' + key + ' is an accessor');
    else out.push(...plainDataProblems(d.value, path + '.' + key, seen));
  }
  return out;
}
