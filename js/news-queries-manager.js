/**
 * News Queries Manager
 * Admin interface for managing news search queries
 */

// Require admin authentication
if (!AuthService.requireAdmin()) {
    // Will redirect automatically if not admin
}

const QueriesManager = {
    state: {
        queries: [],
        therapyAreas: [],
        selectedTherapy: '',
        editingQuery: null
    },

    /**
     * Initialize
     */
    async initialize() {
        console.log('QueriesManager: Initializing...');
        
        this.loadUserInfo();
        this.bindEvents();
        await this.loadData();
        
        console.log('QueriesManager: Ready');
    },

    /**
     * Load user info
     */
    loadUserInfo() {
        const user = AuthService.getCurrentUser();
        if (!user) return;
        
        document.getElementById('userName').textContent = user.full_name;
        document.getElementById('userAvatar').src = user.avatar_url;
    },

    /**
     * Bind events
     */
    bindEvents() {
        // Therapy filter
        document.getElementById('therapyFilter').addEventListener('change', (e) => {
            this.state.selectedTherapy = e.target.value;
            this.filterAndRender();
        });
        
        // Add query button
        document.getElementById('addQueryBtn').addEventListener('click', () => {
            this.openQueryModal();
        });
        
        // Table actions - event delegation
        document.getElementById('queriesTableBody').addEventListener('click', (e) => {
            const btn = e.target.closest('[data-action]');
            if (!btn) return;
            
            const queryId = btn.dataset.queryId;
            const action = btn.dataset.action;
            
            if (action === 'edit') {
                const query = this.state.queries.find(q => q.id === queryId);
                if (query) this.openQueryModal(query);
            } else if (action === 'duplicate') {
                const query = this.state.queries.find(q => q.id === queryId);
                if (query) this.duplicateQuery(query);
            }
        });
        
        // Toggle enabled switches
        document.getElementById('queriesTableBody').addEventListener('change', (e) => {
            if (e.target.classList.contains('query-enabled-toggle')) {
                const queryId = e.target.dataset.queryId;
                const isEnabled = e.target.checked;
                this.toggleQueryEnabled(queryId, isEnabled);
            }
        });
    },

    /**
     * Load data
     */
    async loadData() {
        try {
            // Load therapy areas
            this.state.therapyAreas = await NewsEngineService.getTherapyAreas();
            this.populateTherapyFilter();
            
            // Load queries
            await this.loadQueries();
        } catch (error) {
            console.error('QueriesManager: Error loading data', error);
            this.showError('Failed to load data');
        }
    },

    /**
     * Populate therapy filter
     */
    populateTherapyFilter() {
        const options = this.state.therapyAreas.map(ta => 
            `<option value="${NewsEngineService.escapeHtml(ta.name)}">${NewsEngineService.escapeHtml(ta.name)}</option>`
        ).join('');
        
        document.getElementById('therapyFilter').innerHTML = `<option value="">All Therapy Areas</option>${options}`;
    },

    /**
     * Load queries from API
     */
    async loadQueries() {
        try {
            const result = await NewsEngineService.getNewsQueries({ limit: 500, sort: 'therapy_area' });
            this.state.queries = result.data || [];
            this.filterAndRender();
        } catch (error) {
            console.error('QueriesManager: Error loading queries', error);
            this.showError('Failed to load queries');
        }
    },

    /**
     * Filter and render
     */
    filterAndRender() {
        let filtered = [...this.state.queries];
        
        // Filter by selected therapy area
        if (this.state.selectedTherapy) {
            filtered = filtered.filter(query => 
                query.therapy_area && query.therapy_area.toLowerCase() === this.state.selectedTherapy.toLowerCase()
            );
        }
        
        this.render(filtered);
    },

    /**
     * Render table
     */
    render(queries) {
        const tbody = document.getElementById('queriesTableBody');
        
        if (queries.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center; padding: 40px;">
                        <i class="fas fa-inbox" style="font-size: 48px; color: #ddd;"></i>
                        <p style="margin-top: 12px; color: #999;">No queries found</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        const html = queries.map(query => this.renderQueryRow(query)).join('');
        tbody.innerHTML = html;
    },

    /**
     * Render single query row
     */
    renderQueryRow(query) {
        const includeTerms = (query.include_terms || '').split(',').slice(0, 3).map(t => t.trim()).filter(t => t);
        const excludeTerms = (query.exclude_terms || '').split(',').slice(0, 3).map(t => t.trim()).filter(t => t);
        
        const includePreview = includeTerms.length > 0 ? 
            includeTerms.join(', ') + (includeTerms.length < (query.include_terms || '').split(',').length ? '...' : '') : 
            '-';
        
        const excludePreview = excludeTerms.length > 0 ? 
            excludeTerms.join(', ') + (excludeTerms.length < (query.exclude_terms || '').split(',').length ? '...' : '') : 
            '-';
        
        return `
            <tr>
                <td>
                    <strong>${NewsEngineService.escapeHtml(query.query_name || 'Unnamed')}</strong>
                </td>
                <td>
                    <span class="nm-pill nm-pill-geo">${NewsEngineService.escapeHtml(query.therapy_area || 'N/A')}</span>
                </td>
                <td style="max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                    <small style="color: #666;">${NewsEngineService.escapeHtml(includePreview)}</small>
                </td>
                <td style="max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                    <small style="color: #666;">${NewsEngineService.escapeHtml(excludePreview)}</small>
                </td>
                <td>
                    <span class="nm-pill nm-pill-score">${query.priority || 'Normal'}</span>
                </td>
                <td>
                    <label class="toggle-switch">
                        <input type="checkbox" class="query-enabled-toggle" data-query-id="${query.id}" ${query.is_enabled ? 'checked' : ''}>
                        <span class="toggle-slider"></span>
                    </label>
                </td>
                <td>
                    <button class="nm-quick-btn nm-btn-edit" data-action="edit" data-query-id="${query.id}">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="nm-quick-btn nm-btn-link" data-action="duplicate" data-query-id="${query.id}">
                        <i class="fas fa-copy"></i> Duplicate
                    </button>
                </td>
            </tr>
        `;
    },

    /**
     * Toggle query enabled status
     */
    async toggleQueryEnabled(queryId, isEnabled) {
        const query = this.state.queries.find(q => q.id === queryId);
        if (!query) return;
        
        const updated = await NewsEngineService.patchNewsQuery(queryId, { is_enabled: isEnabled });
        if (updated) {
            query.is_enabled = isEnabled;
            console.log(`Query "${query.query_name}" ${isEnabled ? 'enabled' : 'disabled'}`);
        }
    },

    /**
     * Duplicate query
     */
    async duplicateQuery(sourceQuery) {
        const payload = {
            therapy_area: sourceQuery.therapy_area,
            query_name: `Copy of ${sourceQuery.query_name}`,
            include_terms: sourceQuery.include_terms,
            exclude_terms: sourceQuery.exclude_terms,
            global_min_pct: sourceQuery.global_min_pct,
            global_max_pct: sourceQuery.global_max_pct,
            india_boost: sourceQuery.india_boost,
            priority: sourceQuery.priority,
            is_enabled: false // Disabled by default
        };
        
        const created = await NewsEngineService.createNewsQuery(payload);
        if (created) {
            this.state.queries.unshift(created);
            this.filterAndRender();
            console.log(`Query duplicated: "${created.query_name}"`);
        } else {
            alert('Failed to duplicate query');
        }
    },

    /**
     * Open query modal (add or edit)
     */
    openQueryModal(query = null) {
        this.state.editingQuery = query;
        const isEdit = query !== null;
        
        const therapyOptions = this.state.therapyAreas.map(ta => 
            `<option value="${NewsEngineService.escapeHtml(ta.name)}" ${isEdit && query.therapy_area === ta.name ? 'selected' : ''}>
                ${NewsEngineService.escapeHtml(ta.name)}
            </option>`
        ).join('');
        
        const modalContent = document.querySelector('#queryModal .nm-modal-content');
        modalContent.innerHTML = `
            <h2>
                <i class="fas fa-${isEdit ? 'edit' : 'plus'}"></i>
                ${isEdit ? 'Edit Query' : 'Add New Query'}
            </h2>
            <div class="nm-modal-body">
                <div class="nm-form-row">
                    <div class="nm-form-group">
                        <label>Query Name *</label>
                        <input type="text" id="queryName" class="nm-input" value="${isEdit ? NewsEngineService.escapeHtml(query.query_name || '') : ''}" required>
                    </div>
                    
                    <div class="nm-form-group">
                        <label>Therapy Area *</label>
                        <select id="queryTherapy" class="nm-select">
                            ${therapyOptions}
                        </select>
                    </div>
                </div>
                
                <div class="nm-form-group">
                    <label>Include Terms (comma-separated) *</label>
                    <textarea id="queryIncludeTerms" class="nm-textarea" rows="3" placeholder="term1, term2, term3">${isEdit ? NewsEngineService.escapeHtml(query.include_terms || '') : ''}</textarea>
                    <small style="color: #999; font-size: 12px;">Items must contain at least one of these terms</small>
                </div>
                
                <div class="nm-form-group">
                    <label>Exclude Terms (comma-separated)</label>
                    <textarea id="queryExcludeTerms" class="nm-textarea" rows="3" placeholder="exclude1, exclude2">${isEdit ? NewsEngineService.escapeHtml(query.exclude_terms || '') : ''}</textarea>
                    <small style="color: #999; font-size: 12px;">Items containing any of these terms will be rejected</small>
                </div>
                
                <div class="nm-form-row">
                    <div class="nm-form-group">
                        <label>Global Min % (0-100)</label>
                        <input type="number" id="queryGlobalMin" class="nm-input" min="0" max="100" value="${isEdit ? (query.global_min_pct || 0) : 0}">
                        <small style="color: #999; font-size: 12px;">Minimum match percentage for global items</small>
                    </div>
                    
                    <div class="nm-form-group">
                        <label>Global Max % (0-100)</label>
                        <input type="number" id="queryGlobalMax" class="nm-input" min="0" max="100" value="${isEdit ? (query.global_max_pct || 100) : 100}">
                        <small style="color: #999; font-size: 12px;">Maximum match percentage for global items</small>
                    </div>
                </div>
                
                <div class="nm-form-row">
                    <div class="nm-form-group">
                        <label>India Boost (0.0-5.0)</label>
                        <input type="number" id="queryIndiaBoost" class="nm-input" min="0" max="5" step="0.1" value="${isEdit ? (query.india_boost || 1.0) : 1.0}">
                        <small style="color: #999; font-size: 12px;">Score multiplier for India-specific items</small>
                    </div>
                    
                    <div class="nm-form-group">
                        <label>Priority</label>
                        <select id="queryPriority" class="nm-select">
                            <option value="low" ${isEdit && query.priority === 'low' ? 'selected' : ''}>Low</option>
                            <option value="normal" ${isEdit && (!query.priority || query.priority === 'normal') ? 'selected' : ''}>Normal</option>
                            <option value="high" ${isEdit && query.priority === 'high' ? 'selected' : ''}>High</option>
                            <option value="critical" ${isEdit && query.priority === 'critical' ? 'selected' : ''}>Critical</option>
                        </select>
                    </div>
                </div>
                
                <div class="nm-form-group">
                    <label class="nm-checkbox-label">
                        <input type="checkbox" id="queryIsEnabled" ${isEdit ? (query.is_enabled ? 'checked' : '') : 'checked'}>
                        <span>Enabled</span>
                    </label>
                </div>
            </div>
            <div class="nm-modal-footer">
                <button class="nm-btn nm-btn-secondary" onclick="QueriesManager.closeModal()">Cancel</button>
                <button class="nm-btn nm-btn-primary" onclick="QueriesManager.saveQuery()">${isEdit ? 'Update' : 'Add'} Query</button>
            </div>
        `;
        
        document.getElementById('queryModal').classList.add('open');
        
        // Close on overlay click
        document.querySelector('#queryModal .nm-modal-overlay').onclick = () => this.closeModal();
    },

    /**
     * Close modal
     */
    closeModal() {
        document.getElementById('queryModal').classList.remove('open');
        this.state.editingQuery = null;
    },

    /**
     * Save query (create or update)
     */
    async saveQuery() {
        const queryName = document.getElementById('queryName').value.trim();
        const therapyArea = document.getElementById('queryTherapy').value;
        const includeTerms = document.getElementById('queryIncludeTerms').value.trim();
        
        if (!queryName || !therapyArea || !includeTerms) {
            alert('Query Name, Therapy Area, and Include Terms are required');
            return;
        }
        
        const payload = {
            query_name: queryName,
            therapy_area: therapyArea,
            include_terms: includeTerms,
            exclude_terms: document.getElementById('queryExcludeTerms').value.trim(),
            global_min_pct: parseFloat(document.getElementById('queryGlobalMin').value),
            global_max_pct: parseFloat(document.getElementById('queryGlobalMax').value),
            india_boost: parseFloat(document.getElementById('queryIndiaBoost').value),
            priority: document.getElementById('queryPriority').value,
            is_enabled: document.getElementById('queryIsEnabled').checked
        };
        
        let result;
        if (this.state.editingQuery) {
            // Update existing
            result = await NewsEngineService.patchNewsQuery(this.state.editingQuery.id, payload);
            if (result) {
                const index = this.state.queries.findIndex(q => q.id === this.state.editingQuery.id);
                if (index !== -1) {
                    this.state.queries[index] = { ...this.state.queries[index], ...result };
                }
            }
        } else {
            // Create new
            result = await NewsEngineService.createNewsQuery(payload);
            if (result) {
                this.state.queries.unshift(result);
            }
        }
        
        if (result) {
            this.closeModal();
            this.filterAndRender();
        } else {
            alert('Failed to save query. Please try again.');
        }
    },

    /**
     * Show error
     */
    showError(message) {
        const tbody = document.getElementById('queriesTableBody');
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 40px;">
                    <i class="fas fa-exclamation-triangle" style="font-size: 48px; color: #ef4444;"></i>
                    <p style="margin-top: 12px; color: #ef4444;">${NewsEngineService.escapeHtml(message)}</p>
                </td>
            </tr>
        `;
    }
};

// Initialize on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => QueriesManager.initialize());
} else {
    QueriesManager.initialize();
}
