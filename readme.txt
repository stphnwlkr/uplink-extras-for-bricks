=== Uplink Extras for Bricks ===
Contributors: uplink
Tags: bricks, drawer, offcanvas, modal, nestable
Requires at least: 6.5
Tested up to: 7.1
Requires PHP: 8.3
Stable tag: 1.1.1

Native nestable drawer elements for Bricks Builder.

== Description ==

Uplink Extras for Bricks adds Drawer Nestable, Drawer Trigger, and Drawer Snap Point elements to Bricks Builder.

The drawer interaction design and engine are based on Nick Arce's Drawers for Etch. Nick Arce has permitted private use of this Bricks adaptation. Redistribution is not permitted; this package is not offered for public distribution.

== Installation ==

1. Install and activate Bricks 2.3.12 or newer.
2. Upload the plugin ZIP through Plugins > Add Plugin > Upload Plugin.
3. Activate Uplink Extras for Bricks.
4. Find the elements under Uplink Extras in the Bricks element panel.

== Changelog ==

= 1.1.1 =

* Add a native nestable Popover with editable header, content, and footer regions.

= 1.1.0 =

* Updated drawer behavior for Nick Arce's Etch Drawer 1.2: snap points now follow content resizing and can be refreshed through the JavaScript API.
* Added first, last, and step-through snap actions to Drawer Trigger.
* Fixed nested drawer positioning at partial snaps and improved scroll locking and gesture handling.

= 1.0.0 =

* First private-use release based on the tested 0.9.0-rc.3 build.

= 0.9.0-rc.3 =

* Fixed Bricks Style-panel controls so they apply to the Drawer Trigger element itself.

= 0.9.0-rc.2 =

* Namespaced all rendered drawer classes and generated accessibility IDs under `upx-drawer`.
* Raised the minimum PHP version to 8.3 and marked compatibility through WordPress 7.1.
* Added modal background isolation and stronger focus handling.
* Added accessible fallbacks for empty trigger labels and missing target IDs.
* Moved Panel, Overlay, and Drag handle controls into the main Content controls.
* Added duplicate drawer ID diagnostics and improved snap-point announcements.
