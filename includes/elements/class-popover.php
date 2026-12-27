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
		$this->control_groups['popover_trigger_style'] = [ 'title' => esc_html__( 'Trigger styling', 'uplink-extras-for-bricks' ), 'tab' => 'content' ];
		$this->control_groups['popover_panel_style'] = [ 'title' => esc_html__( 'Panel styling', 'uplink-extras-for-bricks' ), 'tab' => 'content' ];
		$this->control_groups['popover_close_style'] = [ 'title' => esc_html__( 'Close button styling', 'uplink-extras-for-bricks' ), 'tab' => 'content' ];
		$this->control_groups['popover_css'] = [ 'title' => esc_html__( 'Custom CSS selectors', 'uplink-extras-for-bricks' ), 'tab' => 'content' ];
	}

	public function set_controls() {
		$this->controls['triggerLabel'] = [
			'label'   => esc_html__( 'Trigger label', 'uplink-extras-for-bricks' ),
			'type'    => 'text',
			'default' => esc_html__( 'Open popover', 'uplink-extras-for-bricks' ),
		];
		$this->controls['triggerIcon'] = [
			'label' => esc_html__( 'Trigger icon', 'uplink-extras-for-bricks' ),
			'type'  => 'icon',
		];
		$this->controls['triggerIconPosition'] = [
			'label'    => esc_html__( 'Icon position', 'uplink-extras-for-bricks' ),
			'type'     => 'select',
			'options'  => [
				'left'  => esc_html__( 'Before label', 'uplink-extras-for-bricks' ),
				'right' => esc_html__( 'After label', 'uplink-extras-for-bricks' ),
			],
			'default'  => 'left',
			'inline'   => true,
			'required' => [ 'triggerIcon', '!=', '' ],
		];
		$this->controls['triggerIconGap'] = [
			'label'    => esc_html__( 'Icon gap', 'uplink-extras-for-bricks' ),
			'type'     => 'number',
			'units'    => true,
			'css'      => [ [ 'property' => '--upx-popover-trigger-icon-gap', 'selector' => '' ] ],
			'required' => [ 'triggerIcon', '!=', '' ],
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
			'triggerBackground' => [ 'popover_trigger_style', esc_html__( 'Trigger background', 'uplink-extras-for-bricks' ), 'color', '--upx-popover-trigger-bg' ],
			'triggerColor'      => [ 'popover_trigger_style', esc_html__( 'Trigger text', 'uplink-extras-for-bricks' ), 'color', '--upx-popover-trigger-color' ],
			'triggerBorder'     => [ 'popover_trigger_style', esc_html__( 'Trigger border', 'uplink-extras-for-bricks' ), 'color', '--upx-popover-trigger-border' ],
			'triggerRadius'     => [ 'popover_trigger_style', esc_html__( 'Trigger radius', 'uplink-extras-for-bricks' ), 'number', '--upx-popover-trigger-radius' ],
			'triggerHoverBg'    => [ 'popover_trigger_style', esc_html__( 'Hover background', 'uplink-extras-for-bricks' ), 'color', '--upx-popover-trigger-hover-bg' ],
			'triggerHoverColor' => [ 'popover_trigger_style', esc_html__( 'Hover text', 'uplink-extras-for-bricks' ), 'color', '--upx-popover-trigger-hover-color' ],
			'triggerActiveBg'   => [ 'popover_trigger_style', esc_html__( 'Active background', 'uplink-extras-for-bricks' ), 'color', '--upx-popover-trigger-active-bg' ],
			'triggerActiveColor' => [ 'popover_trigger_style', esc_html__( 'Active text', 'uplink-extras-for-bricks' ), 'color', '--upx-popover-trigger-active-color' ],
			'triggerFocusBg'    => [ 'popover_trigger_style', esc_html__( 'Focus background', 'uplink-extras-for-bricks' ), 'color', '--upx-popover-trigger-focus-bg' ],
			'triggerFocusColor' => [ 'popover_trigger_style', esc_html__( 'Focus text', 'uplink-extras-for-bricks' ), 'color', '--upx-popover-trigger-focus-color' ],
			'panelBackground'   => [ 'popover_panel_style', esc_html__( 'Panel background', 'uplink-extras-for-bricks' ), 'color', '--upx-popover-panel-bg' ],
			'panelColor'        => [ 'popover_panel_style', esc_html__( 'Panel text', 'uplink-extras-for-bricks' ), 'color', '--upx-popover-panel-color' ],
			'panelBorder'       => [ 'popover_panel_style', esc_html__( 'Panel border', 'uplink-extras-for-bricks' ), 'color', '--upx-popover-panel-border' ],
			'panelWidth'        => [ 'popover_panel_style', esc_html__( 'Panel width', 'uplink-extras-for-bricks' ), 'number', '--upx-popover-panel-width' ],
			'panelRadius'       => [ 'popover_panel_style', esc_html__( 'Panel radius', 'uplink-extras-for-bricks' ), 'number', '--upx-popover-panel-radius' ],
			'regionPadding'     => [ 'popover_panel_style', esc_html__( 'Region padding', 'uplink-extras-for-bricks' ), 'number', '--upx-popover-region-padding' ],
			'closeBackground'   => [ 'popover_close_style', esc_html__( 'Close background', 'uplink-extras-for-bricks' ), 'color', '--upx-popover-close-bg' ],
			'closeColor'        => [ 'popover_close_style', esc_html__( 'Close icon', 'uplink-extras-for-bricks' ), 'color', '--upx-popover-close-color' ],
		];
		foreach ( $style_controls as $key => [ $group, $label, $type, $property ] ) {
			$this->controls[ $key ] = [
				'group' => $group,
				'label' => $label,
				'type'  => $type,
				'css'   => [ [ 'property' => $property, 'selector' => '' ] ],
			];
			if ( 'number' === $type ) {
				$this->controls[ $key ]['units'] = true;
			}
		}
		foreach ( [
			'triggerClass' => [ 'popover_trigger_style', esc_html__( 'Trigger CSS class', 'uplink-extras-for-bricks' ), 'upx-popover__trigger' ],
			'panelClass'   => [ 'popover_panel_style', esc_html__( 'Panel CSS class', 'uplink-extras-for-bricks' ), 'upx-popover__panel' ],
			'closeClass'   => [ 'popover_close_style', esc_html__( 'Close button CSS class', 'uplink-extras-for-bricks' ), 'upx-popover__close' ],
		] as $key => [ $group, $label, $base_class ] ) {
			$this->controls[ $key ] = [
				'group'          => $group,
				'label'          => $label,
				'type'           => 'text',
				'hasDynamicData' => false,
				// translators: %s is the built-in CSS class for this Popover area.
				'description'    => sprintf( esc_html__( 'Optional class for custom CSS. In Style > CSS, target this area with %%root%% .%s.', 'uplink-extras-for-bricks' ), $base_class ),
			];
		}
		$this->controls['customCssHelp'] = [
			'group'   => 'popover_css',
			'type'    => 'info',
			'content' => esc_html__( 'In this element’s Style > CSS field, use %root% .upx-popover__trigger, %root% .upx-popover__panel, and %root% .upx-popover__close. Header, Content, and Footer are separate Popover Region elements: select each in Structure to style it or add its own CSS class.', 'uplink-extras-for-bricks' ),
		];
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

	private function apply_custom_classes( $attribute, $value ) {
		if ( ! is_string( $value ) || '' === trim( $value ) ) {
			return;
		}
		$classes = array_filter( array_map( 'sanitize_html_class', preg_split( '/\s+/', trim( $value ) ) ) );
		if ( $classes ) {
			$this->set_attribute( $attribute, 'class', array_values( array_unique( $classes ) ) );
		}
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
		$icon       = ! empty( $settings['triggerIcon'] ) ? self::render_icon( $settings['triggerIcon'] ) : '';
		$icon_after = 'right' === ( $settings['triggerIconPosition'] ?? 'left' );
		$label      = $this->render_dynamic_data( $settings['panelLabel'] ?? __( 'Popover', 'uplink-extras-for-bricks' ) );
		$close      = $this->render_dynamic_data( $settings['closeLabel'] ?? __( 'Close popover', 'uplink-extras-for-bricks' ) );

		$this->set_attribute( '_root', 'class', 'upx-popover' );
		$this->set_attribute( 'trigger', 'class', 'upx-popover__trigger' );
		$this->apply_custom_classes( 'trigger', $settings['triggerClass'] ?? '' );
		$this->set_attribute( 'trigger', 'type', 'button' );
		$this->set_attribute( 'panel', 'class', [ 'upx-popover__panel', 'upx-popover__panel--' . $placement ] );
		$this->apply_custom_classes( 'panel', $settings['panelClass'] ?? '' );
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
			$this->apply_custom_classes( 'close', $settings['closeClass'] ?? '' );
			$this->set_attribute( 'close', 'type', 'button' );
			$this->set_attribute( 'close', 'aria-label', $close ?: __( 'Close popover', 'uplink-extras-for-bricks' ) );
			$this->set_attribute( 'close', 'popovertarget', $panel_id );
			$this->set_attribute( 'close', 'popovertargetaction', 'hide' );
		}

		$output  = '<div ' . $this->render_attributes( '_root' ) . '>';
		$trigger_text = '<span class="upx-popover__trigger-label">' . esc_html( $trigger ?: __( 'Open popover', 'uplink-extras-for-bricks' ) ) . '</span>';
		$trigger_icon = $icon ? '<span class="upx-popover__trigger-icon" aria-hidden="true">' . $icon . '</span>' : '';
		$output .= '<button ' . $this->render_attributes( 'trigger' ) . '>' . ( $icon_after ? $trigger_text . $trigger_icon : $trigger_icon . $trigger_text ) . '</button>';
		$output .= '<div ' . $this->render_attributes( 'panel' ) . '>';
		if ( ! $preview ) {
			$output .= '<div class="upx-popover__actions"><button ' . $this->render_attributes( 'close' ) . '><span aria-hidden="true">×</span></button></div>';
		}
		$output .= \Bricks\Frontend::render_children( $this );
		$output .= '</div></div>';

		echo $output; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Bricks attributes and children.
	}
}
