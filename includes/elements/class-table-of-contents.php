<?php

namespace UplinkExtrasBricks\Elements;

if ( ! defined( 'ABSPATH' ) ) { exit; }

/** Floating heading outline ported from the user-supplied Etch export. */
class Table_Of_Contents extends \Bricks\Element {
    public $category = 'uplink-extras';
    public $name = 'uplink-table-of-contents';
    public $icon = 'ti-list';
    public $scripts = [ 'uplinkTocInit' ];
    public $tag = 'nav';

    public function get_label() {
        return esc_html__( 'Table of Contents', 'uplink-extras-for-bricks' );
    }

    public function get_keywords() {
        return [ 'toc', 'outline', 'headings', 'contents', 'rail', 'pill' ];
    }

    public function set_control_groups() {
        $this->control_groups['toc_content'] = [ 'title' => esc_html__( 'Content', 'uplink-extras-for-bricks' ), 'tab' => 'content' ];
        $this->control_groups['toc_display'] = [ 'title' => esc_html__( 'Display', 'uplink-extras-for-bricks' ), 'tab' => 'content' ];
        $this->control_groups['toc_layout'] = [ 'title' => esc_html__( 'Layout', 'uplink-extras-for-bricks' ), 'tab' => 'content' ];
        $this->control_groups['toc_behavior'] = [ 'title' => esc_html__( 'Behavior', 'uplink-extras-for-bricks' ), 'tab' => 'content' ];
        $this->control_groups['toc_panel'] = [ 'title' => esc_html__( 'Panel', 'uplink-extras-for-bricks' ), 'tab' => 'content' ];
        $this->control_groups['toc_rail'] = [ 'title' => esc_html__( 'Rail and marker', 'uplink-extras-for-bricks' ), 'tab' => 'content' ];
        $this->control_groups['toc_links'] = [ 'title' => esc_html__( 'Links', 'uplink-extras-for-bricks' ), 'tab' => 'content' ];
        $this->control_groups['toc_mobile'] = [ 'title' => esc_html__( 'Mobile pill and sheet', 'uplink-extras-for-bricks' ), 'tab' => 'content' ];
    }

    public function set_controls() {
        $this->controls['contentSelector'] = [
            'group' => 'toc_content',
            'label' => esc_html__( 'Content selector', 'uplink-extras-for-bricks' ),
            'type' => 'text',
            'default' => 'main',
            'hasDynamicData' => false,
            'rerender' => true,
            'description' => esc_html__( 'Scan these containers for headings. Multiple matches merge in page order.', 'uplink-extras-for-bricks' ),
        ];
        $this->controls['headings'] = [
            'group' => 'toc_content',
            'label' => esc_html__( 'Heading levels', 'uplink-extras-for-bricks' ),
            'type' => 'text',
            'default' => 'h2, h3',
            'hasDynamicData' => false,
            'rerender' => true,
            'description' => esc_html__( 'Accepts h2, h3; 2,3; h2-h4; or any h1-h6 combination.', 'uplink-extras-for-bricks' ),
        ];
        $this->controls['exclude'] = [
            'group' => 'toc_content',
            'label' => esc_html__( 'Exclude selector', 'uplink-extras-for-bricks' ),
            'type' => 'text',
            'hasDynamicData' => false,
            'rerender' => true,
            'description' => esc_html__( 'Skip headings matching or inside this selector. data-toc-ignore is also supported.', 'uplink-extras-for-bricks' ),
        ];
        $this->controls['minHeadings'] = [
            'group' => 'toc_content',
            'label' => esc_html__( 'Minimum headings', 'uplink-extras-for-bricks' ),
            'type' => 'number',
            'default' => 2,
            'min' => 1,
            'step' => 1,
            'rerender' => true,
        ];
        $this->controls['tocClass'] = [
            'group' => 'toc_content',
            'label' => esc_html__( 'Extra classes', 'uplink-extras-for-bricks' ),
            'type' => 'text',
            'hasDynamicData' => false,
            'description' => esc_html__( 'Optional space-separated classes. The standard Bricks ID and class controls also work.', 'uplink-extras-for-bricks' ),
            'rerender' => true,
        ];
        $this->controls['showTitle'] = [
            'group' => 'toc_display',
            'label' => esc_html__( 'Show title', 'uplink-extras-for-bricks' ),
            'type' => 'checkbox',
            'default' => true,
            'rerender' => true,
        ];
        $this->controls['title'] = [
            'group' => 'toc_display',
            'label' => esc_html__( 'Title', 'uplink-extras-for-bricks' ),
            'type' => 'text',
            'default' => 'On This Page',
            'required' => [ 'showTitle', '=', true ],
            'rerender' => true,
        ];
        $this->controls['navLabel'] = [
            'group' => 'toc_display',
            'label' => esc_html__( 'Navigation label', 'uplink-extras-for-bricks' ),
            'type' => 'text',
            'placeholder' => 'Table of contents',
            'rerender' => true,
            'description' => esc_html__( 'Optional accessible name. Defaults to the visible title, or Table of contents.', 'uplink-extras-for-bricks' ),
        ];
        $this->controls['numbered'] = [
            'group' => 'toc_display',
            'label' => esc_html__( 'Numbered', 'uplink-extras-for-bricks' ),
            'type' => 'checkbox',
            'default' => false,
            'rerender' => true,
            'description' => esc_html__( 'Hierarchical numbering such as 1, 1.1, 1.2, 2.', 'uplink-extras-for-bricks' ),
        ];
        $this->controls['layout'] = [
            'group' => 'toc_layout',
            'label' => esc_html__( 'Mode', 'uplink-extras-for-bricks' ),
            'type' => 'select',
            'default' => 'responsive',
            'options' => [ 'responsive' => 'Responsive', 'rail' => 'Rail only', 'pill' => 'Pill only' ],
            'clearable' => false,
            'rerender' => true,
        ];
        $this->controls['breakpoint'] = [
            'group' => 'toc_layout',
            'label' => esc_html__( 'Breakpoint (px)', 'uplink-extras-for-bricks' ),
            'type' => 'number',
            'default' => 768,
            'min' => 0,
            'step' => 1,
            'required' => [ 'layout', '=', 'responsive' ],
            'rerender' => true,
            'description' => esc_html__( 'Below this width, use the bottom pill and sheet. Zero keeps the rail at every width.', 'uplink-extras-for-bricks' ),
        ];
        $this->controls['marker'] = [
            'group' => 'toc_layout',
            'label' => esc_html__( 'Sliding marker and progress ring', 'uplink-extras-for-bricks' ),
            'type' => 'checkbox',
            'default' => true,
            'rerender' => true,
        ];
        $this->controls['offset'] = [
            'group' => 'toc_behavior',
            'label' => esc_html__( 'Scroll offset', 'uplink-extras-for-bricks' ),
            'type' => 'text',
            'hasDynamicData' => false,
            'rerender' => true,
            'description' => esc_html__( 'Examples: 80, 5rem, var(--header-height). Empty uses the heading scroll-margin-top.', 'uplink-extras-for-bricks' ),
        ];
        $this->controls['updateHash'] = [
            'group' => 'toc_behavior',
            'label' => esc_html__( 'Update URL hash', 'uplink-extras-for-bricks' ),
            'type' => 'checkbox',
            'default' => false,
            'rerender' => true,
            'description' => esc_html__( 'Replace the current history entry with the heading hash on click.', 'uplink-extras-for-bricks' ),
        ];
        $this->controls['panelWidth'] = [
            'group' => 'toc_panel',
            'label' => esc_html__( 'Panel width', 'uplink-extras-for-bricks' ),
            'type' => 'number',
            'css' => [ [ 'property' => '--toc-panel-width', 'selector' => '' ] ],
            'units' => true,
            'default' => '256px',
        ];
        $this->controls['panelRadius'] = [
            'group' => 'toc_panel',
            'label' => esc_html__( 'Panel radius', 'uplink-extras-for-bricks' ),
            'type' => 'select',
            'css' => [ [ 'property' => '--toc-panel-radius', 'selector' => '' ] ],
            'default' => 'var(--radius-s, 12px)',
            'options' => [ '0px' => 'None', 'var(--radius-xs, 4px)' => 'XS', 'var(--radius-s, 12px)' => 'S', 'var(--radius-m, 16px)' => 'M', 'var(--radius-l, 24px)' => 'L', 'var(--radius-xl, 32px)' => 'XL' ],
            'clearable' => false,
        ];
        $this->controls['panelPadding'] = [
            'group' => 'toc_panel',
            'label' => esc_html__( 'Panel padding', 'uplink-extras-for-bricks' ),
            'type' => 'number',
            'css' => [ [ 'property' => '--toc-panel-padding', 'selector' => '' ] ],
            'units' => true,
            'placeholder' => '0.75rem',
        ];
        $this->controls['panelGap'] = [
            'group' => 'toc_panel',
            'label' => esc_html__( 'Panel gap', 'uplink-extras-for-bricks' ),
            'type' => 'number',
            'css' => [ [ 'property' => '--toc-panel-gap', 'selector' => '' ] ],
            'units' => true,
            'placeholder' => '0.5rem',
        ];
        $this->controls['inset'] = [
            'group' => 'toc_panel',
            'label' => esc_html__( 'Viewport inset', 'uplink-extras-for-bricks' ),
            'type' => 'number',
            'css' => [ [ 'property' => '--toc-inset', 'selector' => '' ] ],
            'units' => true,
            'placeholder' => '1rem',
        ];
        $this->controls['zIndex'] = [
            'group' => 'toc_panel',
            'label' => esc_html__( 'Stacking order', 'uplink-extras-for-bricks' ),
            'type' => 'number',
            'css' => [ [ 'property' => '--toc-z-index', 'selector' => '' ] ],
            'min' => 0,
            'placeholder' => '50',
        ];
        $this->controls['panelBackground'] = [
            'group' => 'toc_panel',
            'label' => esc_html__( 'Panel background', 'uplink-extras-for-bricks' ),
            'type' => 'color',
            'css' => [ [ 'property' => '--toc-panel-bg', 'selector' => '' ] ],
        ];
        $this->controls['panelBorder'] = [
            'group' => 'toc_panel',
            'label' => esc_html__( 'Panel border color', 'uplink-extras-for-bricks' ),
            'type' => 'color',
            'css' => [ [ 'property' => '--toc-panel-border', 'selector' => '' ] ],
        ];
        $this->controls['scrimColor'] = [
            'group' => 'toc_panel',
            'label' => esc_html__( 'Scrim color', 'uplink-extras-for-bricks' ),
            'type' => 'color',
            'css' => [ [ 'property' => '--toc-scrim', 'selector' => '' ] ],
        ];
        $this->controls['lineWidth'] = [
            'group' => 'toc_rail',
            'label' => esc_html__( 'Line width', 'uplink-extras-for-bricks' ),
            'type' => 'number',
            'css' => [ [ 'property' => '--toc-line-width', 'selector' => '' ] ],
            'units' => true,
            'placeholder' => '16px',
            'default' => '16px',
        ];
        $this->controls['lineStep'] = [
            'group' => 'toc_rail',
            'label' => esc_html__( 'Nested line shortening', 'uplink-extras-for-bricks' ),
            'type' => 'number',
            'css' => [ [ 'property' => '--toc-line-step', 'selector' => '' ] ],
            'units' => true,
            'placeholder' => '5px',
        ];
        $this->controls['lineThickness'] = [
            'group' => 'toc_rail',
            'label' => esc_html__( 'Line thickness', 'uplink-extras-for-bricks' ),
            'type' => 'number',
            'css' => [ [ 'property' => '--toc-line-thickness', 'selector' => '' ] ],
            'units' => true,
            'placeholder' => '2px',
        ];
        $this->controls['lineGap'] = [
            'group' => 'toc_rail',
            'label' => esc_html__( 'Line gap', 'uplink-extras-for-bricks' ),
            'type' => 'number',
            'css' => [ [ 'property' => '--toc-line-gap', 'selector' => '' ] ],
            'units' => true,
            'placeholder' => '8px',
        ];
        $this->controls['markerWidth'] = [
            'group' => 'toc_rail',
            'label' => esc_html__( 'Marker width', 'uplink-extras-for-bricks' ),
            'type' => 'number',
            'css' => [ [ 'property' => '--toc-marker-width', 'selector' => '' ] ],
            'units' => true,
            'placeholder' => '22px',
        ];
        $this->controls['lineColor'] = [
            'group' => 'toc_rail',
            'label' => esc_html__( 'Line color', 'uplink-extras-for-bricks' ),
            'type' => 'color',
            'css' => [ [ 'property' => '--toc-line-color', 'selector' => '' ] ],
        ];
        $this->controls['activeLineColor'] = [
            'group' => 'toc_rail',
            'label' => esc_html__( 'Active line color', 'uplink-extras-for-bricks' ),
            'type' => 'color',
            'css' => [ [ 'property' => '--toc-line-active-color', 'selector' => '' ] ],
        ];
        $this->controls['markerColor'] = [
            'group' => 'toc_rail',
            'label' => esc_html__( 'Marker color', 'uplink-extras-for-bricks' ),
            'type' => 'color',
            'css' => [ [ 'property' => '--toc-marker-color', 'selector' => '' ] ],
        ];
        $this->controls['fontSize'] = [
            'group' => 'toc_links',
            'label' => esc_html__( 'Link font size', 'uplink-extras-for-bricks' ),
            'type' => 'number',
            'css' => [ [ 'property' => '--toc-font-size', 'selector' => '' ] ],
            'units' => true,
            'placeholder' => '0.8125rem',
        ];
        $this->controls['indent'] = [
            'group' => 'toc_links',
            'label' => esc_html__( 'Nested link indent', 'uplink-extras-for-bricks' ),
            'type' => 'number',
            'css' => [ [ 'property' => '--toc-indent', 'selector' => '' ] ],
            'units' => true,
            'placeholder' => '0.75rem',
        ];
        $this->controls['rowPadding'] = [
            'group' => 'toc_links',
            'label' => esc_html__( 'Row padding', 'uplink-extras-for-bricks' ),
            'type' => 'number',
            'css' => [ [ 'property' => '--toc-link-padding-block', 'selector' => '' ] ],
            'units' => true,
            'placeholder' => '0.3125rem',
        ];
        $this->controls['nestedRowPadding'] = [
            'group' => 'toc_links',
            'label' => esc_html__( 'Nested row padding', 'uplink-extras-for-bricks' ),
            'type' => 'number',
            'css' => [ [ 'property' => '--toc-nested-link-padding-block', 'selector' => '' ] ],
            'units' => true,
            'placeholder' => '0.3125rem',
        ];
        $this->controls['linkColor'] = [
            'group' => 'toc_links',
            'label' => esc_html__( 'Link color', 'uplink-extras-for-bricks' ),
            'type' => 'color',
            'css' => [ [ 'property' => '--toc-link-color', 'selector' => '' ] ],
        ];
        $this->controls['activeLinkColor'] = [
            'group' => 'toc_links',
            'label' => esc_html__( 'Active link color', 'uplink-extras-for-bricks' ),
            'type' => 'color',
            'css' => [ [ 'property' => '--toc-link-active-color', 'selector' => '' ] ],
        ];
        $this->controls['hoverBackground'] = [
            'group' => 'toc_links',
            'label' => esc_html__( 'Hover background', 'uplink-extras-for-bricks' ),
            'type' => 'color',
            'css' => [ [ 'property' => '--toc-link-hover-bg', 'selector' => '' ] ],
        ];
        $this->controls['activeBackground'] = [
            'group' => 'toc_links',
            'label' => esc_html__( 'Active background', 'uplink-extras-for-bricks' ),
            'type' => 'color',
            'css' => [ [ 'property' => '--toc-active-bg', 'selector' => '' ] ],
        ];
        $this->controls['indicatorBackground'] = [
            'group' => 'toc_links',
            'label' => esc_html__( 'Sliding row highlight', 'uplink-extras-for-bricks' ),
            'type' => 'color',
            'css' => [ [ 'property' => '--toc-indicator-bg', 'selector' => '' ] ],
        ];
        $this->controls['pillLabel'] = [
            'group' => 'toc_mobile',
            'label' => esc_html__( 'Pill label', 'uplink-extras-for-bricks' ),
            'type' => 'text',
            'default' => 'Contents',
            'rerender' => true,
        ];
        $this->controls['sheetWidth'] = [
            'group' => 'toc_mobile',
            'label' => esc_html__( 'Sheet width', 'uplink-extras-for-bricks' ),
            'type' => 'number',
            'css' => [ [ 'property' => '--toc-sheet-width', 'selector' => '' ] ],
            'units' => true,
            'placeholder' => '26rem',
        ];
        $this->controls['sheetRadius'] = [
            'group' => 'toc_mobile',
            'label' => esc_html__( 'Sheet radius', 'uplink-extras-for-bricks' ),
            'type' => 'number',
            'css' => [ [ 'property' => '--toc-sheet-radius', 'selector' => '' ] ],
            'units' => true,
            'placeholder' => '1.75rem',
        ];
        $this->controls['pillFontSize'] = [
            'group' => 'toc_mobile',
            'label' => esc_html__( 'Pill font size', 'uplink-extras-for-bricks' ),
            'type' => 'number',
            'css' => [ [ 'property' => '--toc-pill-font-size', 'selector' => '' ] ],
            'units' => true,
            'placeholder' => '1rem',
        ];
        $this->controls['ringSize'] = [
            'group' => 'toc_mobile',
            'label' => esc_html__( 'Progress ring size', 'uplink-extras-for-bricks' ),
            'type' => 'number',
            'css' => [ [ 'property' => '--toc-ring-size', 'selector' => '' ] ],
            'units' => true,
            'placeholder' => '1.25em',
        ];
        $this->controls['ringColor'] = [
            'group' => 'toc_mobile',
            'label' => esc_html__( 'Ring color', 'uplink-extras-for-bricks' ),
            'type' => 'color',
            'css' => [ [ 'property' => '--toc-ring-color', 'selector' => '' ] ],
        ];
        $this->controls['ringTrackColor'] = [
            'group' => 'toc_mobile',
            'label' => esc_html__( 'Ring track color', 'uplink-extras-for-bricks' ),
            'type' => 'color',
            'css' => [ [ 'property' => '--toc-ring-track-color', 'selector' => '' ] ],
        ];
    }

    public function enqueue_scripts() {
        \UplinkExtrasBricks\enqueue_toc_assets();
    }

    public function render() {
        $s = $this->settings;
        $layout = $s['layout'] ?? 'responsive';
        if ( ! in_array( $layout, [ 'responsive', 'rail', 'pill' ], true ) ) { $layout = 'responsive'; }
        $title = ! empty( $s['showTitle'] ) ? $this->render_dynamic_data( $s['title'] ?? 'On This Page' ) : '';
        $this->set_attribute( '_root', 'class', 'upx-toc' );
        foreach ( preg_split( '/\s+/', trim( $s['tocClass'] ?? '' ), -1, PREG_SPLIT_NO_EMPTY ) as $class ) {
            $this->set_attribute( '_root', 'class', sanitize_html_class( $class ) );
        }
        $attributes = [
            'data-content' => $s['contentSelector'] ?? 'main',
            'data-headings' => $s['headings'] ?? 'h2, h3',
            'data-exclude' => $s['exclude'] ?? '',
            'data-min' => (string) max( 1, absint( $s['minHeadings'] ?? 2 ) ),
            'data-title' => $title,
            'data-nav-label' => $this->render_dynamic_data( $s['navLabel'] ?? esc_html__( 'Table of contents', 'uplink-extras-for-bricks' ) ),
            'data-pill-label' => $this->render_dynamic_data( $s['pillLabel'] ?? esc_html__( 'Contents', 'uplink-extras-for-bricks' ) ),
            'data-numbered' => ! empty( $s['numbered'] ) ? 'true' : 'false',
            'data-marker' => ! empty( $s['marker'] ) ? 'true' : 'false',
            'data-breakpoint' => (string) absint( $s['breakpoint'] ?? 768 ),
            'data-offset' => $s['offset'] ?? '',
            'data-update-hash' => ! empty( $s['updateHash'] ) ? 'true' : 'false',
            'data-layout' => $layout,
            'data-state' => 'closed',
        ];
        foreach ( $attributes as $name => $value ) { $this->set_attribute( '_root', $name, $value ); }
        echo '<nav ' . $this->render_attributes( '_root' ) . '>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Bricks escapes rendered element attributes.
        echo '<button type="button" aria-expanded="false" class="upx-toc__rail"><span aria-hidden="true" class="upx-toc__marker"></span></button><button type="button" aria-expanded="false" class="upx-toc__pill"><svg viewBox="0 0 20 20" aria-hidden="true" class="upx-toc__ring"><circle cx="10" cy="10" r="8" class="upx-toc__ring-track"></circle><circle cx="10" cy="10" r="8" pathLength="1" class="upx-toc__ring-fill"></circle></svg><span class="upx-toc__pill-label">';
        echo esc_html__( 'Contents', 'uplink-extras-for-bricks' );
        echo '</span><svg viewBox="0 0 16 16" aria-hidden="true" class="upx-toc__pill-icon"><path d="M4 10l4-4 4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg></button><div class="upx-toc__panel"><div class="upx-toc__sheet"><div class="upx-toc__header"><p class="upx-toc__title"></p><button type="button" aria-label="';
        echo esc_attr__( 'Close', 'uplink-extras-for-bricks' );
        echo '" class="upx-toc__close"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"></path></svg></button></div><ol role="list" class="upx-toc__list"></ol></div></div>';
        echo '</nav>';
    }
}
