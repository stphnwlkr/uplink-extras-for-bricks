# Changelog

The 1.0.0 private release branched from 0.9.0-rc.3. The rc.4 through rc.6 builds were a separate development line. Popover returned in 1.1.1 and the Bricks Table of Contents returned in 1.1.2. The Gutenberg blocks introduced in rc.5 have not been merged into the 1.x line.

## 1.2.1

- Set the minimum WordPress version to 7.0 in the plugin header, readme, and GitHub updater metadata. The minimum PHP version remains 8.3; tested up to remains WordPress 7.2.
- Removed optional GitHub token handling. Updates now use public releases without site credentials.
- Removed named attribution from the current plugin header and documentation.

## 1.2.0

- Added WordPress admin update checks for GitHub releases and ZIP checksum verification.
- Updated the publication notice for public distribution. Downstream reuse terms are not documented.

## 1.1.4

- Added Bricks button size, style, outline, circle, typography, padding, border, radius, shadow, and normal, hover, focus, and active colors to Drawer Trigger in the main element panel. The drawer's built-in Close button uses the same element and controls.
- Matched the native Bricks Button icon picker and controls for icon typography, position, gap, and space between. Added an ACSS button mode that uses the site's enabled button styles and size classes and follows ACSS's Bricks Button UI setting by default.

## 1.1.3

- Enqueue Drawer CSS and JavaScript only when a Drawer element is rendered, instead of loading them on every Bricks page.
- Enqueue the shared Drawer CSS when a standalone Drawer Trigger or Drawer Snap Point is rendered. Popover and Table of Contents assets remain scoped to their elements.

## 1.1.2

- Restored the Bricks Table of Contents element and its CSS and JavaScript from 0.9.0-rc.6.
- Kept its responsive rail and mobile pill, heading filtering, nested numbering, scroll tracking, offsets, URL hash option, and Bricks style controls.
- Added Popover styling controls in the main Content panel for the trigger, panel, regions, and close button, with per-area CSS classes and selector guidance. Trigger controls include radius and hover, active, and focus background and text colors, plus an optional icon before or after the label. Its `upx-popover` base CSS now has usable fallbacks when Automatic.css tokens are absent.

## 1.1.1

- Added a native nestable Popover with editable header, content, and footer regions.

## 1.1.0

- Updated the drawer for Etch Drawer 1.2, including snap points that follow content resizing and the `refreshSnapPoints()` JavaScript method.
- Added first, last, and step-through snap actions to Drawer Trigger.
- Fixed nested drawer positioning at partial snaps and improved scroll locking and gesture handling.

## 1.0.0

- Prepared the first private-use release from the tested 0.9.0-rc.3 build.

## 0.9.0-rc.6

- Added the nestable Popover San Marino element with editable header, content, and footer regions.

## 0.9.0-rc.5

- Added native Gutenberg blocks for Table of Contents, Drawer, Drawer Trigger, and Drawer Snap Point, independent of Bricks.
- Preserved the Bricks elements and Drawer Trigger styling fix.

## 0.9.0-rc.4

- Added the Bricks Table of Contents element with responsive layouts, heading filtering, numbering, scroll tracking, offsets, URL hash updates, and style controls.
- Namespaced TOC classes under `upx-toc`, kept the `--toc-*` styling variables, and added builder and AJAX lifecycle handling.

## 0.9.0-rc.3

- Fixed Bricks Style panel controls on Drawer Trigger.

## 0.9.0-rc.2

- Namespaced rendered drawer classes and generated accessibility IDs under `upx-drawer`.

## 0.9.0-rc.1

- Raised the minimum PHP version to 8.3 and marked compatibility through WordPress 7.1.
- Added modal background isolation, focus handling, accessible fallbacks, duplicate drawer ID diagnostics, and snap point announcements.
- Moved panel, overlay, and drag handle controls into the Content tab.

## 0.1.0-dev

- Initial private development build of the Bricks drawer elements.
