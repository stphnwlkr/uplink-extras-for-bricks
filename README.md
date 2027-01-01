# Uplink Extras for Bricks

Native Bricks Builder enhancements developed by Uplink.

See [the changelog](CHANGELOG.md) for the release history and the separate RC line.

Version 1.2.0 requires WordPress 6.5 or newer, PHP 8.3 or newer, and Bricks 2.3.12 or newer. This release was tested on WordPress 7.2; the original RC was tested through WordPress 7.1 with Bricks 2.3.12.

This adaptation is published with Nick Arce's permission. Terms for downstream reuse have not been documented. It is not published to WordPress.org.

## WordPress admin updates

Version 1.2.0 checks the latest GitHub release through the normal WordPress plugin update system. Public releases need no token. WordPress shows new stable releases in Plugins and Updates, and downloads are checked against the release asset's SHA-256 digest. Automatic updates remain disabled by default.

If the repository is private, define `UPLINK_EXTRAS_GITHUB_TOKEN` in `wp-config.php` using a fine-grained GitHub personal access token restricted to this repository with **Contents: read** access:

```php
define( 'UPLINK_EXTRAS_GITHUB_TOKEN', 'your-token-here' );
```

Keep any token out of the plugin directory and backups that may be shared. A private repository without a configured token cannot provide update metadata to the site.

## Drawer elements

Drawer Nestable, Drawer Trigger, and Drawer Snap Point are a Bricks-native adaptation of **Nick Arce's Drawers for Etch**. The original interaction design and drawer engine are credited to Nick Arce.

Drawer Trigger includes the native Bricks icon picker and button appearance controls in its main Content panel. The drawer's default Close button is a Drawer Trigger with its action set to Close, so it has the same controls. On sites with Automatic.css, choose an enabled ACSS style and size in Button styling. When ACSS's “Use Bricks UI for Buttons” setting is on, the Trigger uses ACSS automatically and hides the Button system selector.

## Other elements

Popover and Popover Region create a nestable popover with editable header, content, and footer regions. Table of Contents builds a heading outline from a content selector, with a rail on desktop and an optional pill and sheet on mobile. The TOC element and its assets were restored from the 0.9.0-rc.6 build.

The Popover has a base `upx-popover` class with usable styles even without Automatic.css. Its main Content panel has styling groups and optional CSS class fields for the trigger, panel, and close button. Trigger controls include radius, hover, active, and focus background and text colors, and an optional icon before or after the label. For custom CSS in the element's Style > CSS field, use `%root% .upx-popover__trigger`, `%root% .upx-popover__panel`, and `%root% .upx-popover__close`. Header, Content, and Footer are separate Popover Region elements, so you can style them directly in Bricks or assign each its own class.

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
