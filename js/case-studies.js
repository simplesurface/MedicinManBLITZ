/**
 * Case Studies Module
 * Market Monitoring App - Case Studies Dashboard
 * 
 * Provides interactive case study viewing including:
 * - Featured case study display
 * - Case study cards grid
 * - Filtering by category and company
 * - Modal overlay for detailed reading
 */

const CaseStudies = (function() {
    'use strict';

    // Module state
    let state = {
        currentTherapyArea: null,
        caseStudies: [],
        filteredStudies: [],
        selectedCategory: '',
        selectedCompany: '',
        searchQuery: '',
        isLoading: false,
        currentCaseStudy: null
    };

    // Category configurations with icons and colors
    const categoryConfig = {
        'Market Leadership Defense': { icon: 'fa-shield-alt', class: 'market-leadership' },
        'Challenger Strategy': { icon: 'fa-chess-knight', class: 'challenger' },
        'Product Launch Excellence': { icon: 'fa-rocket', class: 'innovation' },
        'Portfolio Strategy': { icon: 'fa-th-large', class: 'transformation' },
        'Pricing & Access': { icon: 'fa-tags', class: 'pricing' },
        'Innovation & Differentiation': { icon: 'fa-lightbulb', class: 'innovation' },
        'Strategic Transformation': { icon: 'fa-sync-alt', class: 'transformation' },
        'Market Entry': { icon: 'fa-door-open', class: 'market-entry' }
    };

    // Difficulty badge configurations
    const difficultyConfig = {
        'Bold Move': { class: 'bold-move' },
        'Calculated Risk': { class: 'calculated-risk' },
        'Steady Execution': { class: 'steady-execution' },
        'Market Evolution': { class: 'market-evolution' }
    };

    /**
     * Initialize the Case Studies module
     */
    function init() {
        console.log('[CaseStudies] Initializing module...');
        bindEvents();
        console.log('[CaseStudies] Module initialized, waiting for tab activation...');
    }

    /**
     * Bind DOM event listeners
     */
    function bindEvents() {
        // Category filter
        const categorySelect = document.getElementById('caseStudyCategoryFilter');
        if (categorySelect) {
            categorySelect.addEventListener('change', (e) => {
                state.selectedCategory = e.target.value;
                applyFilters();
            });
        }

        // Company filter
        const companySelect = document.getElementById('caseStudyCompanyFilter');
        if (companySelect) {
            companySelect.addEventListener('change', (e) => {
                state.selectedCompany = e.target.value;
                applyFilters();
            });
        }

        // Search input
        const searchInput = document.getElementById('caseStudySearch');
        if (searchInput) {
            searchInput.addEventListener('input', debounce((e) => {
                state.searchQuery = e.target.value.toLowerCase();
                applyFilters();
            }, 300));
        }

        // Modal close handlers
        const modalOverlay = document.getElementById('caseStudyModal');
        if (modalOverlay) {
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) {
                    closeModal();
                }
            });
        }

        const modalCloseBtn = document.getElementById('caseStudyModalClose');
        if (modalCloseBtn) {
            modalCloseBtn.addEventListener('click', closeModal);
        }

        // ESC key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && state.currentCaseStudy) {
                closeModal();
            }
        });
    }

    /**
     * Load case studies for a therapy area
     */
    async function loadCaseStudies(therapyArea) {
        if (!therapyArea) {
            console.warn('[CaseStudies] No therapy area provided');
            return;
        }

        state.currentTherapyArea = therapyArea;
        state.isLoading = true;
        showLoading();

        try {
            console.log(`[CaseStudies] Loading case studies for: ${therapyArea}`);
            
            const response = await fetch(`tables/case_studies?search=${encodeURIComponent(therapyArea)}&limit=100`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            
            // Filter to exact therapy area match and sort by display_order
            state.caseStudies = (result.data || [])
                .filter(cs => cs.therapy_area && cs.therapy_area.toLowerCase() === therapyArea.toLowerCase())
                .sort((a, b) => (a.display_order || 99) - (b.display_order || 99));

            console.log(`[CaseStudies] Loaded ${state.caseStudies.length} case studies`);

            // Populate filter dropdowns
            populateFilters();

            // Apply initial filters (show all)
            applyFilters();

        } catch (error) {
            console.error('[CaseStudies] Error loading case studies:', error);
            showError('Failed to load case studies. Please try again.');
        } finally {
            state.isLoading = false;
        }
    }

    /**
     * Populate filter dropdowns based on loaded data
     */
    function populateFilters() {
        // Get unique categories
        const categories = [...new Set(state.caseStudies.map(cs => cs.category).filter(Boolean))];
        const categorySelect = document.getElementById('caseStudyCategoryFilter');
        if (categorySelect) {
            categorySelect.innerHTML = '<option value="">All Categories</option>';
            categories.forEach(cat => {
                categorySelect.innerHTML += `<option value="${cat}">${cat}</option>`;
            });
        }

        // Get unique companies
        const companies = [...new Set(state.caseStudies.map(cs => cs.company).filter(Boolean))].sort();
        const companySelect = document.getElementById('caseStudyCompanyFilter');
        if (companySelect) {
            companySelect.innerHTML = '<option value="">All Companies</option>';
            companies.forEach(company => {
                companySelect.innerHTML += `<option value="${company}">${company}</option>`;
            });
        }
    }

    /**
     * Apply current filters to case studies
     */
    function applyFilters() {
        state.filteredStudies = state.caseStudies.filter(cs => {
            // Category filter
            if (state.selectedCategory && cs.category !== state.selectedCategory) {
                return false;
            }

            // Company filter
            if (state.selectedCompany && cs.company !== state.selectedCompany) {
                return false;
            }

            // Search filter
            if (state.searchQuery) {
                const searchTarget = [
                    cs.title,
                    cs.subtitle,
                    cs.company,
                    cs.executive_summary,
                    ...(cs.tags || [])
                ].join(' ').toLowerCase();

                if (!searchTarget.includes(state.searchQuery)) {
                    return false;
                }
            }

            return true;
        });

        renderCaseStudies();
    }

    /**
     * Render the case studies view
     */
    function renderCaseStudies() {
        const container = document.getElementById('caseStudiesContent');
        if (!container) return;

        if (state.filteredStudies.length === 0) {
            container.innerHTML = renderEmptyState();
            return;
        }

        // Separate featured from regular case studies
        const featured = state.filteredStudies.find(cs => cs.is_featured);
        const regular = state.filteredStudies.filter(cs => !cs.is_featured || cs !== featured);

        let html = '';

        // Render featured case study if exists
        if (featured) {
            html += renderFeaturedCase(featured);
        }

        // Render case studies grid
        if (regular.length > 0 || !featured) {
            html += `<div class="case-studies-grid">`;
            
            // If no featured, include all in grid
            const gridStudies = featured ? regular : state.filteredStudies;
            
            gridStudies.forEach(cs => {
                html += renderCaseCard(cs);
            });
            
            html += `</div>`;
        }

        container.innerHTML = html;

        // Bind click handlers to cards
        bindCardClickHandlers();
    }

    /**
     * Render featured case study card
     */
    function renderFeaturedCase(cs) {
        const catConfig = categoryConfig[cs.category] || { icon: 'fa-bookmark', class: '' };
        const metrics = parseMetrics(cs.key_metrics);
        
        // Get 2-3 key metrics to display
        const displayMetrics = Object.entries(metrics).slice(0, 3);

        return `
            <div class="featured-case-section">
                <div class="featured-case-label">
                    <i class="fas fa-star"></i> Featured Case Study
                </div>
                <div class="featured-case-card" data-case-id="${cs.id}">
                    <div class="featured-case-content">
                        <div class="featured-case-main">
                            <div class="case-category-badge ${catConfig.class}">
                                <i class="fas ${catConfig.icon}"></i> ${cs.category}
                            </div>
                            <h3>${escapeHtml(cs.title)}</h3>
                            <p class="case-subtitle">${escapeHtml(cs.subtitle || '')}</p>
                            <p class="case-summary">${escapeHtml(truncateText(cs.executive_summary, 200))}</p>
                            <div class="featured-case-meta">
                                <span class="case-meta-item">
                                    <i class="fas fa-building"></i> ${escapeHtml(cs.company)}
                                </span>
                                <span class="case-meta-item">
                                    <i class="fas fa-calendar"></i> ${escapeHtml(cs.time_period || '')}
                                </span>
                            </div>
                        </div>
                        <div class="featured-case-sidebar">
                            ${displayMetrics.map(([key, value]) => `
                                <div class="featured-key-metric">
                                    <div class="metric-label">${formatMetricLabel(key)}</div>
                                    <div class="metric-value">${escapeHtml(value)}</div>
                                </div>
                            `).join('')}
                            <button class="read-case-btn">
                                Read Full Case <i class="fas fa-arrow-right"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Render a single case study card
     */
    function renderCaseCard(cs) {
        const catConfig = categoryConfig[cs.category] || { icon: 'fa-bookmark', class: '' };
        const diffConfig = difficultyConfig[cs.difficulty_rating] || { class: '' };
        const companyInitials = getInitials(cs.company);

        return `
            <div class="case-study-card" data-case-id="${cs.id}">
                <div class="case-card-header">
                    <div class="case-category-badge ${catConfig.class}">
                        <i class="fas ${catConfig.icon}"></i> ${cs.category}
                    </div>
                    <div class="case-company-logo">${companyInitials}</div>
                </div>
                <h4 class="case-card-title">${escapeHtml(cs.title)}</h4>
                <p class="case-card-subtitle">${escapeHtml(cs.subtitle || '')}</p>
                <p class="case-card-excerpt">${escapeHtml(truncateText(cs.executive_summary, 150))}</p>
                <div class="case-card-footer">
                    <div class="case-meta-item">
                        <i class="fas fa-calendar-alt"></i> ${escapeHtml(cs.time_period || '')}
                    </div>
                    ${cs.difficulty_rating ? `
                        <span class="case-difficulty-badge ${diffConfig.class}">
                            ${cs.difficulty_rating}
                        </span>
                    ` : ''}
                </div>
            </div>
        `;
    }

    /**
     * Render empty state
     */
    function renderEmptyState() {
        return `
            <div class="case-studies-empty">
                <i class="fas fa-book-open"></i>
                <h3>No Case Studies Found</h3>
                <p>No case studies match your current filters. Try adjusting your search criteria.</p>
            </div>
        `;
    }

    /**
     * Show loading state
     */
    function showLoading() {
        const container = document.getElementById('caseStudiesContent');
        if (container) {
            container.innerHTML = `
                <div class="case-studies-loading">
                    <i class="fas fa-spinner fa-spin"></i>
                    <p>Loading case studies...</p>
                </div>
            `;
        }
    }

    /**
     * Show error state
     */
    function showError(message) {
        const container = document.getElementById('caseStudiesContent');
        if (container) {
            container.innerHTML = `
                <div class="case-studies-empty">
                    <i class="fas fa-exclamation-circle" style="color: #ef4444;"></i>
                    <h3>Error Loading Case Studies</h3>
                    <p>${escapeHtml(message)}</p>
                </div>
            `;
        }
    }

    /**
     * Bind click handlers to case study cards
     */
    function bindCardClickHandlers() {
        document.querySelectorAll('.case-study-card, .featured-case-card').forEach(card => {
            card.addEventListener('click', () => {
                const caseId = card.dataset.caseId;
                const caseStudy = state.caseStudies.find(cs => cs.id === caseId);
                if (caseStudy) {
                    openModal(caseStudy);
                }
            });
        });
    }

    /**
     * Open case study modal
     */
    function openModal(caseStudy) {
        state.currentCaseStudy = caseStudy;
        
        const modal = document.getElementById('caseStudyModal');
        if (!modal) return;

        // Populate modal content
        populateModal(caseStudy);

        // Show modal
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    /**
     * Close case study modal
     */
    function closeModal() {
        state.currentCaseStudy = null;
        
        const modal = document.getElementById('caseStudyModal');
        if (modal) {
            modal.classList.remove('active');
        }
        document.body.style.overflow = '';
    }

    /**
     * Populate modal with case study content
     */
    function populateModal(cs) {
        const catConfig = categoryConfig[cs.category] || { icon: 'fa-bookmark', class: '' };
        const diffConfig = difficultyConfig[cs.difficulty_rating] || { class: '' };
        const metrics = parseMetrics(cs.key_metrics);
        const takeaways = cs.key_takeaways || [];
        const tags = cs.tags || [];

        // Header badges
        document.getElementById('modalCategoryBadge').innerHTML = `
            <span class="case-category-badge ${catConfig.class}">
                <i class="fas ${catConfig.icon}"></i> ${cs.category}
            </span>
            ${cs.difficulty_rating ? `
                <span class="case-difficulty-badge ${diffConfig.class}">
                    ${cs.difficulty_rating}
                </span>
            ` : ''}
        `;

        // Title and subtitle
        document.getElementById('modalTitle').textContent = cs.title;
        document.getElementById('modalSubtitle').textContent = cs.subtitle || '';

        // Quick facts
        const quickFactsHtml = `
            <div class="quick-fact-item">
                <span class="quick-fact-label">Company</span>
                <span class="quick-fact-value">${escapeHtml(cs.company)}</span>
            </div>
            <div class="quick-fact-item">
                <span class="quick-fact-label">Period</span>
                <span class="quick-fact-value">${escapeHtml(cs.time_period || 'N/A')}</span>
            </div>
            <div class="quick-fact-item">
                <span class="quick-fact-label">Category</span>
                <span class="quick-fact-value">${escapeHtml(cs.category)}</span>
            </div>
            ${cs.competitors && cs.competitors.length > 0 ? `
                <div class="quick-fact-item">
                    <span class="quick-fact-label">Competitors</span>
                    <span class="quick-fact-value">${cs.competitors.slice(0, 3).join(', ')}</span>
                </div>
            ` : ''}
        `;
        document.getElementById('modalQuickFacts').innerHTML = quickFactsHtml;

        // Key takeaways
        const takeawaysHtml = takeaways.length > 0 ? `
            <ul class="takeaway-list">
                ${takeaways.map(t => `<li>${escapeHtml(t)}</li>`).join('')}
            </ul>
        ` : '<p style="color: #6b7280; font-size: 13px;">No takeaways available.</p>';
        document.getElementById('modalKeyTakeaways').innerHTML = takeawaysHtml;

        // Pull quote (if exists)
        const pullQuoteContainer = document.getElementById('modalPullQuote');
        if (cs.pull_quote) {
            pullQuoteContainer.innerHTML = `
                <div class="case-pull-quote">
                    <blockquote>${escapeHtml(cs.pull_quote)}</blockquote>
                </div>
            `;
            pullQuoteContainer.style.display = 'block';
        } else {
            pullQuoteContainer.style.display = 'none';
        }

        // Situation section
        document.getElementById('modalSituation').innerHTML = formatRichText(cs.situation);

        // Strategy section
        document.getElementById('modalStrategy').innerHTML = formatRichText(cs.strategy);

        // Outcome section
        document.getElementById('modalOutcome').innerHTML = formatRichText(cs.outcome);

        // Tags
        const tagsHtml = tags.length > 0 ? tags.map(tag => `
            <span class="case-tag"><i class="fas fa-hashtag"></i> ${escapeHtml(tag)}</span>
        `).join('') : '';
        document.getElementById('modalTags').innerHTML = tagsHtml;
    }

    /**
     * Format rich text content (convert markdown-like syntax)
     */
    function formatRichText(text) {
        if (!text) return '<p>No content available.</p>';

        // Split into paragraphs
        let html = text
            // Convert bullet points
            .replace(/•\s/g, '<li>')
            // Convert **bold** to <strong>
            .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
            // Convert line breaks to paragraphs
            .split('\n\n')
            .map(para => {
                para = para.trim();
                if (!para) return '';
                
                // Check if it's a list
                if (para.includes('<li>')) {
                    const items = para.split('<li>').filter(Boolean);
                    return `<ul>${items.map(item => `<li>${item.trim()}</li>`).join('')}</ul>`;
                }
                
                return `<p>${para.replace(/\n/g, '<br>')}</p>`;
            })
            .join('');

        return html;
    }

    /**
     * Parse metrics JSON string
     */
    function parseMetrics(metricsStr) {
        if (!metricsStr) return {};
        try {
            return typeof metricsStr === 'string' ? JSON.parse(metricsStr) : metricsStr;
        } catch (e) {
            console.warn('[CaseStudies] Failed to parse metrics:', e);
            return {};
        }
    }

    /**
     * Format metric label (snake_case to Title Case)
     */
    function formatMetricLabel(key) {
        return key
            .replace(/_/g, ' ')
            .replace(/\b\w/g, c => c.toUpperCase());
    }

    /**
     * Get company initials (up to 2 characters)
     */
    function getInitials(name) {
        if (!name) return '??';
        const words = name.split(' ');
        if (words.length === 1) {
            return name.substring(0, 2).toUpperCase();
        }
        return (words[0][0] + words[1][0]).toUpperCase();
    }

    /**
     * Truncate text with ellipsis
     */
    function truncateText(text, maxLength) {
        if (!text) return '';
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength).trim() + '...';
    }

    /**
     * Escape HTML special characters
     */
    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Debounce function
     */
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * Set therapy area and reload data
     */
    function setTherapyArea(therapyArea) {
        if (therapyArea !== state.currentTherapyArea) {
            // Reset filters
            state.selectedCategory = '';
            state.selectedCompany = '';
            state.searchQuery = '';
            
            // Reset filter UI
            const categorySelect = document.getElementById('caseStudyCategoryFilter');
            const companySelect = document.getElementById('caseStudyCompanyFilter');
            const searchInput = document.getElementById('caseStudySearch');
            
            if (categorySelect) categorySelect.value = '';
            if (companySelect) companySelect.value = '';
            if (searchInput) searchInput.value = '';
            
            // Load new data
            loadCaseStudies(therapyArea);
        }
    }

    // Public API
    return {
        init,
        loadCaseStudies,
        setTherapyArea,
        closeModal
    };
})();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    CaseStudies.init();
});
