<?php

namespace UplinkExtrasBricks\Elements;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Snap_Point extends \Bricks\Element {
	public $category     = 'uplink-extras';
	public $name         = 'uplink-drawer-snap-point';
	public $icon         = 'ti-layout-line-solid';
	public $css_selector = '.upx-drawer-snap-point';
	public $nestable     = true;
	public $tag          = 'div';

	public function get_label() {
		return esc_html__( 'Drawer Snap Point', 'uplink-extras-for-bricks' );
	}

	public function get_keywords() {
		return [ 'drawer', 'snap', 'stop', 'sheet', 'nestable' ];
	}

	public function enqueue_scripts() {
		\UplinkExtrasBricks\enqueue_drawer_style();
	}

	public function set_controls() {
		$this->controls['edge'] = [
			'label'       => esc_html__( 'Measured edge', 'uplink-extras-for-bricks' ),
			'type'        => 'select',
			'options'     => [
				'bottom' => esc_html__( 'Bottom of this element', 'uplink-extras-for-bricks' ),
				'top'    => esc_html__( 'Top of this element', 'uplink-extras-for-bricks' ),
			],
			'default'     => 'bottom',
			'inline'      => true,
			'description' => esc_html__( 'Snap points work on drawers that open from the top or bottom.', 'uplink-extras-for-bricks' ),
			'rerender'    => true,
		];
	}

	public function get_nestable_children() {
		return [
			[
				'name'     => 'text-basic',
				'settings' => [
					'text' => esc_html__( 'Snap point content', 'uplink-extras-for-bricks' ),
				],
			],
		];
	}

	public function render() {
		$edge = ( $this->settings['edge'] ?? 'bottom' ) === 'top' ? 'top' : 'bottom';
		$this->set_attribute( '_root', 'class', 'upx-drawer-snap-point' );
		$this->set_attribute( '_root', 'data-snap-point', $edge );

		$output  = "<{$this->tag} {$this->render_attributes( '_root' )}>";
		$output .= \Bricks\Frontend::render_children( $this );
		$output .= "</{$this->tag}>";

		echo $output; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Bricks-rendered children and escaped attributes.
	}
}
