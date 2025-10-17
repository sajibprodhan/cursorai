<?php
/**
 * @package  Giopio Product Filter Plugin
 */
namespace Inc\Elementor\Widgets;

use Inc\Elementor\Base_Filter_Widget;

if (!defined('ABSPATH')) exit;

/**
 * Filter Button Widget - Apply/Reset Filters
 * Now with MASTER AJAX CONTROL for all widgets
 */
class Filter_Button_Widget extends Base_Filter_Widget {

    public function get_name() {
        return 'giopio_filter_button';
    }

    public function get_title() {
        return __('GWC: Filter Button', 'giopio');
    }

    public function get_icon() {
        return 'eicon-button';
    }

    public function get_keywords() {
        return ['giopio', 'filter', 'button', 'apply', 'reset'];
    }

    protected function register_controls() {
        
        // Content Section
        $this->start_controls_section(
            'content_section',
            [
                'label' => __('Settings', 'giopio'),
                'tab' => \Elementor\Controls_Manager::TAB_CONTENT,
            ]
        );

        $this->add_control(
            'apply_button_text',
            [
                'label' => __('Apply Button Text', 'giopio'),
                'type' => \Elementor\Controls_Manager::TEXT,
                'default' => __('Apply Filters', 'giopio'),
            ]
        );

        $this->add_control(
            'show_reset_button',
            [
                'label' => __('Show Reset Button', 'giopio'),
                'type' => \Elementor\Controls_Manager::SWITCHER,
                'label_on' => __('Yes', 'giopio'),
                'label_off' => __('No', 'giopio'),
                'return_value' => 'yes',
                'default' => 'yes',
            ]
        );

        $this->add_control(
            'reset_button_text',
            [
                'label' => __('Reset Button Text', 'giopio'),
                'type' => \Elementor\Controls_Manager::TEXT,
                'default' => __('Reset', 'giopio'),
                'condition' => [
                    'show_reset_button' => 'yes',
                ],
            ]
        );

        $this->add_control(
            'button_layout',
            [
                'label' => __('Button Layout', 'giopio'),
                'type' => \Elementor\Controls_Manager::SELECT,
                'default' => 'horizontal',
                'options' => [
                    'horizontal' => __('Horizontal', 'giopio'),
                    'vertical' => __('Vertical', 'giopio'),
                ],
            ]
        );

        $this->add_control(
            'ajax_divider',
            [
                'type' => \Elementor\Controls_Manager::DIVIDER,
            ]
        );

        // ✅ MASTER AJAX CONTROL
        $this->add_control(
            'enable_ajax',
            [
                'label' => __('Enable AJAX (Master)', 'giopio'),
                'type' => \Elementor\Controls_Manager::SWITCHER,
                'label_on' => __('Yes', 'giopio'),
                'label_off' => __('No', 'giopio'),
                'return_value' => 'yes',
                'default' => 'no',
                'description' => __('This controls AJAX for ALL filter widgets on this page', 'giopio'),
            ]
        );

        $this->add_control(
            'target_selector',
            [
                'label' => __('Target Container Class', 'giopio'),
                'type' => \Elementor\Controls_Manager::TEXT,
                'default' => '.elementor-loop-container',
                'description' => __('CSS class of product container (with or without dot). Examples: my-products OR .my-products', 'giopio'),
                'placeholder' => 'my-product-grid OR .my-product-grid',
                'condition' => [
                    'enable_ajax' => 'yes',
                ],
            ]
        );

        $this->add_control(
            'selector_help',
            [
                'type' => \Elementor\Controls_Manager::RAW_HTML,
                'raw' => '<div style="background: #e3f2fd; padding: 10px; border-radius: 4px; margin-top: 10px;">
                    <strong>💡 Tip:</strong><br>
                    • You can enter class with or without dot: <code>my-class</code> or <code>.my-class</code><br>
                    • Default: <code>.elementor-loop-container</code><br>
                    • Make sure this class exists on your product grid container
                </div>',
                'condition' => [
                    'enable_ajax' => 'yes',
                ],
            ]
        );

        $this->end_controls_section();

        $this->register_style_controls();
        // Apply Button Style
        $this->start_controls_section(
            'apply_button_style',
            [
                'label' => __('Apply Button', 'giopio'),
                'tab' => \Elementor\Controls_Manager::TAB_STYLE,
            ]
        );

        $this->add_control(
            'apply_bg_color',
            [
                'label' => __('Background Color', 'giopio'),
                'type' => \Elementor\Controls_Manager::COLOR,
                'default' => '#EF4444',
                'selectors' => [
                    '{{WRAPPER}} .giopio-filter-btn' => 'background-color: {{VALUE}}',
                ],
            ]
        );

        $this->add_control(
            'apply_text_color',
            [
                'label' => __('Text Color', 'giopio'),
                'type' => \Elementor\Controls_Manager::COLOR,
                'default' => '#FFFFFF',
                'selectors' => [
                    '{{WRAPPER}} .giopio-filter-btn' => 'color: {{VALUE}}',
                ],
            ]
        );

        $this->add_group_control(
            \Elementor\Group_Control_Typography::get_type(),
            [
                'name' => 'apply_typography',
                'selector' => '{{WRAPPER}} .giopio-filter-btn',
            ]
        );

        $this->add_responsive_control(
            'apply_padding',
            [
                'label' => __('Padding', 'giopio'),
                'type' => \Elementor\Controls_Manager::DIMENSIONS,
                'size_units' => ['px', 'em', '%'],
                'selectors' => [
                    '{{WRAPPER}} .giopio-filter-btn' => 'padding: {{TOP}}{{UNIT}} {{RIGHT}}{{UNIT}} {{BOTTOM}}{{UNIT}} {{LEFT}}{{UNIT}};',
                ],
            ]
        );

        $this->add_control(
            'apply_border_radius',
            [
                'label' => __('Border Radius', 'giopio'),
                'type' => \Elementor\Controls_Manager::SLIDER,
                'size_units' => ['px', '%'],
                'range' => [
                    'px' => [
                        'min' => 0,
                        'max' => 50,
                    ],
                ],
                'default' => [
                    'size' => 5,
                    'unit' => 'px',
                ],
                'selectors' => [
                    '{{WRAPPER}} .giopio-filter-btn' => 'border-radius: {{SIZE}}{{UNIT}};',
                ],
            ]
        );

        $this->end_controls_section();

        // Reset Button Style
        $this->start_controls_section(
            'reset_button_style',
            [
                'label' => __('Reset Button', 'giopio'),
                'tab' => \Elementor\Controls_Manager::TAB_STYLE,
                'condition' => [
                    'show_reset_button' => 'yes',
                ],
            ]
        );

        $this->add_control(
            'reset_bg_color',
            [
                'label' => __('Background Color', 'giopio'),
                'type' => \Elementor\Controls_Manager::COLOR,
                'default' => '#6B7280',
                'selectors' => [
                    '{{WRAPPER}} .giopio-reset-btn' => 'background-color: {{VALUE}}',
                ],
            ]
        );

        $this->add_control(
            'reset_text_color',
            [
                'label' => __('Text Color', 'giopio'),
                'type' => \Elementor\Controls_Manager::COLOR,
                'default' => '#FFFFFF',
                'selectors' => [
                    '{{WRAPPER}} .giopio-reset-btn' => 'color: {{VALUE}}',
                ],
            ]
        );

        $this->add_group_control(
            \Elementor\Group_Control_Typography::get_type(),
            [
                'name' => 'reset_typography',
                'selector' => '{{WRAPPER}} .giopio-reset-btn',
            ]
        );

        $this->add_responsive_control(
            'reset_padding',
            [
                'label' => __('Padding', 'giopio'),
                'type' => \Elementor\Controls_Manager::DIMENSIONS,
                'size_units' => ['px', 'em', '%'],
                'selectors' => [
                    '{{WRAPPER}} .giopio-reset-btn' => 'padding: {{TOP}}{{UNIT}} {{RIGHT}}{{UNIT}} {{BOTTOM}}{{UNIT}} {{LEFT}}{{UNIT}};',
                ],
            ]
        );

        $this->add_control(
            'reset_border_radius',
            [
                'label' => __('Border Radius', 'giopio'),
                'type' => \Elementor\Controls_Manager::SLIDER,
                'size_units' => ['px', '%'],
                'range' => [
                    'px' => [
                        'min' => 0,
                        'max' => 50,
                    ],
                ],
                'default' => [
                    'size' => 5,
                    'unit' => 'px',
                ],
                'selectors' => [
                    '{{WRAPPER}} .giopio-reset-btn' => 'border-radius: {{SIZE}}{{UNIT}};',
                ],
            ]
        );

        $this->end_controls_section();
    }

    /**
     * Sanitize target selector input
     */
    private function sanitize_selector($selector) {
        if (empty($selector)) {
            return '.elementor-loop-container';
        }
        
        // Trim whitespace
        $selector = trim($selector);
        
        // If doesn't start with . or # or other valid selector, assume it's a class
        if (!preg_match('/^[.#\[]/', $selector)) {
            $selector = '.' . $selector;
        }
        
        return $selector;
    }

    protected function render() {
        $settings = $this->get_settings_for_display();
        
        $layout_class = $settings['button_layout'] === 'vertical' ? 'giopio-button-vertical' : 'giopio-button-horizontal';
        
        // ✅ Sanitize target selector
        $target_selector = $this->sanitize_selector($settings['target_selector']);
        
        // ✅ Build config with MASTER AJAX settings
        $widget_config = [
            'ajax_enabled' => ($settings['enable_ajax'] === 'yes'),
            'target_selector' => $target_selector,
            'ajax_url' => admin_url('admin-ajax.php'),
            'nonce' => wp_create_nonce('giopio_filter_nonce'),
            'is_master' => true, // Mark as master control
        ];
        ?>
        <div class="giopio-filter-buttons <?php echo esc_attr($layout_class); ?>"
             data-config='<?php echo wp_json_encode($widget_config); ?>'>
            
            <button type="button" class="giopio-filter-btn">
                <?php echo esc_html($settings['apply_button_text']); ?>
            </button>
            
            <?php if ($settings['show_reset_button'] === 'yes') : ?>
                <button type="button" class="giopio-reset-btn">
                    <?php echo esc_html($settings['reset_button_text']); ?>
                </button>
            <?php endif; ?>
        </div>
        <?php
    }

    protected function content_template() {
        ?>
        <# 
        var layoutClass = settings.button_layout === 'vertical' ? 'giopio-button-vertical' : 'giopio-button-horizontal';
        #>
        <div class="giopio-filter-buttons {{{ layoutClass }}}">
            <button type="button" class="giopio-filter-btn">
                {{{ settings.apply_button_text }}}
            </button>
            
            <# if (settings.show_reset_button === 'yes') { #>
                <button type="button" class="giopio-reset-btn">
                    {{{ settings.reset_button_text }}}
                </button>
            <# } #>
        </div>
        <?php
    }
}
