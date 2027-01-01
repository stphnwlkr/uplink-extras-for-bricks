<?php
/**
 * Plugin Name: Uplink Extras for Bricks
 * Description: Native Bricks Builder enhancements. Drawer elements are based on Nick Arce's Drawers for Etch.
 * Version: 1.2.0
 * Requires at least: 6.5
 * Requires PHP: 8.3
 * Author: Uplink
 * Text Domain: uplink-extras-for-bricks
 * Update URI: https://github.com/stphnwlkr/uplink-extras-for-bricks
 */

namespace UplinkExtrasBricks;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const VERSION = '1.2.0';
const FILE    = __FILE__;
const DIR     = __DIR__;
const MIN_BRICKS_VERSION = '2.3.12';

require_once DIR . '/includes/github-updater.php';

function is_bricks_compatible() {
	return defined( 'BRICKS_VERSION' ) && version_compare( BRICKS_VERSION, MIN_BRICKS_VERSION, '>=' );
}

add_filter(
	'bricks/builder/i18n',
	static function ( $i18n ) {
		$i18n['uplink-extras'] = esc_html__( 'Uplink Extras', 'uplink-extras-for-bricks' );
		return $i18n;
	}
);

function asset_url( $relative_path ) {
	return plugin_dir_url( FILE ) . ltrim( $relative_path, '/' );
}

function enqueue_drawer_style() {
	$path = DIR . '/assets/css/drawer.css';
	wp_enqueue_style(
		'uplink-extras-for-bricks',
		asset_url( 'assets/css/drawer.css' ),
		[],
		file_exists( $path ) ? (string) filemtime( $path ) : VERSION
	);
}

function enqueue_drawer_script() {
	$path = DIR . '/assets/js/drawer.js';
	wp_enqueue_script(
		'uplink-extras-for-bricks',
		asset_url( 'assets/js/drawer.js' ),
		[],
		file_exists( $path ) ? (string) filemtime( $path ) : VERSION,
		true
	);
}

function enqueue_toc_assets() {
	$style_path  = DIR . '/assets/css/table-of-contents.css';
	$script_path = DIR . '/assets/js/table-of-contents.js';
	wp_enqueue_style(
		'uplink-table-of-contents',
		asset_url( 'assets/css/table-of-contents.css' ),
		[],
		file_exists( $style_path ) ? (string) filemtime( $style_path ) : VERSION
	);
	wp_enqueue_script(
		'uplink-table-of-contents',
		asset_url( 'assets/js/table-of-contents.js' ),
		[],
		file_exists( $script_path ) ? (string) filemtime( $script_path ) : VERSION,
		true
	);
}

function register_elements( $load = false ) {
	if ( ! is_bricks_compatible() ) {
		return;
	}

	$elements = [
		'uplink-popover'           => [ 'elements/class-popover.php', 'UplinkExtrasBricks\\Elements\\Popover' ],
		'uplink-popover-region'    => [ 'elements/class-popover-region.php', 'UplinkExtrasBricks\\Elements\\Popover_Region' ],
		'uplink-table-of-contents' => [ 'elements/class-table-of-contents.php', 'UplinkExtrasBricks\\Elements\\Table_Of_Contents' ],
		'uplink-drawer'            => [ 'elements/class-drawer.php', 'UplinkExtrasBricks\\Elements\\Drawer' ],
		'uplink-drawer-trigger'    => [ 'elements/class-drawer-trigger.php', 'UplinkExtrasBricks\\Elements\\Trigger' ],
		'uplink-drawer-snap-point' => [ 'elements/class-drawer-snap-point.php', 'UplinkExtrasBricks\\Elements\\Snap_Point' ],
	];

	foreach ( $elements as $name => [ $relative_path, $class_name ] ) {
		$path = DIR . '/includes/' . $relative_path;
		require_once $path;
		\Bricks\Elements::register_element( $path, $name, $class_name );

		// Bricks abilities inspect loaded metadata after the normal element pass.
		if ( $load && method_exists( '\\Bricks\\Elements', 'load_element' ) ) {
			\Bricks\Elements::load_element( $name );
		}
	}
}

// Bricks 2.4 builds element permissions during init, before load_elements/after.
add_filter(
	'bricks/builder/elements',
	static function ( $element_names ) {
		register_elements( false );
		return $element_names;
	},
	20
);

// Documented custom-element registration path and compatibility fallback.
add_action(
	'bricks/load_elements/after',
	static function () {
		register_elements( true );
	}
);

add_action(
	'admin_notices',
	static function () {
		if ( ! current_user_can( 'activate_plugins' ) || is_bricks_compatible() ) {
			return;
		}

		echo '<div class="notice notice-warning"><p>';
		if ( ! defined( 'BRICKS_VERSION' ) ) {
			echo esc_html__( 'Uplink Extras for Bricks requires the Bricks theme to be active.', 'uplink-extras-for-bricks' );
		} else {
			printf(
				/* translators: %s: Minimum supported Bricks version. */
				esc_html__( 'Uplink Extras for Bricks requires Bricks %s or newer.', 'uplink-extras-for-bricks' ),
				esc_html( MIN_BRICKS_VERSION )
			);
		}
		echo '</p></div>';
	}
);
