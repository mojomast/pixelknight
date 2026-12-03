// A FoeView stub in the shape of src/ports/foeview.ts (#113). The foe step (src/enemy.ts) writes
// only through this port, so behaviour suites can run with no renderer at all.
//
// Before #113 the step wrote `rig.mesh` / `rig.tint` directly and this shape was implicit in each
// suite's local `rig()` factory. Splitting the module moved those call sites here so there is one
// definition to keep in step with the port.

export function fakeFoeView() {
  const node = () => ({ visible: false, position: { y: 0, set() {} }, rotation: { y: 0 }, scale: { setScalar() {} } });
  const color = () => ({ value: { set() {} } });
  return {
    mesh: node(),
    lane: { mesh: node(), fill: { value: 0 }, color: color() },
    disc: { mesh: node(), progress: { value: 0 }, color: color() },
    walking: { value: 0 },
    alert: { value: 0 },
    flash: { value: 0 },
    scaleX: { value: 1 },
    scaleY: { value: 1 },
    tint: color(),
    emissive: color(),
    model: null,
  };
}
