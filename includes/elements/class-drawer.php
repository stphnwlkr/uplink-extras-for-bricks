<?php

namespace UplinkExtrasBricks\Elements;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Drawer extends \Bricks\Element {
	public $category     = 'uplink-extras';
	public $name         = 'uplink-drawer';
	public $icon         = 'ti-layout-sidebar-left';
	public $css_selector = '.upx-drawer__wrapper';
	public $scripts      = [ 'uplinkDrawerInit' ];
	public $nestable     = true;
	public $tag          = 'div';

	public function get_label() {
		return esc_html__( 'Drawer Nestable', 'uplink-extras-for-bricks' );
	}

	public function get_keywords() {
		return [ 'drawer', 'sheet', 'panel', 'offcanvas', 'modal', 'nestable' ];
	}

	public function enqueue_scripts() {
		\UplinkExtrasBricks\enqueue_drawer_style();
		\UplinkExtrasBricks\enqueue_drawer_script();
	}

	public function set_control_groups() {
		$this->control_groups['identity'] = [
			'title' => esc_html__( 'Identity and triggers', 'uplink-extras-for-bricks' ),
			'tab'   => 'content',
		];

		$this->control_groups['behavior'] = [
			'title' => esc_html__( 'Behavior', 'uplink-extras-for-bricks' ),
			'tab'   => 'content',
		];

		$this->control_groups['automatic'] = [
			'title' => esc_html__( 'Automatic opening', 'uplink-extras-for-bricks' ),
			'tab'   => 'content',
		];

		$this->control_groups['panel_style'] = [
			'title' => esc_html__( 'Panel', 'uplink-extras-for-bricks' ),
			'tab'   => 'content',
		];

		$this->control_groups['overlay_style'] = [
			'title' => esc_html__( 'Overlay', 'uplink-extras-for-bricks' ),
			'tab'   => 'content',
		];

		$this->control_groups['handle_style'] = [
			'title' => esc_html__( 'Drag handle', 'uplink-extras-for-bricks' ),
			'tab'   => 'content',
		];
	}

	public function set_controls() {
		$this->controls['drawerId'] = [
			'group'          => 'identity',
			'label'          => esc_html__( 'Drawer ID', 'uplink-extras-for-bricks' ),
			'type'           => 'text',
			'hasDynamicData' => false,
			'placeholder'    => 'account-drawer',
			'description'    => esc_html__( 'Set a unique ID, then use the same value in a Drawer Trigger.', 'uplink-extras-for-bricks' ),
		];

		$this->controls['openTrigger'] = [
			'group'          => 'identity',
			'label'          => esc_html__( 'Additional open selector', 'uplink-extras-for-bricks' ),
			'type'           => 'text',
			'hasDynamicData' => false,
			'placeholder'    => '.open-account-drawer',
			'description'    => esc_html__( 'Optional CSS selector for triggers that are not Drawer Trigger elements.', 'uplink-extras-for-bricks' ),
		];

		$this->controls['closeTrigger'] = [
			'group'          => 'identity',
			'label'          => esc_html__( 'Additional close selector', 'uplink-extras-for-bricks' ),
			'type'           => 'text',
			'hasDynamicData' => false,
			'placeholder'    => '.close-drawer',
			'description'    => esc_html__( 'Optional CSS selector scoped to this drawer.', 'uplink-extras-for-bricks' ),
		];

		$this->controls['ariaLabel'] = [
			'group'       => 'identity',
			'label'       => 'aria-label',
			'type'        => 'text',
			'placeholder' => esc_html__( 'Dialog', 'uplink-extras-for-bricks' ),
		];

		$this->controls['showInBuilder'] = [
			'group'       => 'identity',
			'label'       => esc_html__( 'Keep open in builder', 'uplink-extras-for-bricks' ),
			'type'        => 'checkbox',
			'default'     => false,
			'description' => esc_html__( 'Builder preview only. Frontend opening behavior is unchanged.', 'uplink-extras-for-bricks' ),
			'rerender'    => true,
		];

		$this->controls['openDirection'] = [
			'group'   => 'behavior',
			'label'   => esc_html__( 'Open direction', 'uplink-extras-for-bricks' ),
			'type'    => 'select',
			'options' => [
				'bottom' => esc_html__( 'Bottom', 'uplink-extras-for-bricks' ),
				'left'   => esc_html__( 'Left', 'uplink-extras-for-bricks' ),
				'right'  => esc_html__( 'Right', 'uplink-extras-for-bricks' ),
				'top'    => esc_html__( 'Top', 'uplink-extras-for-bricks' ),
			],
			'default'  => 'bottom',
			'inline'   => true,
			'rerender' => true,
		];

		$this->controls['passiveMode'] = [
			'group'       => 'behavior',
			'label'       => esc_html__( 'Passive mode', 'uplink-extras-for-bricks' ),
			'type'        => 'checkbox',
			'default'     => false,
			'description' => esc_html__( 'Removes the overlay and leaves the page interactive.', 'uplink-extras-for-bricks' ),
			'rerender'    => true,
		];

		$this->controls['disableDragToClose'] = [
			'group'       => 'behavior',
			'label'       => esc_html__( 'Disable drag to close', 'uplink-extras-for-bricks' ),
			'type'        => 'checkbox',
			'default'     => false,
			'description' => esc_html__( 'Hides the drag handle. Add an internal close trigger.', 'uplink-extras-for-bricks' ),
			'rerender'    => true,
		];

		$this->controls['dragHandleOnly'] = [
			'group'       => 'behavior',
			'label'       => esc_html__( 'Drag handle only', 'uplink-extras-for-bricks' ),
			'type'        => 'checkbox',
			'default'     => false,
			'description' => esc_html__( 'Only a gesture started on the handle can drag the drawer.', 'uplink-extras-for-bricks' ),
			'required'    => [ 'disableDragToClose', '!=', true ],
			'rerender'    => true,
		];

		$this->controls['closeAnchorLink'] = [
			'group'       => 'behavior',
			'label'       => esc_html__( 'Close on anchor link', 'uplink-extras-for-bricks' ),
			'type'        => 'checkbox',
			'default'     => true,
			'description' => esc_html__( 'Closes this drawer and open parent drawers when an internal anchor link is clicked.', 'uplink-extras-for-bricks' ),
			'rerender'    => true,
		];

		$this->controls['autoOpen'] = [
			'group'    => 'automatic',
			'label'    => esc_html__( 'Open on page load', 'uplink-extras-for-bricks' ),
			'type'     => 'checkbox',
			'default'  => false,
			'rerender' => true,
		];

		$this->controls['autoOpenDelay'] = [
			'group'       => 'automatic',
			'label'       => esc_html__( 'Delay', 'uplink-extras-for-bricks' ),
			'type'        => 'number',
			'unit'        => 's',
			'min'         => 0,
			'step'        => 0.1,
			'default'     => 1,
			'required'    => [ 'autoOpen', '=', true ],
			'description' => esc_html__( 'Seconds before the drawer opens.', 'uplink-extras-for-bricks' ),
			'rerender'    => true,
		];

		$this->controls['autoOpenReshow'] = [
			'group'    => 'automatic',
			'label'    => esc_html__( 'Show frequency', 'uplink-extras-for-bricks' ),
			'type'     => 'select',
			'options'  => [
				'every-visit'    => esc_html__( 'Every visit', 'uplink-extras-for-bricks' ),
				'until-dismissed' => esc_html__( 'Until dismissed', 'uplink-extras-for-bricks' ),
				'once'           => esc_html__( 'Once', 'uplink-extras-for-bricks' ),
				'after-delay'    => esc_html__( 'After a delay', 'uplink-extras-for-bricks' ),
			],
			'default'  => 'every-visit',
			'required' => [ 'autoOpen', '=', true ],
			'rerender' => true,
		];

		$this->controls['autoOpenReshowDelay'] = [
			'group'          => 'automatic',
			'label'          => esc_html__( 'Reshow delay', 'uplink-extras-for-bricks' ),
			'type'           => 'text',
			'hasDynamicData' => false,
			'default'        => '0',
			'placeholder'    => '30s, 2h, or 1d',
			'required'       => [
				[ 'autoOpen', '=', true ],
				[ 'autoOpenReshow', '=', 'after-delay' ],
			],
			'description'    => esc_html__( 'Use s for seconds, h for hours, or d for days.', 'uplink-extras-for-bricks' ),
			'rerender'       => true,
		];

		$this->controls['panelBackground'] = [
			'group'   => 'panel_style',
			'label'   => esc_html__( 'Background', 'uplink-extras-for-bricks' ),
			'type'    => 'color',
			'default' => [ 'hex' => '#ffffff' ],
			'css'     => [
				[
					'property' => '--drawer-bg',
					'selector' => '.upx-drawer',
				],
			],
		];

		$this->controls['panelRadius'] = [
			'group'       => 'panel_style',
			'label'       => esc_html__( 'Radius', 'uplink-extras-for-bricks' ),
			'type'        => 'number',
			'units'       => true,
			'placeholder' => '16px',
			'css'         => [
				[
					'property' => '--drawer-radius',
					'selector' => '.upx-drawer',
				],
			],
		];

		$this->controls['panelInset'] = [
			'group'       => 'panel_style',
			'label'       => esc_html__( 'Viewport inset', 'uplink-extras-for-bricks' ),
			'type'        => 'number',
			'units'       => true,
			'placeholder' => '8px',
			'css'         => [
				[
					'property' => '--drawer-inset',
					'selector' => '.upx-drawer',
				],
			],
		];

		$this->controls['panelMaxWidth'] = [
			'group'       => 'panel_style',
			'label'       => esc_html__( 'Maximum width', 'uplink-extras-for-bricks' ),
			'type'        => 'number',
			'units'       => true,
			'placeholder' => '24rem',
			'css'         => [
				[
					'property' => '--drawer-max-width',
					'selector' => '.upx-drawer',
				],
			],
		];

		$this->controls['panelMaxHeight'] = [
			'group'       => 'panel_style',
			'label'       => esc_html__( 'Maximum height', 'uplink-extras-for-bricks' ),
			'type'        => 'number',
			'units'       => true,
			'placeholder' => '92dvh',
			'css'         => [
				[
					'property' => '--drawer-max-height',
					'selector' => '.upx-drawer',
				],
			],
		];

		$this->controls['bodyPadding'] = [
			'group'       => 'panel_style',
			'label'       => esc_html__( 'Content padding', 'uplink-extras-for-bricks' ),
			'type'        => 'dimensions',
			'placeholder' => [
				'top'    => '24px',
				'right'  => '24px',
				'bottom' => '24px',
				'left'   => '24px',
			],
			'css'         => [
				[
					'property' => 'padding',
					'selector' => '.upx-drawer__body',
				],
			],
		];

		$this->controls['transitionDuration'] = [
			'group'       => 'panel_style',
			'label'       => esc_html__( 'Transition duration', 'uplink-extras-for-bricks' ),
			'type'        => 'number',
			'units'       => true,
			'placeholder' => '0.5s',
			'css'         => [
				[
					'property' => '--drawer-duration',
					'selector' => '.upx-drawer',
				],
			],
		];

		$this->controls['transitionEasing'] = [
			'group'          => 'panel_style',
			'label'          => esc_html__( 'Transition easing', 'uplink-extras-for-bricks' ),
			'type'           => 'text',
			'hasDynamicData' => false,
			'placeholder'    => 'cubic-bezier(0.32, 0.72, 0, 1)',
			'css'            => [
				[
					'property' => '--drawer-easing',
					'selector' => '.upx-drawer',
				],
			],
		];

		$this->controls['overlayColor'] = [
			'group'   => 'overlay_style',
			'label'   => esc_html__( 'Color', 'uplink-extras-for-bricks' ),
			'type'    => 'color',
			'default' => [ 'hex' => 'rgba(0, 0, 0, 0.4)' ],
			'css'     => [
				[
					'property' => 'background-color',
					'selector' => '.upx-drawer__overlay',
				],
			],
		];

		$this->controls['handleColor'] = [
			'group'       => 'handle_style',
			'label'       => esc_html__( 'Color', 'uplink-extras-for-bricks' ),
			'type'        => 'color',
			'placeholder' => '#b4b4b8',
			'css'         => [
				[
					'property' => 'background-color',
					'selector' => '.upx-drawer__handle',
				],
			],
		];

		$this->controls['handleWidth'] = [
			'group'       => 'handle_style',
			'label'       => esc_html__( 'Width', 'uplink-extras-for-bricks' ),
			'type'        => 'number',
			'units'       => true,
			'placeholder' => '48px',
			'css'         => [
				[
					'property' => '--drawer-handle-width',
					'selector' => '.upx-drawer',
				],
			],
		];

		$this->controls['handleHeight'] = [
			'group'       => 'handle_style',
			'label'       => esc_html__( 'Height', 'uplink-extras-for-bricks' ),
			'type'        => 'number',
			'units'       => true,
			'placeholder' => '4px',
			'css'         => [
				[
					'property' => '--drawer-handle-height',
					'selector' => '.upx-drawer',
				],
			],
		];
	}

	public function get_nestable_children() {
		return [
			[
				'name'     => 'heading',
				'label'    => esc_html__( 'Title', 'uplink-extras-for-bricks' ),
				'settings' => [
					'text' => esc_html__( 'Drawer title', 'uplink-extras-for-bricks' ),
					'tag'  => 'h2',
				],
			],
			[
				'name'     => 'text-basic',
				'label'    => esc_html__( 'Content', 'uplink-extras-for-bricks' ),
				'settings' => [
					'text' => esc_html__( 'Add any Bricks elements inside this drawer.', 'uplink-extras-for-bricks' ),
				],
			],
			[
				'name'     => 'uplink-drawer-trigger',
				'label'    => esc_html__( 'Close drawer', 'uplink-extras-for-bricks' ),
				'settings' => [
					'action' => 'close',
					'text'   => esc_html__( 'Close', 'uplink-extras-for-bricks' ),
				],
			],
		];
	}

	public function render() {
		$settings   = $this->settings;
		$directions = [ 'top', 'right', 'bottom', 'left' ];
		$direction  = $settings['openDirection'] ?? 'bottom';
		$direction  = in_array( $direction, $directions, true ) ? $direction : 'bottom';
		$drawer_id  = ! empty( $settings['drawerId'] ) ? sanitize_title( $settings['drawerId'] ) : $this->get_element_attribute_id();
		$is_builder = ( function_exists( 'bricks_is_builder' ) && bricks_is_builder() ) || ( function_exists( 'bricks_is_builder_call' ) && bricks_is_builder_call() );

		$this->set_attribute( '_root', 'class', 'upx-drawer__wrapper' );
		$this->set_attribute( '_root', 'data-drawer-id', $drawer_id );
		$this->set_attribute( '_root', 'data-opened-by', $settings['openTrigger'] ?? '' );
		$this->set_attribute( '_root', 'data-closed-by', $settings['closeTrigger'] ?? '' );
		$this->set_attribute( '_root', 'data-passive', ! empty( $settings['passiveMode'] ) ? 'true' : 'false' );
		$this->set_attribute( '_root', 'data-no-drag', ! empty( $settings['disableDragToClose'] ) ? 'true' : 'false' );
		$this->set_attribute( '_root', 'data-handle-only', ! empty( $settings['dragHandleOnly'] ) ? 'true' : 'false' );
		$this->set_attribute( '_root', 'data-close-on-anchor', ! empty( $settings['closeAnchorLink'] ) ? 'true' : 'false' );

		if ( ! empty( $settings['ariaLabel'] ) ) {
			$this->set_attribute( '_root', 'data-aria-label', $this->render_dynamic_data( $settings['ariaLabel'] ) );
		}

		if ( ! empty( $settings['autoOpen'] ) && ! $is_builder ) {
			$this->set_attribute( '_root', 'data-auto-open', 'true' );
			$this->set_attribute( '_root', 'data-auto-open-delay', (string) ( $settings['autoOpenDelay'] ?? 1 ) );
			$this->set_attribute( '_root', 'data-auto-open-reshow', $settings['autoOpenReshow'] ?? 'every-visit' );
			$this->set_attribute( '_root', 'data-auto-open-reshow-delay', $settings['autoOpenReshowDelay'] ?? '0' );
		}

		if ( $is_builder ) {
			$this->set_attribute( '_root', 'data-builder', 'true' );
			$this->set_attribute( '_root', 'data-editor-toggle', ! empty( $settings['showInBuilder'] ) ? 'true' : 'false' );
		}

		$this->set_attribute( 'panel', 'class', 'upx-drawer' );
		$this->set_attribute( 'panel', 'id', $drawer_id );
		$this->set_attribute( 'panel', 'data-direction', $direction );
		$this->set_attribute( 'overlay', 'class', 'upx-drawer__overlay' );
		$this->set_attribute( 'overlay', 'aria-hidden', 'true' );

		$output  = "<{$this->tag} {$this->render_attributes( '_root' )}>";
		$output .= '<div ' . $this->render_attributes( 'overlay' ) . '></div>';
		$output .= '<div ' . $this->render_attributes( 'panel' ) . '>';
		$output .= '<div class="upx-drawer__handle-wrapper"><span class="upx-drawer__handle"></span></div>';
		$output .= '<div class="upx-drawer__body">';
		$output .= \Bricks\Frontend::render_children( $this );
		$output .= '</div></div></div>';

		echo $output; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Bricks-rendered children and escaped attributes.
	}
}
