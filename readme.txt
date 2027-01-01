=== Uplink Extras for Bricks ===
Contributors: uplink
Tags: bricks, drawer, popover, table of contents, nestable
Requires at least: 7.0
Tested up to: 7.2
Requires PHP: 8.3
Stable tag: 1.2.1

Drawer, popover, and table of contents elements for Bricks Builder.

== Description ==

Uplink Extras for Bricks adds Drawer Nestable, Drawer Trigger, Drawer Snap Point, Popover, Popover Region, and Table of Contents elements to Bricks Builder.

The plugin is distributed through GitHub releases. Terms for downstream reuse have not been documented.

== Installation ==

1. Install and activate Bricks 2.3.12 or newer.
2. Upload the plugin ZIP through Plugins > Add Plugin > Upload Plugin.
3. Activate Uplink Extras for Bricks.
4. Find the elements under Uplink Extras in the Bricks element panel.

== Changelog ==

The 1.0.0 private release was based on 0.9.0-rc.3. Work in rc.4 through rc.6 was developed on a separate release line; later entries below say which features returned. The Gutenberg blocks added in rc.5 are not part of 1.2.1.

= 1.2.1 =

* Set the minimum WordPress version to 7.0. Keep the minimum PHP version at 8.3 and tested WordPress version at 7.2.
* Use public GitHub releases for updates without site credentials.
* Remove named attribution from the current plugin description and documentation.

= 1.2.0 =

* Add GitHub release updates through the WordPress Plugins screen. Downloads are verified against the published ZIP checksum.

= 1.1.4 =

* Add native button size, style, outline, circle, typography, spacing, border, shadow, and normal/hover/focus/active color controls to Drawer Trigger and its built-in Close button.
* Match the native Bricks Button icon picker and icon typography, position, gap, and space-between controls. The ACSS button mode uses enabled styles and sizes and follows ACSS's Bricks Button UI setting by default.

= 1.1.3 =

* Load Drawer CSS and JavaScript only when a Drawer element renders. Drawer Trigger and Drawer Snap Point load the shared CSS when used independently.
* Keep Popover CSS and Table of Contents CSS and JavaScript scoped to their own rendered elements.

= 1.1.2 =

* Restore the Bricks Table of Contents element and its CSS and JavaScript from 0.9.0-rc.6, including responsive rail and pill modes, heading filtering, scroll tracking, and styling controls.
* Add Popover styling controls in the main Content panel, including trigger radius, hover, active, and focus colors, and an optional trigger icon, plus per-area CSS classes and selector guidance and base CSS fallbacks for sites without Automatic.css tokens.

= 1.1.1 =

* Add a native nestable Popover with editable header, content, and footer regions.

= 1.1.0 =

* Updated drawer behavior: snap points now follow content resizing and can be refreshed through the JavaScript API.
* Added first, last, and step-through snap actions to Drawer Trigger.
* Fixed nested drawer positioning at partial snaps and improved scroll locking and gesture handling.

= 1.0.0 =

* First private-use release based on the tested 0.9.0-rc.3 build.

= 0.9.0-rc.6 =

* Added the nestable Popover San Marino element with editable header, content, and footer regions.

= 0.9.0-rc.5 =

* Added native Gutenberg blocks for Table of Contents, Drawer, Drawer Trigger, and Drawer Snap Point, independent of Bricks.
* Preserved the Bricks elements and Drawer Trigger styling fix.

= 0.9.0-rc.4 =

* Added the Bricks Table of Contents element with responsive rail and pill layouts, heading filtering, nested numbering, scroll tracking, offsets, URL hash updates, and style controls.
* Namespaced TOC classes under `upx-toc`, kept the `--toc-*` styling variables, and added lifecycle handling for builder and AJAX replacement.

= 0.9.0-rc.3 =

* Fixed Bricks Style-panel controls so they apply to the Drawer Trigger element itself.

= 0.9.0-rc.2 =

* Namespaced all rendered drawer classes and generated accessibility IDs under `upx-drawer`.

= 0.9.0-rc.1 =

* Raised the minimum PHP version to 8.3 and marked compatibility through WordPress 7.1.
* Added modal background isolation and stronger focus handling.
* Added accessible fallbacks for empty trigger labels and missing target IDs.
* Moved Panel, Overlay, and Drag handle controls into the main Content controls.
* Added duplicate drawer ID diagnostics and improved snap-point announcements.

= 0.1.0-dev =

* Initial private development build of the Bricks drawer elements.
