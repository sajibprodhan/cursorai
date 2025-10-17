/**
 * Giopio Unified Product Filter - Dynamic Attribute Support
 * @package Giopio Product Filter Plugin
 */

(function($) {
    'use strict';

    /**
     * Global Filter Manager - Manages all filter widgets together
     */
    class GiopioFilterManager {
        constructor() {
            this.widgets = [];
            this.config = {};
            this.attributes = new Set(); // Store all detected attributes dynamically
            
            this.init();
        }

        init() {
            console.log('🚀 Initializing Giopio Filter Manager');
            
            // Check if in editor mode
            const isEditor = this.isElementorEditor();
            if (isEditor) {
                console.log('🎨 Running in Elementor Editor Mode - Filtering disabled');
                // Add visual indicator class
                $('body').addClass('giopio-editor-mode');
            }
            
            // Collect all filter widgets
            this.collectWidgets();
            
            // Detect all attributes dynamically
            this.detectAttributes();
            
            // Bind events to existing buttons ONLY (no auto-creation)
            this.bindEvents();
            
            // Load active filters from URL (skip in editor mode)
            if (!isEditor) {
                this.loadActiveFilters();
            }
        }

        /**
         * Collect all filter widgets on page
         */
        collectWidgets() {
            const self = this;
            
            // First, try to get master config from Filter Button Widget
            const $buttonWidget = $('.giopio-filter-buttons[data-config]');
            if ($buttonWidget.length > 0) {
                const buttonConfig = $buttonWidget.first().data('config');
                if (buttonConfig && buttonConfig.is_master) {
                    self.config = buttonConfig;
                    // Sanitize target selector
                    self.config.target_selector = self.sanitizeSelector(self.config.target_selector);
                    console.log('🎯 Using MASTER config from Filter Button:', self.config);
                }
            }
            
            // Collect all filter widgets
            $('.giopio-filter-widget').each(function() {
                const $widget = $(this);
                const config = $widget.data('config') || {};
                
                self.widgets.push({
                    $element: $widget,
                    config: config,
                    type: self.getWidgetType($widget)
                });
                
                // Fallback: Use first widget's config if no master config found
                if (Object.keys(self.config).length === 0) {
                    self.config = config;
                    self.config.target_selector = self.sanitizeSelector(self.config.target_selector);
                }
            });
            
            console.log(`📦 Found ${this.widgets.length} filter widgets`, this.widgets);
            console.log('⚙️ Using config:', this.config);
        }

        /**
         * Sanitize CSS selector - add proper prefix if missing
         */
        sanitizeSelector(selector) {
            if (!selector) {
                return '.elementor-loop-container';
            }
            
            // Trim whitespace
            selector = selector.trim();
            
            // If it doesn't start with . or # or other valid selector prefix, assume it's a class
            if (!selector.match(/^[.#[\w]/) && !selector.includes(' ')) {
                selector = '.' + selector;
                console.log('✅ Auto-prefixed selector with dot:', selector);
            }
            
            return selector;
        }

        /**
         * Determine widget type
         */
        getWidgetType($widget) {
            if ($widget.hasClass('giopio-category-filter')) return 'category';
            if ($widget.hasClass('giopio-price-filter')) return 'price';
            if ($widget.hasClass('giopio-attribute-filter')) return 'attribute';
            if ($widget.hasClass('giopio-tag-filter')) return 'tag';
            return 'unknown';
        }

        /**
         * Dynamically detect all WooCommerce attributes on page
         */
        detectAttributes() {
            const self = this;
            
            // Find all attribute filter inputs
            $('.giopio-filter-input[data-filter-type="attribute"]').each(function() {
                const attrSlug = $(this).data('attribute');
                if (attrSlug) {
                    self.attributes.add(attrSlug);
                }
            });
            
            // Also check tag buttons
            $('.giopio-tag-btn[data-filter-type="attribute"]').each(function() {
                const attrSlug = $(this).data('attribute');
                if (attrSlug) {
                    self.attributes.add(attrSlug);
                }
            });
            
            // Also check dropdowns
            $('.giopio-filter-dropdown[data-filter-type="attribute"]').each(function() {
                const attrSlug = $(this).data('attribute');
                if (attrSlug) {
                    self.attributes.add(attrSlug);
                }
            });
            
            console.log('🏷️ Detected attributes:', Array.from(this.attributes));
        }

        /**
         * Bind all events to existing buttons ONLY
         */
        bindEvents() {
            const self = this;
            const isEditorMode = this.isElementorEditor();
            
            // Bind to ALL filter buttons (no global button creation)
            $('.giopio-filter-btn').off('click.giopio').on('click.giopio', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                // Prevent action in editor mode
                if (isEditorMode) {
                    console.log('🔒 Button disabled in Editor Mode');
                    return false;
                }
                
                console.log('🔥 Filter Button Clicked!');
                self.applyAllFilters();
            });
            
            // Bind reset buttons
            $('.giopio-reset-btn').off('click.giopio').on('click.giopio', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                // Prevent action in editor mode
                if (isEditorMode) {
                    console.log('🔒 Reset disabled in Editor Mode');
                    return false;
                }
                
                console.log('🔄 Reset Button Clicked!');
                self.resetAllFilters();
            });
            
            // Update price sliders
            $('.giopio-price-slider-min, .giopio-price-slider-max').off('input.giopio').on('input.giopio', function() {
                self.updatePriceSlider($(this).closest('.giopio-filter-widget'));
            });
            
            // Tag toggles (for button style)
            $('.giopio-tag-btn[data-filter-type]').off('click.giopio').on('click.giopio', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                // Only toggle visual state in editor mode, don't filter
                if (isEditorMode) {
                    $(this).toggleClass('active');
                    return false;
                }
                
                $(this).toggleClass('active');
            });
            
            console.log('✅ All events bound to existing buttons');
            if (isEditorMode) {
                console.log('🔒 Filtering disabled in Elementor Editor Mode');
            }
        }

        /**
         * Check if in Elementor editor mode
         */
        isElementorEditor() {
            return typeof elementorFrontend !== 'undefined' && elementorFrontend.isEditMode();
        }

        /**
         * Update price slider UI
         */
        updatePriceSlider($widget) {
            const $minSlider = $widget.find('.giopio-price-slider-min');
            const $maxSlider = $widget.find('.giopio-price-slider-max');
            const $minDisplay = $widget.find('.giopio-min-price');
            const $maxDisplay = $widget.find('.giopio-max-price');
            const $rangeTrack = $widget.find('.giopio-price-slider-range');
            
            if (!$minSlider.length || !$maxSlider.length) return;
            
            let minVal = parseInt($minSlider.val());
            let maxVal = parseInt($maxSlider.val());
            const minAttr = parseInt($minSlider.attr('min'));
            const maxAttr = parseInt($maxSlider.attr('max'));
            
            // Prevent overlapping
            if (minVal > maxVal - 10) {
                minVal = maxVal - 10;
                $minSlider.val(minVal);
            }
            
            // Update displays
            $minDisplay.text(minVal);
            $maxDisplay.text(maxVal);
            
            // Update visual range
            const minPercent = ((minVal - minAttr) / (maxAttr - minAttr)) * 100;
            const maxPercent = ((maxVal - minAttr) / (maxAttr - minAttr)) * 100;
            
            $rangeTrack.css({
                'left': minPercent + '%',
                'width': (maxPercent - minPercent) + '%'
            });
        }

        /**
         * Collect filters from ALL widgets (DYNAMIC ATTRIBUTES)
         */
        getAllActiveFilters() {
            const filters = {
                categories: [],
                attributes: {}, // Dynamic attributes object
                tags: [],
                min_price: null,
                max_price: null
            };

            // Categories
            $('input[name="giopio_product_cat[]"]:checked').each(function() {
                filters.categories.push($(this).val());
            });
            
            // DYNAMIC ATTRIBUTES - Loop through all detected attributes
            this.attributes.forEach(attrSlug => {
                const values = [];
                
                // Checkboxes
                $(`input[name="giopio_${attrSlug}[]"]:checked`).each(function() {
                    values.push($(this).val());
                });
                
                // Tag Buttons
                $(`.giopio-tag-btn.active[data-attribute="${attrSlug}"]`).each(function() {
                    values.push($(this).data('value'));
                });
                
                // Dropdown
                const dropdownVal = $(`.giopio-filter-dropdown[data-attribute="${attrSlug}"]`).val();
                if (dropdownVal) {
                    values.push(dropdownVal);
                }
                
                // Only add if values exist
                if (values.length > 0) {
                    filters.attributes[attrSlug] = values;
                }
            });
            
            // Tags (product_tag taxonomy)
            $('.giopio-tag-btn.active[data-tag]').each(function() {
                const tag = $(this).data('tag');
                if (tag) {
                    filters.tags.push(tag);
                }
            });

            // Price range
            const $priceWidget = $('.giopio-price-filter');
            if ($priceWidget.length) {
                filters.min_price = $priceWidget.find('.giopio-min-price').text();
                filters.max_price = $priceWidget.find('.giopio-max-price').text();
            }

            console.log('📋 All Active Filters:', filters);
            return filters;
        }

        /**
         * Apply all filters together
         */
        applyAllFilters() {
            console.log('🎯 Applying ALL filters...');
            
            const filters = this.getAllActiveFilters();

            // Trigger event
            $(document).trigger('giopio/filter/before-apply', [filters]);

            // Check AJAX mode
            if (this.config.ajax_enabled) {
                console.log('🌐 AJAX Mode');
                this.applyAjaxFilters(filters);
            } else {
                console.log('🔗 URL Mode');
                this.applyUrlFilters(filters);
            }
        }

        /**
         * AJAX filtering
         */
        applyAjaxFilters(filters, paged = 1) {
            console.log('📡 AJAX Request Starting...');
            
            const targetSelector = this.config.target_selector || '.elementor-loop-container';
            console.log('🎯 Target Selector:', targetSelector);
            
            const $targetContainer = $(targetSelector);
            console.log('📦 Found containers:', $targetContainer.length);
            
            if ($targetContainer.length === 0) {
                console.error('❌ Target container not found with selector:', targetSelector);
                console.log('💡 Available containers on page:');
                
                // Debug: Show available containers
                $('.elementor-loop-container').each(function(i) {
                    console.log(`  - .elementor-loop-container [${i}]`, this);
                });
                
                $('[class*="product"]').each(function(i) {
                    const classes = $(this).attr('class');
                    if (classes && classes.includes('container')) {
                        console.log(`  - ${classes}`, this);
                    }
                });
                
                alert(`❌ Target container "${targetSelector}" not found on page. Please check your Target Container Class setting.`);
                return;
            }
            
            const $applyBtn = $('.giopio-filter-btn');
            const $paginationContainer = $('.giopio-pagination-container');

            // Loading state
            const originalBtnText = $applyBtn.text();
            $applyBtn.text('Filtering...').prop('disabled', true);
            $targetContainer.addClass('giopio-loading');
            
            // Add loading overlay
            if ($targetContainer.find('.giopio-loading-overlay').length === 0) {
                $targetContainer.append('<div class="giopio-loading-overlay"><div class="giopio-spinner"></div></div>');
            }

            // Get posts per page from container or use default
            const postsPerPage = $targetContainer.data('posts-per-page') || 12;

            // AJAX request
            $.ajax({
                url: this.config.ajax_url || ajaxurl,
                type: 'POST',
                data: {
                    action: 'giopio_filter_products',
                    nonce: this.config.nonce,
                    filters: filters,
                    widget_id: this.config.widget_id,
                    paged: paged,
                    posts_per_page: postsPerPage
                },
                success: (response) => {
                    console.log('✅ AJAX Success:', response);
                    
                    if (response.success) {
                        // Update products
                        $targetContainer.html(response.data.html);
                        
                        // Update or create pagination
                        if (response.data.pagination) {
                            if ($paginationContainer.length > 0) {
                                $paginationContainer.html(response.data.pagination);
                            } else {
                                // Insert pagination after container
                                $targetContainer.after('<div class="giopio-pagination-container">' + response.data.pagination + '</div>');
                            }
                            
                            // Bind pagination clicks
                            this.bindPaginationEvents(filters);
                        } else {
                            $paginationContainer.remove();
                        }
                        
                        // Update URL
                        this.updateUrl(filters, paged);
                        
                        // Scroll to top of products
                        $('html, body').animate({
                            scrollTop: $targetContainer.offset().top - 100
                        }, 500);
                        
                        // Trigger event
                        $(document).trigger('giopio/filter/success', [filters, response.data]);
                        
                        // Re-initialize Elementor if needed
                        if (typeof elementorFrontend !== 'undefined') {
                            elementorFrontend.elementsHandler.runReadyTrigger($targetContainer);
                        }
                    } else {
                        console.error('❌ Filter Error:', response.data);
                        alert('Filter Error: ' + (response.data.message || 'Unknown error'));
                    }
                },
                error: (xhr, status, error) => {
                    console.error('❌ AJAX Error:', {xhr, status, error});
                    alert('Network Error: ' + error);
                },
                complete: () => {
                    console.log('🏁 AJAX Complete');
                    $applyBtn.text(originalBtnText).prop('disabled', false);
                    $targetContainer.removeClass('giopio-loading');
                    $targetContainer.find('.giopio-loading-overlay').remove();
                }
            });
        }

        /**
         * Bind pagination click events
         */
        bindPaginationEvents(filters) {
            const self = this;
            
            $('.giopio-pagination a').off('click.giopio-page').on('click.giopio-page', function(e) {
                e.preventDefault();
                
                // Extract page number from URL
                const url = new URL($(this).attr('href'), window.location.origin);
                const pageNum = url.searchParams.get('paged') || 1;
                
                console.log('📄 Loading page:', pageNum);
                
                // Trigger AJAX with new page
                self.applyAjaxFilters(filters, parseInt(pageNum));
            });
        }

        /**
         * URL-based filtering
         */
        applyUrlFilters(filters) {
            console.log('🔗 Redirecting with filters...');
            
            const url = this.buildFilterUrl(filters);
            const $applyBtn = $('.giopio-filter-btn');
            $applyBtn.text('Filtering...').prop('disabled', true);
            
            window.location.href = url.toString();
        }

        /**
         * Build URL with all filters (DYNAMIC ATTRIBUTES)
         */
        buildFilterUrl(filters) {
            const url = new URL(window.location.href);
            
            // Clear ALL existing filter params
            const baseParams = ['giopio_filters', 'product_cat', 'min_price', 'max_price', 'product_tag'];
            baseParams.forEach(param => url.searchParams.delete(param));
            
            // Clear all attribute params
            this.attributes.forEach(attrSlug => {
                url.searchParams.delete(attrSlug);
            });
            
            // Add filters
            if (filters.categories.length > 0) {
                url.searchParams.set('product_cat', filters.categories.join(','));
            }
            
            // DYNAMIC ATTRIBUTES
            if (filters.attributes) {
                Object.keys(filters.attributes).forEach(attrSlug => {
                    const values = filters.attributes[attrSlug];
                    if (values.length > 0) {
                        url.searchParams.set(attrSlug, values.join(','));
                    }
                });
            }
            
            if (filters.tags.length > 0) {
                url.searchParams.set('product_tag', filters.tags.join(','));
            }
            
            if (filters.min_price && filters.max_price) {
                url.searchParams.set('min_price', filters.min_price);
                url.searchParams.set('max_price', filters.max_price);
            }
            
            // Store full filter data
            url.searchParams.set('giopio_filters', JSON.stringify(filters));
            
            return url;
        }

        /**
         * Update URL without reload
         */
        updateUrl(filters, paged = 1) {
            const url = this.buildFilterUrl(filters);
            
            // Add page number if not page 1
            if (paged > 1) {
                url.searchParams.set('paged', paged);
            }
            
            window.history.pushState({}, '', url.toString());
        }

        /**
         * Load active filters from URL (DYNAMIC ATTRIBUTES)
         */
        loadActiveFilters() {
            const urlParams = new URLSearchParams(window.location.search);
            const filtersJson = urlParams.get('giopio_filters');
            
            if (!filtersJson) return;

            try {
                const filters = JSON.parse(filtersJson);
                console.log('📥 Loading filters from URL:', filters);
                
                // Apply categories
                if (filters.categories) {
                    filters.categories.forEach(cat => {
                        $(`input[name="giopio_product_cat[]"][value="${cat}"]`).prop('checked', true);
                    });
                }
                
                // DYNAMIC ATTRIBUTES
                if (filters.attributes) {
                    Object.keys(filters.attributes).forEach(attrSlug => {
                        const values = filters.attributes[attrSlug];
                        
                        values.forEach(value => {
                            // Checkboxes
                            $(`input[name="giopio_${attrSlug}[]"][value="${value}"]`).prop('checked', true);
                            
                            // Tag buttons
                            $(`.giopio-tag-btn[data-attribute="${attrSlug}"][data-value="${value}"]`).addClass('active');
                            
                            // Dropdown
                            $(`.giopio-filter-dropdown[data-attribute="${attrSlug}"]`).val(value);
                        });
                    });
                }
                
                // Tags
                if (filters.tags) {
                    filters.tags.forEach(tag => {
                        $(`.giopio-tag-btn[data-tag="${tag}"]`).addClass('active');
                    });
                }
                
                // Price range
                if (filters.min_price && filters.max_price) {
                    const $priceWidget = $('.giopio-price-filter');
                    $priceWidget.find('.giopio-price-slider-min').val(filters.min_price);
                    $priceWidget.find('.giopio-price-slider-max').val(filters.max_price);
                    this.updatePriceSlider($priceWidget);
                }
                
            } catch (e) {
                console.error('❌ Failed to parse filters:', e);
            }
        }

        /**
         * Reset all filters
         */
        resetAllFilters() {
            console.log('🔄 Resetting all filters');
            
            // Uncheck all
            $('.giopio-filter-input').prop('checked', false);
            $('.giopio-tag-btn').removeClass('active');
            
            // Reset dropdowns
            $('.giopio-filter-dropdown').val('');
            
            // Reset price sliders
            $('.giopio-price-slider-min').each(function() {
                $(this).val($(this).attr('min'));
            });
            $('.giopio-price-slider-max').each(function() {
                $(this).val($(this).attr('max'));
            });
            
            $('.giopio-price-filter').each((i, el) => {
                this.updatePriceSlider($(el));
            });
            
            // Clear URL and reload
            const url = new URL(window.location.href);
            const baseParams = ['giopio_filters', 'product_cat', 'min_price', 'max_price', 'product_tag'];
            baseParams.forEach(param => url.searchParams.delete(param));
            
            // Clear attribute params
            this.attributes.forEach(attrSlug => {
                url.searchParams.delete(attrSlug);
            });
            
            window.location.href = url.toString();
        }
    }

    /**
     * Initialize on document ready
     */
    $(document).ready(function() {
        // Prevent multiple initializations
        if (window.giopioFilterManager) {
            console.log('⚠️ Filter manager already exists');
            return;
        }
        
        // Create global filter manager
        window.giopioFilterManager = new GiopioFilterManager();
        
        console.log('✅ Giopio Filter System Ready');
    });

    /**
     * Re-initialize for Elementor preview
     */
    $(window).on('elementor/frontend/init', function() {
        elementorFrontend.hooks.addAction('frontend/element_ready/widget', function($scope) {
            if ($scope.find('.giopio-filter-widget').length || $scope.find('.giopio-filter-btn').length) {
                // Only reinitialize in editor mode
                if (elementorFrontend.isEditMode() && window.giopioFilterManager) {
                    console.log('🔄 Reinitializing in Elementor editor');
                    window.giopioFilterManager.init();
                }
            }
        });
    });

})(jQuery);
