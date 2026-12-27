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
			'required'    => [ 'icon.icon', '!=', '' ],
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
			'required'    => [ 'icon.icon', '!=', '' ],
		];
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
			$output .= $icon;
		}
		$output .= '<span class="upx-drawer-trigger__text">' . wp_kses_post( $text ) . '</span>';
		if ( $icon && $position !== 'left' ) {
			$output .= $icon;
		}
		$output .= "</{$this->tag}>";

		echo $output; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Icon renderer and text are sanitized.
	}
}
