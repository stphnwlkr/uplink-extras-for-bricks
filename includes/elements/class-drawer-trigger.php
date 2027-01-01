<?php

namespace UplinkExtrasBricks\Elements;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Trigger extends \Bricks\Element {
	public $category     = 'uplink-extras';
	public $name         = 'uplink-drawer-trigger';
	public $icon         = 'ti-hand-point-up';
	public $css_selector = '';
	public $tag          = 'button';

	public function get_label() {
		return esc_html__( 'Drawer Trigger', 'uplink-extras-for-bricks' );
	}

	public function get_keywords() {
		return [ 'drawer', 'button', 'open', 'close', 'toggle', 'snap' ];
	}

	public function enqueue_scripts() {
		\UplinkExtrasBricks\enqueue_drawer_style();
	}

	public function set_control_groups() {
		$this->control_groups['button_style'] = [
			'title' => esc_html__( 'Button styling', 'uplink-extras-for-bricks' ),
			'tab'   => 'content',
		];
	}

	public function set_controls() {
		$this->controls['text'] = [
			'label'       => esc_html__( 'Text', 'uplink-extras-for-bricks' ),
			'type'        => 'text',
			'default'     => esc_html__( 'Open drawer', 'uplink-extras-for-bricks' ),
			'placeholder' => esc_html__( 'Open drawer', 'uplink-extras-for-bricks' ),
		];

		$this->controls['action'] = [
			'label'   => esc_html__( 'Action', 'uplink-extras-for-bricks' ),
			'type'    => 'select',
			'options' => [
				'open'          => esc_html__( 'Open', 'uplink-extras-for-bricks' ),
				'close'         => esc_html__( 'Close', 'uplink-extras-for-bricks' ),
				'toggle'        => esc_html__( 'Toggle', 'uplink-extras-for-bricks' ),
				'snap-next'     => esc_html__( 'Next snap point', 'uplink-extras-for-bricks' ),
				'snap-previous' => esc_html__( 'Previous snap point', 'uplink-extras-for-bricks' ),
				'snap-first'    => esc_html__( 'First snap point', 'uplink-extras-for-bricks' ),
				'snap-last'     => esc_html__( 'Last snap point', 'uplink-extras-for-bricks' ),
				'snap-toggle'   => esc_html__( 'Step through snap points', 'uplink-extras-for-bricks' ),
			],
			'default'  => 'open',
			'inline'   => true,
			'rerender' => true,
		];

		$this->controls['targetId'] = [
			'label'          => esc_html__( 'Target drawer ID', 'uplink-extras-for-bricks' ),
			'type'           => 'text',
			'hasDynamicData' => false,
			'placeholder'    => 'account-drawer',
			'description'    => esc_html__( 'Required for open and toggle. Close and snap actions can omit it when placed inside the drawer.', 'uplink-extras-for-bricks' ),
		];

		$this->controls['ariaLabel'] = [
			'label'       => 'aria-label',
			'type'        => 'text',
			'placeholder' => esc_html__( 'Open drawer', 'uplink-extras-for-bricks' ),
		];

		$this->controls['icon'] = [
			'label' => esc_html__( 'Icon', 'uplink-extras-for-bricks' ),
			'type'  => 'icon',
			'rerender' => true,
		];

		$this->controls['iconTypography'] = [
			'label' => esc_html__( 'Icon typography', 'uplink-extras-for-bricks' ),
			'type'  => 'typography',
			'css'   => [ [ 'property' => 'font', 'selector' => '.upx-drawer-trigger__icon' ] ],
			'required' => [ 'icon', '!=', '' ],
		];

		$this->controls['iconPosition'] = [
			'label'       => esc_html__( 'Icon position', 'uplink-extras-for-bricks' ),
			'type'        => 'select',
			'options'     => [
				'left'  => esc_html__( 'Left', 'uplink-extras-for-bricks' ),
				'right' => esc_html__( 'Right', 'uplink-extras-for-bricks' ),
			],
			'default'     => 'right',
			'inline'      => true,
			'required'    => [ 'icon', '!=', '' ],
			'rerender'    => true,
		];

		$this->controls['iconGap'] = [
			'label'       => esc_html__( 'Icon gap', 'uplink-extras-for-bricks' ),
			'type'        => 'number',
			'units'       => true,
			'placeholder' => '0.5em',
			'css'         => [
				[
					'property' => 'gap',
				],
			],
			'required'    => [ 'icon', '!=', '' ],
		];

		$this->controls['iconSpace'] = [
			'label'    => esc_html__( 'Space between', 'uplink-extras-for-bricks' ),
			'type'     => 'checkbox',
			'css'      => [ [ 'property' => 'justify-content', 'value' => 'space-between' ] ],
			'required' => [ 'icon', '!=', '' ],
		];

		$acss_styles = [];
		$acss_class  = 'Automatic_CSS\\Features\\Buttons_Styles\\Buttons_Styles';
		if ( class_exists( $acss_class ) && method_exists( $acss_class, 'get_styles_list' ) ) {
			$acss_buttons = new $acss_class();
			$acss_styles  = $acss_buttons->get_styles_list();
		}

		$acss_override = $acss_styles && $acss_class::is_active();
		if ( $acss_styles ) {
			if ( ! $acss_override ) {
				$this->controls['buttonSystem'] = [
					'group'    => 'button_style',
					'label'    => esc_html__( 'Button system', 'uplink-extras-for-bricks' ),
					'type'     => 'select',
					'options'  => [
						'bricks' => esc_html__( 'Bricks', 'uplink-extras-for-bricks' ),
						'acss'   => esc_html__( 'Automatic.css', 'uplink-extras-for-bricks' ),
					],
					'default'  => 'bricks',
					'inline'   => true,
					'rerender' => true,
				];
			}

			$this->controls['acssButtonStyle'] = [
				'group'    => 'button_style',
				'label'    => esc_html__( 'ACSS button style', 'uplink-extras-for-bricks' ),
				'type'     => 'select',
				'options'  => $acss_styles,
				'default'  => array_key_first( $acss_styles ),
				'inline'   => true,
				'rerender' => true,
			];

			$this->controls['acssButtonSize'] = [
				'group'    => 'button_style',
				'label'    => esc_html__( 'ACSS button size', 'uplink-extras-for-bricks' ),
				'type'     => 'select',
				'options'  => $acss_buttons->get_sizes_list(),
				'default'  => 'btn--m',
				'inline'   => true,
				'rerender' => true,
			];
			if ( ! $acss_override ) {
				$this->controls['acssButtonStyle']['required'] = [ 'buttonSystem', '=', 'acss' ];
				$this->controls['acssButtonSize']['required'] = [ 'buttonSystem', '=', 'acss' ];
			}
		}

		$this->controls['buttonSize'] = [
			'group'       => 'button_style',
			'label'       => esc_html__( 'Button size', 'uplink-extras-for-bricks' ),
			'type'        => 'select',
			'options'     => $this->control_options['buttonSizes'],
			'placeholder' => esc_html__( 'Theme default', 'uplink-extras-for-bricks' ),
			'inline'      => true,
			'rerender'    => true,
		];

		$this->controls['buttonStyle'] = [
			'group'       => 'button_style',
			'label'       => esc_html__( 'Button style', 'uplink-extras-for-bricks' ),
			'type'        => 'select',
			'options'     => $this->control_options['styles'],
			'placeholder' => esc_html__( 'Theme default', 'uplink-extras-for-bricks' ),
			'inline'      => true,
			'rerender'    => true,
		];

		$this->controls['buttonOutline'] = [
			'group' => 'button_style',
			'label' => esc_html__( 'Outline', 'uplink-extras-for-bricks' ),
			'type'  => 'checkbox',
			'rerender' => true,
		];

		$this->controls['buttonCircle'] = [
			'group' => 'button_style',
			'label' => esc_html__( 'Circle', 'uplink-extras-for-bricks' ),
			'type'  => 'checkbox',
			'rerender' => true,
		];

		if ( $acss_styles && ! $acss_override ) {
			foreach ( [ 'buttonSize', 'buttonStyle', 'buttonCircle' ] as $key ) {
				$this->controls[ $key ]['required'] = [ 'buttonSystem', '!=', 'acss' ];
			}
		} elseif ( $acss_override ) {
			unset( $this->controls['buttonSize'], $this->controls['buttonStyle'], $this->controls['buttonCircle'] );
		}

		$this->controls['buttonTypography'] = [
			'group' => 'button_style',
			'label' => esc_html__( 'Typography', 'uplink-extras-for-bricks' ),
			'type'  => 'typography',
			'css'   => [ [ 'property' => 'font' ] ],
		];

		$this->controls['buttonPadding'] = [
			'group' => 'button_style',
			'label' => esc_html__( 'Padding', 'uplink-extras-for-bricks' ),
			'type'  => 'dimensions',
			'css'   => [ [ 'property' => 'padding' ] ],
		];

		$this->controls['buttonBorder'] = [
			'group' => 'button_style',
			'label' => esc_html__( 'Border', 'uplink-extras-for-bricks' ),
			'type'  => 'border',
			'css'   => [ [ 'property' => 'border' ] ],
		];

		$this->controls['buttonRadius'] = [
			'group' => 'button_style',
			'label' => esc_html__( 'Border radius', 'uplink-extras-for-bricks' ),
			'type'  => 'number',
			'units' => true,
			'css'   => [ [ 'property' => 'border-radius' ] ],
		];

		$this->controls['buttonShadow'] = [
			'group' => 'button_style',
			'label' => esc_html__( 'Box shadow', 'uplink-extras-for-bricks' ),
			'type'  => 'box-shadow',
			'css'   => [ [ 'property' => 'box-shadow' ] ],
		];

		foreach ( [
			'buttonBackground'      => [ esc_html__( 'Background', 'uplink-extras-for-bricks' ), 'background-color', '' ],
			'buttonColor'           => [ esc_html__( 'Text and icon', 'uplink-extras-for-bricks' ), 'color', '' ],
			'buttonHoverBackground' => [ esc_html__( 'Hover background', 'uplink-extras-for-bricks' ), 'background-color', '&:hover' ],
			'buttonHoverColor'      => [ esc_html__( 'Hover text and icon', 'uplink-extras-for-bricks' ), 'color', '&:hover' ],
			'buttonFocusBackground' => [ esc_html__( 'Focus background', 'uplink-extras-for-bricks' ), 'background-color', '&:focus-visible' ],
			'buttonFocusColor'      => [ esc_html__( 'Focus text and icon', 'uplink-extras-for-bricks' ), 'color', '&:focus-visible' ],
			'buttonActiveBackground' => [ esc_html__( 'Active background', 'uplink-extras-for-bricks' ), 'background-color', '&:active' ],
			'buttonActiveColor'      => [ esc_html__( 'Active text and icon', 'uplink-extras-for-bricks' ), 'color', '&:active' ],
		] as $key => [ $label, $property, $selector ] ) {
			$this->controls[ $key ] = [
				'group' => 'button_style',
				'label' => $label,
				'type'  => 'color',
				'css'   => '&:active' === $selector
					? [
						[ 'property' => $property, 'selector' => '&:active' ],
						[ 'property' => $property, 'selector' => '&[aria-expanded="true"]' ],
					]
					: [ [ 'property' => $property, 'selector' => $selector ] ],
			];
		}
	}

	public function render() {
		$settings   = $this->settings;
		$actions    = [ 'open', 'close', 'toggle', 'snap-next', 'snap-previous', 'snap-first', 'snap-last', 'snap-toggle' ];
		$action     = $settings['action'] ?? 'open';
		$action     = in_array( $action, $actions, true ) ? $action : 'open';
		$target_id  = ! empty( $settings['targetId'] ) ? sanitize_title( $settings['targetId'] ) : '';
		$text       = isset( $settings['text'] ) ? trim( $this->render_dynamic_data( $settings['text'] ) ) : '';
		$icon       = ! empty( $settings['icon'] ) ? self::render_icon( $settings['icon'] ) : '';
		$position   = $settings['iconPosition'] ?? 'right';
		$aria_label = ! empty( $settings['ariaLabel'] ) ? $this->render_dynamic_data( $settings['ariaLabel'] ) : '';

		if ( '' === trim( wp_strip_all_tags( $text ) ) && '' === trim( wp_strip_all_tags( $aria_label ) ) ) {
			$action_labels = [
				'open'          => esc_html__( 'Open drawer', 'uplink-extras-for-bricks' ),
				'close'         => esc_html__( 'Close drawer', 'uplink-extras-for-bricks' ),
				'toggle'        => esc_html__( 'Toggle drawer', 'uplink-extras-for-bricks' ),
				'snap-next'     => esc_html__( 'Next drawer position', 'uplink-extras-for-bricks' ),
				'snap-previous' => esc_html__( 'Previous drawer position', 'uplink-extras-for-bricks' ),
				'snap-first'    => esc_html__( 'First drawer position', 'uplink-extras-for-bricks' ),
				'snap-last'     => esc_html__( 'Last drawer position', 'uplink-extras-for-bricks' ),
				'snap-toggle'   => esc_html__( 'Step through drawer positions', 'uplink-extras-for-bricks' ),
			];
			$aria_label = $action_labels[ $action ];
		}

		$this->set_attribute( '_root', 'class', [ 'upx-drawer-trigger', 'bricks-button' ] );
		$acss_class = 'Automatic_CSS\\Features\\Buttons_Styles\\Buttons_Styles';
		$acss_available = class_exists( $acss_class ) && method_exists( $acss_class, 'get_styles_list' );
		$acss_styles = $acss_available ? ( new $acss_class() )->get_styles_list() : [];
		$use_acss = $acss_styles && ( $acss_class::is_active() || ( $settings['buttonSystem'] ?? '' ) === 'acss' );
		if ( $use_acss ) {
			$acss_style = $settings['acssButtonStyle'] ?? array_key_first( $acss_styles );
			$acss_size  = $settings['acssButtonSize'] ?? 'btn--m';
			if ( isset( $acss_styles[ $acss_style ] ) ) {
				$this->set_attribute( '_root', 'class', $acss_style );
			}
			if ( in_array( $acss_size, [ 'btn--xs', 'btn--s', 'btn--m', 'btn--l', 'btn--xl', 'btn--xxl' ], true ) ) {
				$this->set_attribute( '_root', 'class', $acss_size );
			}
			if ( ! empty( $settings['buttonOutline'] ) ) {
				$this->set_attribute( '_root', 'class', 'btn--outline' );
			}
		} elseif ( in_array( $settings['buttonSize'] ?? '', array_keys( $this->control_options['buttonSizes'] ), true ) ) {
			$this->set_attribute( '_root', 'class', $settings['buttonSize'] );
		}
		if ( ! $use_acss && ! empty( $settings['buttonOutline'] ) ) {
			$this->set_attribute( '_root', 'class', 'outline' );
		}
		if ( ! $use_acss && ! empty( $settings['buttonCircle'] ) ) {
			$this->set_attribute( '_root', 'class', 'circle' );
		}
		if ( ! $use_acss && in_array( $settings['buttonStyle'] ?? '', array_keys( $this->control_options['styles'] ), true ) ) {
			$this->set_attribute( '_root', 'class', ( ! empty( $settings['buttonOutline'] ) ? 'bricks-color-' : 'bricks-background-' ) . $settings['buttonStyle'] );
		}
		$this->set_attribute( '_root', 'type', 'button' );
		$this->set_attribute( '_root', 'data-uplink-drawer-action', $action );

		if ( $target_id ) {
			$this->set_attribute( '_root', 'data-uplink-drawer-target', $target_id );
		}

		if ( '' !== $aria_label ) {
			$this->set_attribute( '_root', 'aria-label', $aria_label );
		}

		if ( in_array( $action, [ 'open', 'toggle' ], true ) ) {
			$this->set_attribute( '_root', 'aria-expanded', 'false' );
			if ( $target_id ) {
				$this->set_attribute( '_root', 'aria-controls', $target_id );
			} else {
				$this->set_attribute( '_root', 'aria-disabled', 'true' );
				$this->set_attribute( '_root', 'title', esc_html__( 'Set a target drawer ID in the element controls.', 'uplink-extras-for-bricks' ) );
			}
		}

		if ( str_starts_with( $action, 'snap-' ) ) {
			$this->set_attribute( '_root', 'data-snap-to', substr( $action, 5 ) );
		}

		$output = "<{$this->tag} {$this->render_attributes( '_root' )}>";
		if ( $icon && $position === 'left' ) {
			$output .= '<span class="upx-drawer-trigger__icon" aria-hidden="true">' . $icon . '</span>';
		}
		if ( '' !== $text ) {
			$output .= '<span class="upx-drawer-trigger__text">' . wp_kses_post( $text ) . '</span>';
		}
		if ( $icon && $position !== 'left' ) {
			$output .= '<span class="upx-drawer-trigger__icon" aria-hidden="true">' . $icon . '</span>';
		}
		$output .= "</{$this->tag}>";

		echo $output; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Icon renderer and text are sanitized.
	}
}
