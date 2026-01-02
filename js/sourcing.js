/**
 * Sourcing Module
 * Service Provider Directory & RFP Management
 * 
 * This module handles:
 * - Vendor directory listing with search and filtering
 * - Category-based organization
 * - RFP template rendering and form handling
 * - PDF generation and email functionality
 * - RFP submission storage
 */

const Sourcing = {
    // Module state
    state: {
        vendors: [],
        categories: [],
        templates: [],
        savedRfps: [],
        filters: {
            search: '',
            category: 'all',
            sortBy: 'name'
        },
        selectedVendor: null,
        selectedTemplate: null,
        initialized: false,
        loading: false
    },

    /**
     * Initialize the Sourcing module
     */
    async initialize() {
        if (this.state.initialized) {
            console.log('Sourcing module already initialized');
            return;
        }

        console.log('Initializing Sourcing module...');
        this.state.loading = true;
        this.renderLoadingState();

        try {
            // Load all data in parallel
            await Promise.all([
                this.loadCategories(),
                this.loadVendors(),
                this.loadTemplates(),
                this.loadSavedRfps()
            ]);

            // Render the UI
            this.renderCategoryPills();
            this.renderVendorCards();
            this.setupEventListeners();
            this.updateStats();

            this.state.initialized = true;
            this.state.loading = false;
            console.log('Sourcing module initialized successfully');
        } catch (error) {
            console.error('Error initializing Sourcing module:', error);
            this.renderErrorState(error);
        }
    },

    /**
     * Load service categories from API
     */
    async loadCategories() {
        try {
            const response = await fetch('tables/sourcing_service_categories?limit=100&sort=display_order');
            const result = await response.json();
            this.state.categories = (result.data || []).filter(c => c.is_active !== false);
            console.log(`Loaded ${this.state.categories.length} categories`);
        } catch (error) {
            console.error('Error loading categories:', error);
            this.state.categories = [];
        }
    },

    /**
     * Load vendors from API
     */
    async loadVendors() {
        try {
            const response = await fetch('tables/sourcing_vendors?limit=500&sort=vendor_name');
            const result = await response.json();
            // Filter out inactive vendors AND vendors with empty/undefined vendor_name
            this.state.vendors = (result.data || []).filter(v => 
                v.is_active !== false && 
                v.vendor_name && 
                v.vendor_name.trim() !== '' &&
                v.vendor_name !== 'undefined'
            );
            console.log(`Loaded ${this.state.vendors.length} vendors`);
        } catch (error) {
            console.error('Error loading vendors:', error);
            this.state.vendors = [];
        }
    },

    /**
     * Load RFP templates from API
     */
    async loadTemplates() {
        try {
            const response = await fetch('tables/sourcing_rfp_templates?limit=100&sort=display_order');
            const result = await response.json();
            this.state.templates = (result.data || []).filter(t => t.is_active !== false);
            console.log(`Loaded ${this.state.templates.length} RFP templates`);
        } catch (error) {
            console.error('Error loading templates:', error);
            this.state.templates = [];
        }
    },

    /**
     * Load saved RFPs for current user (stored by email)
     */
    async loadSavedRfps() {
        try {
            const user = AuthService.getCurrentUser();
            if (!user || !user.email) {
                this.state.savedRfps = [];
                return;
            }

            const response = await fetch(`tables/sourcing_rfp_submissions?limit=100&search=${encodeURIComponent(user.email)}`);
            const result = await response.json();
            this.state.savedRfps = (result.data || []).filter(r => r.submitted_by_email === user.email);
            console.log(`Loaded ${this.state.savedRfps.length} saved RFPs`);
        } catch (error) {
            console.error('Error loading saved RFPs:', error);
            this.state.savedRfps = [];
        }
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Search input
        const searchInput = document.getElementById('sourcingSearch');
        if (searchInput) {
            let debounceTimer;
            searchInput.addEventListener('input', (e) => {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                    this.state.filters.search = e.target.value.trim().toLowerCase();
                    this.renderVendorCards();
                    this.updateStats();
                }, 300);
            });
        }

        // Sort select
        const sortSelect = document.getElementById('sourcingSortBy');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.state.filters.sortBy = e.target.value;
                this.renderVendorCards();
            });
        }

        // Close modal on overlay click
        const modalOverlay = document.getElementById('rfpModalOverlay');
        if (modalOverlay) {
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) {
                    this.closeRfpModal();
                }
            });
        }

        // Close modal button
        const closeBtn = document.getElementById('rfpModalClose');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeRfpModal());
        }

        // Escape key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeRfpModal();
            }
        });
    },

    /**
     * Render category filter pills
     */
    renderCategoryPills() {
        const container = document.getElementById('sourcingCategoryPills');
        if (!container) return;

        // Count vendors per category using segments array
        const categoryCounts = {};
        this.state.vendors.forEach(vendor => {
            const segments = vendor.segments || [];
            segments.forEach(seg => {
                categoryCounts[seg] = (categoryCounts[seg] || 0) + 1;
            });
        });

        // Sort categories by count (largest to smallest)
        const sortedCategories = [...this.state.categories].sort((a, b) => {
            const countA = categoryCounts[a.category_name] || 0;
            const countB = categoryCounts[b.category_name] || 0;
            return countB - countA; // Descending order
        });

        let html = `
            <button class="category-pill ${this.state.filters.category === 'all' ? 'active' : ''}" 
                    data-category="all" onclick="Sourcing.filterByCategory('all')">
                <i class="fas fa-th-large"></i>
                All
                <span class="pill-count">${this.state.vendors.length}</span>
            </button>
        `;

        sortedCategories.forEach(cat => {
            const count = categoryCounts[cat.category_name] || 0;
            const isActive = this.state.filters.category === cat.category_name;
            html += `
                <button class="category-pill ${isActive ? 'active' : ''}" 
                        data-category="${cat.category_name}"
                        onclick="Sourcing.filterByCategory('${this.escapeQuotes(cat.category_name)}')"
                        style="${isActive ? '' : `--pill-color: ${cat.color_hex}`}">
                    <i class="${cat.icon_class}"></i>
                    ${cat.short_name}
                    <span class="pill-count">${count}</span>
                </button>
            `;
        });

        container.innerHTML = html;
    },

    /**
     * Escape quotes for onclick handlers
     */
    escapeQuotes(str) {
        return str.replace(/'/g, "\\'");
    },

    /**
     * Filter by category
     */
    filterByCategory(category) {
        this.state.filters.category = category;
        this.renderCategoryPills();
        this.renderVendorCards();
        this.updateStats();
    },

    /**
     * Get filtered and sorted vendors
     */
    getFilteredVendors() {
        let vendors = [...this.state.vendors];

        // Filter by category (using segments array)
        if (this.state.filters.category !== 'all') {
            vendors = vendors.filter(v => {
                const segments = v.segments || [];
                return segments.includes(this.state.filters.category);
            });
        }

        // Filter by search
        if (this.state.filters.search) {
            const search = this.state.filters.search;
            vendors = vendors.filter(v => {
                return (v.vendor_name || '').toLowerCase().includes(search) ||
                       (v.email || '').toLowerCase().includes(search) ||
                       (v.website || '').toLowerCase().includes(search) ||
                       (v.segments || []).some(s => s.toLowerCase().includes(search));
            });
        }

        // Sort
        switch (this.state.filters.sortBy) {
            case 'name':
                vendors.sort((a, b) => (a.vendor_name || '').localeCompare(b.vendor_name || ''));
                break;
            case 'recent':
                vendors.sort((a, b) => (b.created_at || 0) - (a.created_at || 0));
                break;
            default:
                vendors.sort((a, b) => (a.vendor_name || '').localeCompare(b.vendor_name || ''));
        }

        return vendors;
    },

    /**
     * Render vendor cards
     */
    renderVendorCards() {
        const container = document.getElementById('sourcingVendorsGrid');
        if (!container) return;

        const vendors = this.getFilteredVendors();

        if (vendors.length === 0) {
            container.innerHTML = `
                <div class="sourcing-empty-state">
                    <i class="fas fa-search"></i>
                    <h3>No vendors found</h3>
                    <p>Try adjusting your search or filter criteria</p>
                </div>
            `;
            return;
        }

        let html = '';
        vendors.forEach(vendor => {
            html += this.createVendorCard(vendor);
        });

        container.innerHTML = html;
    },

    /**
     * Create a single vendor card HTML
     */
    createVendorCard(vendor) {
        const initials = this.getInitials(vendor.vendor_name);
        const initialsStyle = this.getInitialsStyle(vendor.vendor_name);
        const segments = vendor.segments || [];

        // Generate segment badges
        const segmentBadges = segments.slice(0, 2).map(seg => {
            const segClass = this.getSegmentClass(seg);
            return `<span class="vendor-category-badge ${segClass}">${seg}</span>`;
        }).join('');

        // Contact buttons - check for valid contact info (not "Contact via Website")
        const hasValidEmail = vendor.email && !vendor.email.toLowerCase().includes('contact via');
        const hasValidPhone = vendor.phone && !vendor.phone.toLowerCase().includes('contact via');
        const hasValidWebsite = vendor.website && vendor.website.trim();

        const websiteBtn = hasValidWebsite
            ? `<a href="${vendor.website.startsWith('http') ? vendor.website : 'https://' + vendor.website}" target="_blank" class="vendor-contact-btn" title="Visit Website"><i class="fas fa-globe"></i></a>`
            : `<span class="vendor-contact-btn disabled" title="No website"><i class="fas fa-globe"></i></span>`;

        const emailBtn = hasValidEmail
            ? `<a href="mailto:${vendor.email}" class="vendor-contact-btn" title="Send Email"><i class="fas fa-envelope"></i></a>`
            : `<span class="vendor-contact-btn disabled" title="No email"><i class="fas fa-envelope"></i></span>`;

        const phoneBtn = hasValidPhone
            ? `<a href="tel:${vendor.phone.split(',')[0].trim()}" class="vendor-contact-btn" title="Call"><i class="fas fa-phone"></i></a>`
            : `<span class="vendor-contact-btn disabled" title="No phone"><i class="fas fa-phone"></i></span>`;

        return `
            <div class="vendor-card" data-vendor-id="${vendor.id}">
                <div class="vendor-card-header">
                    <div class="vendor-info">
                        <h3 class="vendor-name">${vendor.vendor_name}</h3>
                        ${hasValidWebsite ? `<div class="vendor-location"><i class="fas fa-globe"></i>${this.formatWebsite(vendor.website)}</div>` : ''}
                    </div>
                </div>
                
                <div class="vendor-categories">
                    ${segmentBadges}
                    ${segments.length > 2 ? `<span class="vendor-category-badge" style="background:#f1f5f9;color:#64748b;">+${segments.length - 2}</span>` : ''}
                </div>
                
                <div class="vendor-actions-row">
                    <div class="vendor-contacts">
                        ${websiteBtn}
                        ${emailBtn}
                        ${phoneBtn}
                    </div>
                    <button class="vendor-rfp-btn" onclick="Sourcing.openRfpModal('${vendor.id}')">
                        <i class="fas fa-paper-plane"></i>
                        Send RFP
                    </button>
                </div>
            </div>
        `;
    },

    /**
     * Format website URL for display
     */
    formatWebsite(url) {
        if (!url) return '';
        return url.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '').split('/')[0];
    },

    /**
     * Get initials from company name - improved formula
     * Uses first letter of significant words, avoiding common words like "The", "India", etc.
     */
    getInitials(name) {
        if (!name) return '?';
        
        // Words to skip when generating initials
        const skipWords = ['the', 'and', 'of', 'for', 'in', 'pvt', 'ltd', 'inc', 'llp', 'llc', 'india', 'group', 'solutions', 'services', 'consulting', 'communications'];
        
        // Clean the name - remove parenthetical content for initials
        const cleanName = name.replace(/\([^)]*\)/g, '').trim();
        
        const words = cleanName.split(/[\s\-\.]+/)
            .filter(word => word.length > 0 && !skipWords.includes(word.toLowerCase()));
        
        if (words.length === 0) {
            // Fallback to first two characters of original name
            return name.substring(0, 2).toUpperCase();
        }
        
        if (words.length === 1) {
            // For single word, use first two characters
            return words[0].substring(0, 2).toUpperCase();
        }
        
        // Use first letter of first two significant words
        return words.slice(0, 2).map(word => word[0].toUpperCase()).join('');
    },

    /**
     * Generate consistent mild color style for vendor initials
     * Uses a single soft gray/slate color for clean, professional appearance
     */
    getInitialsStyle(name) {
        // Single mild color - clean, professional appearance
        return '';  // Now handled by CSS class
    },

    /**
     * Get CSS class for segment badge
     */
    getSegmentClass(segmentName) {
        const classMap = {
            'Staffing and CSO': 'seg-staffing',
            'Access & PSP': 'seg-access',
            'HEOR & Analytics': 'seg-heor',
            'Marketing & Digital': 'seg-marketing',
            'Regulatory': 'seg-regulatory',
            'Medical Writing': 'seg-medwriting',
            'Training': 'seg-training',
            'PR': 'seg-pr',
            'Events': 'seg-events',
            'Tech & SFA': 'seg-tech'
        };
        return classMap[segmentName] || 'seg-marketing';
    },

    /**
     * Get short name for segment
     */
    getSegmentShortName(segmentName) {
        const cat = this.state.categories.find(c => c.category_name === segmentName);
        return cat ? cat.short_name : segmentName;
    },

    /**
     * Update stats display
     */
    updateStats() {
        // Stats display removed - count now shown in the "All" filter pill
        // This method is kept for backward compatibility but does nothing
    },

    /**
     * Render loading state
     */
    renderLoadingState() {
        const container = document.getElementById('sourcingVendorsGrid');
        if (container) {
            container.innerHTML = `
                <div class="sourcing-loading">
                    <i class="fas fa-spinner fa-spin"></i>
                    <p>Loading service providers...</p>
                </div>
            `;
        }
        
        // Stats display removed - no longer needed
    },

    /**
     * Render error state
     */
    renderErrorState(error) {
        const container = document.getElementById('sourcingVendorsGrid');
        if (container) {
            container.innerHTML = `
                <div class="sourcing-empty-state">
                    <i class="fas fa-exclamation-triangle" style="color: #f59e0b;"></i>
                    <h3>Error loading data</h3>
                    <p>${error.message || 'Please try refreshing the page'}</p>
                </div>
            `;
        }
    },

    // ==========================================
    // RFP MODAL FUNCTIONALITY
    // ==========================================

    /**
     * Open RFP modal for a vendor
     */
    openRfpModal(vendorId) {
        const vendor = this.state.vendors.find(v => v.id === vendorId);
        if (!vendor) {
            console.error('Vendor not found:', vendorId);
            return;
        }

        this.state.selectedVendor = vendor;

        // Find matching template for vendor's primary segment
        const primarySegment = vendor.segments && vendor.segments[0];
        const template = this.state.templates.find(t => t.service_category === primarySegment) 
            || this.state.templates[0];
        
        this.state.selectedTemplate = template;

        // Update modal header
        const modalTitle = document.getElementById('rfpModalVendorName');
        const modalSubtitle = document.getElementById('rfpModalVendorCategory');
        if (modalTitle) modalTitle.textContent = `RFP for ${vendor.vendor_name}`;
        if (modalSubtitle) modalSubtitle.textContent = (vendor.segments || []).join(', ');

        // Populate template selector
        this.populateTemplateSelector();

        // Render form
        this.renderRfpForm();

        // Show modal
        const overlay = document.getElementById('rfpModalOverlay');
        if (overlay) {
            overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    },

    /**
     * Close RFP modal
     */
    closeRfpModal() {
        const overlay = document.getElementById('rfpModalOverlay');
        if (overlay) {
            overlay.classList.remove('active');
            document.body.style.overflow = '';
        }
        this.state.selectedVendor = null;
        this.state.selectedTemplate = null;
    },

    /**
     * Populate template selector dropdown
     */
    populateTemplateSelector() {
        const select = document.getElementById('rfpTemplateSelect');
        if (!select) return;

        let html = '';
        this.state.templates.forEach(template => {
            const selected = this.state.selectedTemplate && this.state.selectedTemplate.id === template.id;
            html += `<option value="${template.id}" ${selected ? 'selected' : ''}>${template.template_name}</option>`;
        });

        select.innerHTML = html;

        // Add change listener
        select.onchange = (e) => {
            const template = this.state.templates.find(t => t.id === e.target.value);
            if (template) {
                this.state.selectedTemplate = template;
                this.renderRfpForm();
            }
        };
    },

    /**
     * Render RFP form based on template
     */
    renderRfpForm() {
        const container = document.getElementById('rfpFormContainer');
        if (!container || !this.state.selectedTemplate) return;

        let content;
        try {
            content = typeof this.state.selectedTemplate.content === 'string' 
                ? JSON.parse(this.state.selectedTemplate.content)
                : this.state.selectedTemplate.content;
        } catch (e) {
            console.error('Error parsing template content:', e);
            container.innerHTML = '<p class="error">Error loading template</p>';
            return;
        }

        if (!content.sections) {
            container.innerHTML = '<p class="error">Invalid template format</p>';
            return;
        }

        let html = '';
        content.sections.forEach((section, index) => {
            html += `
                <div class="rfp-section" data-section-id="${section.id}">
                    <div class="rfp-section-header" onclick="Sourcing.toggleSection('${section.id}')">
                        <div>
                            <h3>${section.title}</h3>
                            ${section.description ? `<p>${section.description}</p>` : ''}
                        </div>
                        <i class="fas fa-chevron-down rfp-section-toggle"></i>
                    </div>
                    <div class="rfp-section-content">
                        ${this.renderSectionFields(section.fields)}
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    },

    /**
     * Render fields for a section
     */
    renderSectionFields(fields) {
        if (!fields || !Array.isArray(fields)) return '';

        return fields.map(field => {
            const required = field.required ? '<span class="required">*</span>' : '';
            
            switch (field.type) {
                case 'text':
                    return `
                        <div class="rfp-field">
                            <label for="rfp_${field.id}">${field.label}${required}</label>
                            <input type="text" id="rfp_${field.id}" name="${field.id}" 
                                   placeholder="${field.placeholder || ''}" 
                                   ${field.required ? 'required' : ''}>
                        </div>
                    `;

                case 'textarea':
                    return `
                        <div class="rfp-field">
                            <label for="rfp_${field.id}">${field.label}${required}</label>
                            <textarea id="rfp_${field.id}" name="${field.id}" 
                                      rows="${field.rows || 3}"
                                      placeholder="${field.placeholder || ''}"
                                      ${field.required ? 'required' : ''}></textarea>
                        </div>
                    `;

                case 'select':
                    const options = (field.options || []).map(opt => 
                        `<option value="${opt}">${opt}</option>`
                    ).join('');
                    return `
                        <div class="rfp-field">
                            <label for="rfp_${field.id}">${field.label}${required}</label>
                            <select id="rfp_${field.id}" name="${field.id}" ${field.required ? 'required' : ''}>
                                <option value="">Select...</option>
                                ${options}
                            </select>
                        </div>
                    `;

                case 'multiselect':
                    const pills = (field.options || []).map(opt => 
                        `<span class="rfp-multiselect-option" data-value="${opt}" onclick="Sourcing.toggleMultiSelect(this)">${opt}</span>`
                    ).join('');
                    return `
                        <div class="rfp-field">
                            <label>${field.label}${required}</label>
                            <div class="rfp-multiselect" id="rfp_${field.id}" data-field-id="${field.id}">
                                ${pills}
                            </div>
                        </div>
                    `;

                case 'date':
                    return `
                        <div class="rfp-field">
                            <label for="rfp_${field.id}">${field.label}${required}</label>
                            <input type="date" id="rfp_${field.id}" name="${field.id}" 
                                   ${field.required ? 'required' : ''}>
                        </div>
                    `;

                case 'static':
                    return `
                        <div class="rfp-field">
                            <label>${field.label}</label>
                            <div class="rfp-static-content">${field.content}</div>
                        </div>
                    `;

                default:
                    return '';
            }
        }).join('');
    },

    /**
     * Toggle section collapse
     */
    toggleSection(sectionId) {
        const section = document.querySelector(`.rfp-section[data-section-id="${sectionId}"]`);
        if (section) {
            section.classList.toggle('collapsed');
        }
    },

    /**
     * Toggle multi-select option
     */
    toggleMultiSelect(element) {
        element.classList.toggle('selected');
    },

    /**
     * Collect form data
     */
    collectFormData() {
        const formData = {};
        const container = document.getElementById('rfpFormContainer');
        if (!container) return formData;

        // Collect text inputs, textareas, selects, and dates
        container.querySelectorAll('input, textarea, select').forEach(el => {
            if (el.name) {
                formData[el.name] = el.value;
            }
        });

        // Collect multi-selects
        container.querySelectorAll('.rfp-multiselect').forEach(el => {
            const fieldId = el.dataset.fieldId;
            const selected = Array.from(el.querySelectorAll('.selected')).map(opt => opt.dataset.value);
            formData[fieldId] = selected;
        });

        return formData;
    },

    /**
     * Generate PDF from RFP form
     */
    async generatePdf() {
        const formData = this.collectFormData();
        const vendor = this.state.selectedVendor;
        const template = this.state.selectedTemplate;

        if (!vendor || !template) {
            alert('Error: Vendor or template not selected');
            return;
        }

        // Check if jsPDF is loaded
        if (typeof window.jspdf === 'undefined') {
            alert('PDF library not loaded. Please refresh the page and try again.');
            return;
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        // Title
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text(`Request for Proposal`, 20, 20);
        
        const primarySegment = vendor.segments && vendor.segments[0] || 'Services';
        doc.setFontSize(14);
        doc.setFont('helvetica', 'normal');
        doc.text(`To: ${vendor.vendor_name}`, 20, 30);
        doc.text(`Category: ${primarySegment}`, 20, 38);
        doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 46);

        // Add form data
        let yPos = 60;
        const lineHeight = 8;
        const pageHeight = 280;

        let content;
        try {
            content = typeof template.content === 'string' ? JSON.parse(template.content) : template.content;
        } catch (e) {
            console.error('Error parsing template:', e);
            return;
        }

        content.sections.forEach(section => {
            // Check if we need a new page
            if (yPos > pageHeight - 30) {
                doc.addPage();
                yPos = 20;
            }

            // Section title
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text(section.title, 20, yPos);
            yPos += lineHeight;

            // Section fields
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');

            section.fields.forEach(field => {
                if (field.type === 'static') {
                    // Skip static content in PDF or include as-is
                    return;
                }

                const value = formData[field.id];
                if (value && (Array.isArray(value) ? value.length > 0 : value.length > 0)) {
                    if (yPos > pageHeight - 20) {
                        doc.addPage();
                        yPos = 20;
                    }

                    const displayValue = Array.isArray(value) ? value.join(', ') : value;
                    const text = `${field.label}: ${displayValue}`;
                    
                    // Word wrap for long text
                    const lines = doc.splitTextToSize(text, 170);
                    lines.forEach(line => {
                        if (yPos > pageHeight - 10) {
                            doc.addPage();
                            yPos = 20;
                        }
                        doc.text(line, 20, yPos);
                        yPos += lineHeight - 2;
                    });
                    yPos += 4;
                }
            });

            yPos += 6;
        });

        // Save the PDF
        const fileName = `RFP_${vendor.company_name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
        doc.save(fileName);

        console.log('PDF generated:', fileName);
    },

    /**
     * Send RFP via email (mailto:)
     */
    sendEmail() {
        const formData = this.collectFormData();
        const vendor = this.state.selectedVendor;
        const template = this.state.selectedTemplate;

        if (!vendor) {
            alert('Error: Vendor not selected');
            return;
        }

        const hasValidEmail = vendor.email && !vendor.email.toLowerCase().includes('contact via');
        if (!hasValidEmail) {
            alert('This vendor does not have a direct email address. Please download the PDF and send manually or contact them via their website.');
            return;
        }

        // Build email subject
        const user = AuthService.getCurrentUser();
        const companyName = formData.company_overview ? formData.company_overview.split('\n')[0].substring(0, 50) : 'Our Company';
        const primarySegment = vendor.segments && vendor.segments[0] || 'Services';
        let subject = template.email_subject || `RFP: ${primarySegment} Services`;
        subject = subject.replace('{company_name}', companyName);

        // Build email body
        let body = `Dear ${vendor.vendor_name} Team,\n\n`;
        body += `We are pleased to invite you to submit a proposal for ${primarySegment} services.\n\n`;
        body += `Please find our requirements below:\n\n`;

        // Add key form data to email body
        let content;
        try {
            content = typeof template.content === 'string' ? JSON.parse(template.content) : template.content;
        } catch (e) {
            console.error('Error parsing template:', e);
            body += '[Form data could not be parsed]\n';
            content = { sections: [] };
        }

        content.sections.forEach(section => {
            if (section.id === 'questions') return; // Skip questions section in email

            body += `--- ${section.title} ---\n`;
            section.fields.forEach(field => {
                if (field.type === 'static') return;
                const value = formData[field.id];
                if (value && (Array.isArray(value) ? value.length > 0 : value.length > 0)) {
                    const displayValue = Array.isArray(value) ? value.join(', ') : value;
                    body += `${field.label}: ${displayValue}\n`;
                }
            });
            body += '\n';
        });

        body += `\nPlease let us know if you have any questions.\n\n`;
        body += `Best regards,\n${user ? user.full_name : 'The Team'}`;

        // Open mailto link
        const mailtoLink = `mailto:${vendor.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.location.href = mailtoLink;

        console.log('Email initiated to:', vendor.email);
    },

    /**
     * Save RFP as draft
     */
    async saveRfpDraft() {
        const formData = this.collectFormData();
        const vendor = this.state.selectedVendor;
        const template = this.state.selectedTemplate;
        const user = AuthService.getCurrentUser();

        if (!vendor || !template) {
            alert('Error: Vendor or template not selected');
            return;
        }

        if (!user || !user.email) {
            alert('You must be logged in to save RFPs');
            return;
        }

        try {
            const primarySegment = vendor.segments && vendor.segments[0] || '';
            const rfpSubmission = {
                vendor_id: vendor.id,
                vendor_name: vendor.vendor_name,
                template_id: template.id,
                template_name: template.template_name,
                service_category: primarySegment,
                submitted_by_email: user.email,
                submitted_by_name: user.full_name,
                rfp_data: JSON.stringify(formData),
                status: 'draft',
                notes: ''
            };

            const response = await fetch('tables/sourcing_rfp_submissions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(rfpSubmission)
            });

            if (response.ok) {
                alert('RFP saved as draft successfully!');
                await this.loadSavedRfps();
            } else {
                throw new Error('Failed to save RFP');
            }
        } catch (error) {
            console.error('Error saving RFP:', error);
            alert('Error saving RFP. Please try again.');
        }
    },

    /**
     * Download and Send (combined action)
     */
    async downloadAndSend() {
        // First generate PDF
        await this.generatePdf();
        
        // Then open email
        setTimeout(() => {
            this.sendEmail();
        }, 500);
    }
};

// Initialize when DOM is ready (will be called by App.js when tab is clicked)
// Sourcing.initialize();
