<?php

namespace UplinkExtrasBricks\Elements;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Popover extends \Bricks\Element {
	public $category     = 'uplink-extras';
	public $name         = 'uplink-popover';
	public $icon         = 'ti-layout-menu-v';
	public $css_selector = '.upx-popover';
	public $nestable     = true;

	public function get_label() {
		return esc_html__( 'Popover San Marino', 'uplink-extras-for-bricks' );
	}

	public function get_keywords() {
		return [ 'popover', 'filters', 'panel', 'san marino' ];
	}

	public function set_control_groups() {
		$this->control_groups['popover_trigger_style'] = [ 'title' => esc_html__( 'Trigger', 'uplink-extras-for-bricks' ), 'tab' => 'style' ];
		$this->control_groups['popover_panel_style'] = [ 'title' => esc_html__( 'Panel', 'uplink-extras-for-bricks' ), 'tab' => 'style' ];
		$this->control_groups['popover_close_style'] = [ 'title' => esc_html__( 'Close button', 'uplink-extras-for-bricks' ), 'tab' => 'style' ];
	}

	public function set_controls() {
		$this->controls['triggerLabel'] = [
			'label'   => esc_html__( 'Trigger label', 'uplink-extras-for-bricks' ),
			'type'    => 'text',
			'default' => esc_html__( 'Open popover', 'uplink-extras-for-bricks' ),
		];
		$this->controls['panelLabel'] = [
			'label'   => esc_html__( 'Accessible panel name', 'uplink-extras-for-bricks' ),
			'type'    => 'text',
			'default' => esc_html__( 'Popover', 'uplink-extras-for-bricks' ),
		];
		$this->controls['closeLabel'] = [
			'label'   => esc_html__( 'Accessible close label', 'uplink-extras-for-bricks' ),
			'type'    => 'text',
			'default' => esc_html__( 'Close popover', 'uplink-extras-for-bricks' ),
		];
		$this->controls['placement'] = [
			'label'   => esc_html__( 'Placement', 'uplink-extras-for-bricks' ),
			'type'    => 'select',
			'options' => [
				'adaptive' => esc_html__( 'Adaptive', 'uplink-extras-for-bricks' ),
				'above'    => esc_html__( 'Above', 'uplink-extras-for-bricks' ),
				'below'    => esc_html__( 'Below', 'uplink-extras-for-bricks' ),
			],
			'default' => 'adaptive',
		];
		$this->controls['dismissal'] = [
			'label'   => esc_html__( 'Dismissal', 'uplink-extras-for-bricks' ),
			'type'    => 'select',
			'options' => [
				'auto'   => esc_html__( 'Click outside or press Escape', 'uplink-extras-for-bricks' ),
				'manual' => esc_html__( 'Close button only', 'uplink-extras-for-bricks' ),
			],
			'default' => 'auto',
		];
		$this->controls['showInBuilder'] = [
			'label'    => esc_html__( 'Show panel in Builder', 'uplink-extras-for-bricks' ),
			'type'     => 'checkbox',
			'default'  => true,
			'rerender' => true,
		];
		$style_controls = [
			'triggerBackground' => [ 'popover_trigger_style', 'Trigger background', 'color', '--upx-popover-trigger-bg' ],
			'triggerColor'      => [ 'popover_trigger_style', 'Trigger text', 'color', '--upx-popover-trigger-color' ],
			'triggerBorder'     => [ 'popover_trigger_style', 'Trigger border', 'color', '--upx-popover-trigger-border' ],
			'panelBackground'   => [ 'popover_panel_style', 'Panel background', 'color', '--upx-popover-panel-bg' ],
			'panelColor'        => [ 'popover_panel_style', 'Panel text', 'color', '--upx-popover-panel-color' ],
			'panelBorder'       => [ 'popover_panel_style', 'Panel border', 'color', '--upx-popover-panel-border' ],
			'panelWidth'        => [ 'popover_panel_style', 'Panel width', 'number', '--upx-popover-panel-width' ],
			'panelRadius'       => [ 'popover_panel_style', 'Panel radius', 'number', '--upx-popover-panel-radius' ],
			'regionPadding'     => [ 'popover_panel_style', 'Region padding', 'number', '--upx-popover-region-padding' ],
			'closeBackground'   => [ 'popover_close_style', 'Close background', 'color', '--upx-popover-close-bg' ],
			'closeColor'        => [ 'popover_close_style', 'Close icon', 'color', '--upx-popover-close-color' ],
		];
		foreach ( $style_controls as $key => [ $group, $label, $type, $property ] ) {
			$this->controls[ $key ] = [
				'group' => $group,
				'label' => esc_html__( $label, 'uplink-extras-for-bricks' ),
				'type'  => $type,
				'css'   => [ [ 'property' => $property, 'selector' => '' ] ],
			];
			if ( 'number' === $type ) {
				$this->controls[ $key ]['units'] = true;
			}
		}
	}

	public function get_nestable_children() {
		return [
			[
				'name'     => 'uplink-popover-region',
				'label'    => esc_html__( 'Header', 'uplink-extras-for-bricks' ),
				'settings' => [ 'region' => 'header' ],
				'children' => [
					[
						'name'     => 'heading',
						'settings' => [
							'tag'  => 'h3',
							'text' => esc_html__( 'Popover heading', 'uplink-extras-for-bricks' ),
						],
					],
				],
			],
			[
				'name'     => 'uplink-popover-region',
				'label'    => esc_html__( 'Content', 'uplink-extras-for-bricks' ),
				'settings' => [ 'region' => 'content' ],
			],
			[
				'name'     => 'uplink-popover-region',
				'label'    => esc_html__( 'Footer', 'uplink-extras-for-bricks' ),
				'settings' => [ 'region' => 'footer' ],
			],
		];
	}

	public function enqueue_scripts() {
		wp_enqueue_style(
			'uplink-popover',
			\UplinkExtrasBricks\asset_url( 'assets/css/popover.css' ),
			[],
			\UplinkExtrasBricks\VERSION
		);
	}

	public function render() {
		$settings   = $this->settings;
		$placement  = $settings['placement'] ?? 'adaptive';
		$placement  = in_array( $placement, [ 'above', 'below' ], true ) ? $placement : 'adaptive';
		$dismissal  = ( $settings['dismissal'] ?? '' ) === 'manual' ? 'manual' : 'auto';
		$is_builder = ( function_exists( 'bricks_is_builder' ) && bricks_is_builder() ) || ( function_exists( 'bricks_is_builder_call' ) && bricks_is_builder_call() );
		$preview    = $is_builder && ! empty( $settings['showInBuilder'] ?? true );
		$panel_id   = wp_unique_id( 'upx-popover-' . sanitize_key( $this->id ) . '-' );
		$trigger    = $this->render_dynamic_data( $settings['triggerLabel'] ?? __( 'Open popover', 'uplink-extras-for-bricks' ) );
		$label      = $this->render_dynamic_data( $settings['panelLabel'] ?? __( 'Popover', 'uplink-extras-for-bricks' ) );
		$close      = $this->render_dynamic_data( $settings['closeLabel'] ?? __( 'Close popover', 'uplink-extras-for-bricks' ) );

		$this->set_attribute( '_root', 'class', 'upx-popover' );
		$this->set_attribute( 'trigger', 'class', 'upx-popover__trigger' );
		$this->set_attribute( 'trigger', 'type', 'button' );
		$this->set_attribute( 'panel', 'class', [ 'upx-popover__panel', 'upx-popover__panel--' . $placement ] );
		$this->set_attribute( 'panel', 'id', $panel_id );
		$this->set_attribute( 'panel', 'role', 'dialog' );
		$this->set_attribute( 'panel', 'aria-label', $label ?: __( 'Popover', 'uplink-extras-for-bricks' ) );

		if ( $preview ) {
			$this->set_attribute( 'panel', 'class', 'upx-popover__panel--preview' );
			$this->set_attribute( 'trigger', 'disabled', '' );
		} else {
			$this->set_attribute( 'trigger', 'aria-haspopup', 'dialog' );
			$this->set_attribute( 'trigger', 'popovertarget', $panel_id );
			$this->set_attribute( 'panel', 'popover', $dismissal );
			$this->set_attribute( 'close', 'class', 'upx-popover__close' );
			$this->set_attribute( 'close', 'type', 'button' );
			$this->set_attribute( 'close', 'aria-label', $close ?: __( 'Close popover', 'uplink-extras-for-bricks' ) );
			$this->set_attribute( 'close', 'popovertarget', $panel_id );
			$this->set_attribute( 'close', 'popovertargetaction', 'hide' );
		}

		$output  = '<div ' . $this->render_attributes( '_root' ) . '>';
		$output .= '<button ' . $this->render_attributes( 'trigger' ) . '>' . esc_html( $trigger ?: __( 'Open popover', 'uplink-extras-for-bricks' ) ) . '</button>';
		$output .= '<div ' . $this->render_attributes( 'panel' ) . '>';
		if ( ! $preview ) {
			$output .= '<div class="upx-popover__actions"><button ' . $this->render_attributes( 'close' ) . '><span aria-hidden="true">×</span></button></div>';
		}
		$output .= \Bricks\Frontend::render_children( $this );
		$output .= '</div></div>';

		echo $output; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Bricks attributes and children.
	}
}
