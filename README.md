# Uplink Extras for Bricks

Native Bricks Builder enhancements developed by Uplink.

Version 1.1.0 requires WordPress 6.5 or newer, PHP 8.3 or newer, and Bricks 2.3.12 or newer. The original RC was tested through WordPress 7.1 with Bricks 2.3.12.

Nick Arce has permitted private use of this adaptation, but has not permitted redistribution. Keep the source repository and release ZIP private. Do not publish this plugin to WordPress.org or distribute it publicly.

## Drawer elements

Drawer Nestable, Drawer Trigger, and Drawer Snap Point are a Bricks-native adaptation of **Nick Arce's Drawers for Etch**. The original interaction design and drawer engine are credited to Nick Arce.

## JavaScript API

Drawers initialize automatically. The [documented JavaScript API](https://docs.nickarce.com/etch-drawer/customization/javascript-api) is available through the global `window.Drawer` constructor and on each initialized drawer by selecting its Drawer ID:

```js
const drawer = document.querySelector('#my-drawer')._drawer;

drawer.open();
drawer.close();
drawer.close(0.2);
drawer.destroy();
drawer.refreshSnapPoints(); // Recalculate stops after dynamic content changes.
```

The compatibility surface includes:

- Methods: `open()`, `close()`, `close(duration)`, and `destroy()`.
- State: `isOpen` and `isDragging`.
- Options: `dismissible`, `direction`, `passive`, `noDrag`, `handleOnly`, `nested`, `scrollLockTimeout`, and `closeThreshold`.
- Bubbling events: `drawer:open`, `drawer:close`, `drawer:drag`, and `drawer:release`. Drag events include `event` and `percentage`; release events include `event` and `snappedBack`.
- Deprecated callbacks: `onOpen`, `onClose`, `onDrag`, and `onRelease`.
- Static initialization: `Drawer.init()` initializes drawers added to the page after load.

Passing either the Bricks wrapper or the visible panel/Drawer ID to `new Drawer()` returns the existing initialized instance when one is already present.

Drawer Trigger supports next, previous, first, last, and step-through snap actions. Step-through returns to the first snap after the last; it does not close the drawer.
