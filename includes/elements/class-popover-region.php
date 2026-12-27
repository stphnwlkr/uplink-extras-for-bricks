<?php

namespace UplinkExtrasBricks\Elements;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Popover_Region extends \Bricks\Element {
	public $category     = 'uplink-extras';
	public $name         = 'uplink-popover-region';
	public $icon         = 'ti-layout-width-full';
	public $nestable     = true;

	public function get_label() {
		return esc_html__( 'Popover Region', 'uplink-extras-for-bricks' );
	}

	public function set_controls() {
		$this->controls['region'] = [
			'label'   => esc_html__( 'Region', 'uplink-extras-for-bricks' ),
			'type'    => 'select',
			'options' => [
				'header'  => esc_html__( 'Header', 'uplink-extras-for-bricks' ),
				'content' => esc_html__( 'Content', 'uplink-extras-for-bricks' ),
				'footer'  => esc_html__( 'Footer', 'uplink-extras-for-bricks' ),
			],
			'default' => 'content',
		];
	}

	public function render() {
		$region = $this->settings['region'] ?? 'content';
		$region = in_array( $region, [ 'header', 'footer' ], true ) ? $region : 'content';
		$this->set_attribute( '_root', 'class', 'upx-popover__' . $region );
		$output = '<div ' . $this->render_attributes( '_root' ) . '>' . \Bricks\Frontend::render_children( $this ) . '</div>';
		echo $output; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Bricks attributes and children.
	}
}
