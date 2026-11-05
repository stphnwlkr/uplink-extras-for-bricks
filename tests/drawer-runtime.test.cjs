const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const frames = new Map();
let nextFrame = 1;
const context = {
  window: { innerHeight: 800, innerWidth: 1200 },
  document: { readyState: 'loading', addEventListener() {} },
  performance: { now: () => 1000 },
  requestAnimationFrame(callback) {
    const id = nextFrame++;
    frames.set(id, callback);
    return id;
  },
  cancelAnimationFrame(id) { frames.delete(id); },
  setTimeout() { return 1; },
  clearTimeout() {},
  CSS: { supports: () => true },
  getComputedStyle: () => ({ scrollbarGutter: 'auto' }),
  console: { warn() {} },
};
vm.runInNewContext(
  fs.readFileSync(path.join(__dirname, '../assets/js/drawer.js'), 'utf8'),
  context,
);
const Drawer = context.window.Drawer;

function snapButton(direction) {
  const attributes = {};
  return {
    dataset: { snapTo: direction },
    attributes,
    setAttribute(name, value) { attributes[name] = value; },
    removeAttribute(name) { delete attributes[name]; },
  };
}

{
  const drawer = new Drawer(null);
  const visited = [];
  drawer.isOpen = true;
  drawer._hasSnapPoints = true;
  drawer._snapPoints = [100, 200, 300];
  drawer._activeSnapIndex = 1;
  drawer._animateToSnap = (index) => {
    visited.push(index);
    drawer._activeSnapIndex = index;
  };
  for (const direction of ['first', 'last', 'toggle', 'toggle', 'previous', 'next']) {
    drawer._onSnapButtonClick({ currentTarget: snapButton(direction) });
  }
  assert.deepEqual(visited, [0, 2, 0, 1, 0, 1]);

  const buttons = ['first', 'last', 'toggle'].map(snapButton);
  drawer._snapButtons = buttons;
  drawer._activeSnapIndex = 2;
  drawer._updateSnapButtons();
  assert.equal(buttons[0].attributes['aria-disabled'], 'false');
  assert.equal(buttons[1].attributes['aria-disabled'], 'true');
  assert.equal(buttons[2].attributes['aria-expanded'], 'true');
  drawer._teardownSnapButtons();
  assert.equal(buttons[2].attributes['aria-expanded'], undefined);
}

{
  const drawer = new Drawer(null);
  const own = {
    dataset: { snapPoint: 'bottom' },
    getBoundingClientRect: () => ({ top: 130, height: 20 }),
    closest: () => drawer.drawerEl,
  };
  const nested = {
    dataset: { snapPoint: 'bottom' },
    getBoundingClientRect: () => ({ top: 180, height: 20 }),
    closest: () => ({}),
  };
  drawer._isVertical = true;
  drawer.drawerHeight = 300;
  drawer.drawerEl = { querySelectorAll: () => [own, nested] };
  drawer._bodyEl = { scrollTop: 40, contains: (el) => el === own };
  drawer._collectSnapPoints({ top: 100 });
  assert.deepEqual(Array.from(drawer._snapPoints), [90, 300]);
}

{
  const drawer = new Drawer(null);
  const positioned = [];
  drawer._initialized = true;
  drawer.isOpen = true;
  drawer._isVertical = true;
  drawer._isInBuilder = false;
  drawer._hasSnapPoints = true;
  drawer._snapPoints = [100, 300];
  drawer._activeSnapIndex = 1;
  drawer.drawerHeight = 300;
  drawer.openTime = 0;
  drawer._duration = 0.5;
  drawer._observeSnapContent = () => {};
  drawer.drawerEl = {
    style: { transition: '' },
    getBoundingClientRect: () => ({ height: 400 }),
    offsetHeight: 400,
  };
  drawer._collectSnapPoints = () => {
    drawer._snapPoints = [150, 400];
    drawer._hasSnapPoints = true;
  };
  drawer._positionAtSnap = (index) => positioned.push(index);
  drawer.refreshSnapPoints();
  assert.deepEqual(positioned, [1], 'the top snap remains the top after growth');
  drawer._activeSnapIndex = 0;
  drawer._snapPoints = [100, 300];
  drawer.drawerHeight = 300;
  drawer.refreshSnapPoints();
  assert.deepEqual(positioned, [1, 0], 'a lower snap stays nearest its old height');
}

{
  const child = new Drawer(null);
  child._duration = 0.5;
  child._easing = 'ease';
  const parent = {
    drawerEl: { style: {} },
    _isVertical: true,
    _dirMult: 1,
    _restingTranslate: () => 300,
  };
  child._onNestedOpenChange(parent, true);
  assert.match(parent.drawerEl.style.transform, /284px/);
  assert.match(parent.drawerEl.style.transform, /scale\(0\.98\)/);
}

{
  const drawer = new Drawer(null);
  drawer._initialized = true;
  drawer.isOpen = true;
  drawer._isVertical = true;
  drawer._snapPoints = [100, 300];
  drawer._hasSnapPoints = true;
  drawer._activeSnapIndex = 0;
  drawer._observeSnapContent = () => {};
  drawer._positionAtSnap = () => {};
  drawer._collectSnapPoints = () => {};
  drawer.drawerEl = { style: {}, getBoundingClientRect: () => ({ height: 300 }) };
  Drawer._openStack = [drawer];
  drawer.isDragging = true;
  drawer._queueSnapRefresh();
  for (const callback of frames.values()) callback();
  frames.clear();
  assert.equal(drawer._snapRefreshPending, true);
  drawer.isDragging = false;
  let refreshed = 0;
  drawer.refreshSnapPoints = () => refreshed++;
  drawer._flushSnapRefresh();
  for (const callback of frames.values()) callback();
  frames.clear();
  assert.equal(refreshed, 1, 'a refresh deferred during drag runs after release');
}

{
  const drawer = new Drawer(null);
  const bodyStyle = {
    setProperty(name, value) { this[name] = value; },
    removeProperty(name) { delete this[name]; },
  };
  const rootStyle = { scrollbarGutter: '' };
  context.document.body = { style: bodyStyle };
  context.document.documentElement = {
    style: rootStyle,
    scrollHeight: 1600,
    clientHeight: 800,
    clientWidth: 1180,
  };
  context.window.scrollTo = () => {};
  context.window.scrollX = 0;
  context.window.scrollY = 0;
  Drawer._installPreventScroll = () => {};
  Drawer._uninstallPreventScroll = () => {};
  drawer._lockScroll();
  assert.equal(rootStyle.scrollbarGutter, 'stable');
  assert.equal(bodyStyle.paddingRight, undefined);
  drawer._unlockScroll();
  assert.equal(rootStyle.scrollbarGutter, '');
  assert.equal(Drawer._lockStrategy, 'none');
}

console.log('Drawer runtime checks passed');
