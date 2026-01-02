/**
 * News Manager - Main Cockpit Module
 * Admin interface for curating news feed
 */

// Require admin authentication
if (!AuthService.requireAdmin()) {
    // Will redirect automatically if not admin
}

const NewsManager = {
    // State
    state: {
        therapyArea: '',
        dateRange: '7d',
        queue: 'published',
        filters: {
            search: '',
            geo: '',
            contentType: '',
            source: '',
            minScore: 0,
            importantOnly: false
        },
        sort: '-published_at',
        groupBy: '',
        items: [],           // All loaded items
        filtered: [],        // Filtered subset
        sources: [],         // Available sources
        therapyAreas: [],    // Available therapy areas
        selectedItemId: null // Currently editing item
    },

    // DOM refs
    dom: {},

    /**
     * Initialize News Manager
     */
    async initialize() {
        console.log('NewsManager: Initializing...');
        
        // Load user info
        this.loadUserInfo();
        
        // Setup DOM refs
        this.setupDomRefs();
        
        // Bind events
        this.bindEvents();
        
        // Load data
        await this.loadInitialData();
        
        console.log('NewsManager: Ready');
    },

    /**
     * Load current user info
     */
    loadUserInfo() {
        const user = AuthService.getCurrentUser();
        if (!user) return;
        
        document.getElementById('userName').textContent = user.full_name;
        document.getElementById('userAvatar').src = user.avatar_url;
    },

    /**
     * Setup DOM refs for faster access
     */
    setupDomRefs() {
        this.dom = {
            // Header controls
            therapySelect: document.getElementById('nmTherapySelect'),
            dateRange: document.getElementById('nmDateRange'),
            openRunHealth: document.getElementById('nmOpenRunHealth'),
            openManualAdd: document.getElementById('nmOpenManualAdd'),
            
            // Left panel - queue tabs
            queueTabs: document.getElementById('nmQueueTabs'),
            queueTabButtons: document.querySelectorAll('.nm-queue-tab'),
            
            // Left panel - filters
            search: document.getElementById('nmSearch'),
            geo: document.getElementById('nmGeo'),
            contentType: document.getElementById('nmContentType'),
            source: document.getElementById('nmSource'),
            minScore: document.getElementById('nmMinScore'),
            minScoreValue: document.getElementById('nmMinScoreValue'),
            importantOnly: document.getElementById('nmImportantOnly'),
            
            // Right panel
            resultCount: document.getElementById('nmResultCount'),
            lastRun: document.getElementById('nmLastRun'),
            sort: document.getElementById('nmSort'),
            group: document.getElementById('nmGroup'),
            itemList: document.getElementById('nmItemList'),
            
            // Drawer
            drawer: document.getElementById('nmDrawer'),
            drawerBody: document.getElementById('nmDrawerBody'),
            drawerClose: document.getElementById('nmDrawerClose'),
            saveBtn: document.getElementById('nmSave'),
            savePublishBtn: document.getElementById('nmSavePublish'),
            rejectBtn: document.getElementById('nmReject'),
            
            // Modal
            modal: document.getElementById('nmModal')
        };
    },

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Header controls
        this.dom.therapySelect.addEventListener('change', () => {
            this.state.therapyArea = this.dom.therapySelect.value;
            this.applyFiltersAndRender();
        });
        
        this.dom.dateRange.addEventListener('change', () => {
            this.state.dateRange = this.dom.dateRange.value;
            // TODO: Implement date filtering if needed
            this.applyFiltersAndRender();
        });
        
        this.dom.openRunHealth.addEventListener('click', () => this.openRunHealthModal());
        this.dom.openManualAdd.addEventListener('click', () => this.openManualAddModal());
        
        // Queue tabs - event delegation
        this.dom.queueTabs.addEventListener('click', (e) => {
            const tab = e.target.closest('.nm-queue-tab');
            if (!tab) return;
            
            const queue = tab.dataset.queue;
            this.selectQueue(queue);
        });
        
        // Filters
        this.dom.search.addEventListener('input', this.debounce(() => {
            this.state.filters.search = this.dom.search.value.trim().toLowerCase();
            this.applyFiltersAndRender();
        }, 300));
        
        this.dom.geo.addEventListener('change', () => {
            this.state.filters.geo = this.dom.geo.value;
            this.applyFiltersAndRender();
        });
        
        this.dom.contentType.addEventListener('change', () => {
            this.state.filters.contentType = this.dom.contentType.value;
            this.applyFiltersAndRender();
        });
        
        this.dom.source.addEventListener('change', () => {
            this.state.filters.source = this.dom.source.value;
            this.applyFiltersAndRender();
        });
        
        this.dom.minScore.addEventListener('input', () => {
            this.state.filters.minScore = parseInt(this.dom.minScore.value, 10);
            this.dom.minScoreValue.textContent = this.state.filters.minScore;
            this.applyFiltersAndRender();
        });
        
        this.dom.importantOnly.addEventListener('change', () => {
            this.state.filters.importantOnly = this.dom.importantOnly.checked;
            this.applyFiltersAndRender();
        });
        
        // Sort and group
        this.dom.sort.addEventListener('change', () => {
            this.state.sort = this.dom.sort.value;
            this.applyFiltersAndRender();
        });
        
        this.dom.group.addEventListener('change', () => {
            this.state.groupBy = this.dom.group.value;
            this.applyFiltersAndRender();
        });
        
        // List - event delegation for quick actions
        this.dom.itemList.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-action]');
            if (!btn) return;
            
            const itemId = btn.dataset.itemId;
            const action = btn.dataset.action;
            
            this.handleQuickAction(itemId, action);
        });
        
        // Drawer
        this.dom.drawerClose.addEventListener('click', () => this.closeDrawer());
        this.dom.drawer.querySelector('.nm-drawer-overlay').addEventListener('click', () => this.closeDrawer());
        
        this.dom.saveBtn.addEventListener('click', () => this.saveItem());
        this.dom.savePublishBtn.addEventListener('click', () => this.saveAndPublish());
        this.dom.rejectBtn.addEventListener('click', () => this.rejectItem());
    },

    /**
     * Load initial data
     */
    async loadInitialData() {
        try {
            // Load therapy areas
            this.state.therapyAreas = await NewsEngineService.getTherapyAreas();
            this.populateTherapySelect();
            
            // Load sources for filter
            const sourcesResult = await NewsEngineService.getNewsSources();
            this.state.sources = sourcesResult.data || [];
            this.populateSourceFilter();
            
            // Load news items
            await this.loadNewsItems();
            
            // Load last run info
            await this.loadLastRunInfo();
            
        } catch (error) {
            console.error('NewsManager: Error loading initial data', error);
            this.showError('Failed to load data. Please refresh.');
        }
    },

    /**
     * Populate therapy area select
     */
    populateTherapySelect() {
        const options = this.state.therapyAreas.map(ta => 
            `<option value="${NewsEngineService.escapeHtml(ta.name)}">${NewsEngineService.escapeHtml(ta.name)}</option>`
        ).join('');
        
        this.dom.therapySelect.innerHTML = `<option value="">All Therapy Areas</option>${options}`;
    },

    /**
     * Populate source filter dropdown
     */
    populateSourceFilter() {
        const options = this.state.sources.map(s => 
            `<option value="${NewsEngineService.escapeHtml(s.name)}">${NewsEngineService.escapeHtml(s.name)}</option>`
        ).join('');
        
        this.dom.source.innerHTML = `<option value="">All Sources</option>${options}`;
    },

    /**
     * Load news items from API
     */
    async loadNewsItems() {
        this.showLoading();
        
        try {
            const result = await NewsEngineService.getNewsItems({ limit: 1000, sort: this.state.sort });
            this.state.items = result.data || [];
            
            this.applyFiltersAndRender();
        } catch (error) {
            console.error('NewsManager: Error loading news items', error);
            this.showError('Failed to load news items.');
        }
    },

    /**
     * Load last run info
     */
    async loadLastRunInfo() {
        try {
            const result = await NewsEngineService.getNewsRuns({ limit: 1 });
            if (result.data && result.data.length > 0) {
                const lastRun = result.data[0];
                const timeStr = NewsEngineService.formatRelativeTime(lastRun.started_at);
                this.dom.lastRun.textContent = `Last run: ${timeStr} (${lastRun.status})`;
            }
        } catch (error) {
            console.error('NewsManager: Error loading run info', error);
        }
    },

    /**
     * Select a queue
     */
    selectQueue(queue) {
        this.state.queue = queue;
        
        // Update active tab
        this.dom.queueTabButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.queue === queue);
        });
        
        this.applyFiltersAndRender();
    },

    /**
     * Apply filters and render
     */
    applyFiltersAndRender() {
        // Start with all items
        let filtered = [...this.state.items];
        
        // Filter by queue
        if (this.state.queue === 'pinned') {
            filtered = filtered.filter(item => item.is_pinned === true);
        } else {
            filtered = filtered.filter(item => item.status === this.state.queue);
        }
        
        // Filter by therapy area
        if (this.state.therapyArea) {
            filtered = filtered.filter(item => 
                item.therapy_area && item.therapy_area.toLowerCase() === this.state.therapyArea.toLowerCase()
            );
        }
        
        // Filter by search
        if (this.state.filters.search) {
            const search = this.state.filters.search;
            filtered = filtered.filter(item => {
                const title = (item.title || '').toLowerCase();
                const source = (item.source_name || '').toLowerCase();
                const snippet = (item.snippet || '').toLowerCase();
                return title.includes(search) || source.includes(search) || snippet.includes(search);
            });
        }
        
        // Filter by geo
        if (this.state.filters.geo) {
            filtered = filtered.filter(item => item.geo_label === this.state.filters.geo);
        }
        
        // Filter by content type
        if (this.state.filters.contentType) {
            filtered = filtered.filter(item => item.content_type === this.state.filters.contentType);
        }
        
        // Filter by source
        if (this.state.filters.source) {
            filtered = filtered.filter(item => item.source_name === this.state.filters.source);
        }
        
        // Filter by min score
        if (this.state.filters.minScore > 0) {
            filtered = filtered.filter(item => (item.final_score || 0) >= this.state.filters.minScore);
        }
        
        // Filter by important
        if (this.state.filters.importantOnly) {
            filtered = filtered.filter(item => item.is_important === true);
        }
        
        // Sort
        this.sortItems(filtered);
        
        // Save filtered
        this.state.filtered = filtered;
        
        // Render
        this.render();
    },

    /**
     * Sort items
     */
    sortItems(items) {
        const sortField = this.state.sort.replace('-', '');
        const sortDesc = this.state.sort.startsWith('-');
        
        items.sort((a, b) => {
            let valA = a[sortField];
            let valB = b[sortField];
            
            // Handle dates
            if (sortField === 'published_at') {
                valA = new Date(valA || 0).getTime();
                valB = new Date(valB || 0).getTime();
            }
            
            // Handle numbers
            if (sortField === 'final_score') {
                valA = valA || 0;
                valB = valB || 0;
            }
            
            if (sortDesc) {
                return valB > valA ? 1 : valB < valA ? -1 : 0;
            } else {
                return valA > valB ? 1 : valA < valB ? -1 : 0;
            }
        });
    },

    /**
     * Render items list
     */
    render() {
        const items = this.state.filtered;
        
        // Update count
        this.dom.resultCount.textContent = `${items.length} items`;
        
        if (items.length === 0) {
            this.showEmpty();
            return;
        }
        
        // Group if needed
        if (this.state.groupBy) {
            this.renderGrouped(items);
        } else {
            this.renderFlat(items);
        }
    },

    /**
     * Render flat list
     */
    renderFlat(items) {
        const html = items.map(item => this.renderItemRow(item)).join('');
        this.dom.itemList.innerHTML = html;
    },

    /**
     * Render grouped list
     */
    renderGrouped(items) {
        const groups = {};
        const groupField = this.state.groupBy;
        
        // Group items
        items.forEach(item => {
            const key = item[groupField] || 'Unknown';
            if (!groups[key]) groups[key] = [];
            groups[key].push(item);
        });
        
        // Render groups
        const html = Object.keys(groups).sort().map(groupName => {
            const groupItems = groups[groupName];
            const itemsHtml = groupItems.map(item => this.renderItemRow(item)).join('');
            
            return `
                <div class="nm-group">
                    <div class="nm-group-header">
                        <h3>${NewsEngineService.escapeHtml(groupName)}</h3>
                        <span class="nm-group-count">${groupItems.length} items</span>
                    </div>
                    ${itemsHtml}
                </div>
            `;
        }).join('');
        
        this.dom.itemList.innerHTML = html;
    },

    /**
     * Render single item row
     */
    renderItemRow(item) {
        const score = item.final_score || 0;
        const timeStr = NewsEngineService.formatRelativeTime(item.published_at);
        const domain = NewsEngineService.extractDomain(item.canonical_url);
        
        const pinnedIcon = item.is_pinned ? '<i class="fas fa-thumbtack nm-pinned-icon"></i>' : '';
        const importantIcon = item.is_important ? '<i class="fas fa-star nm-important-icon"></i>' : '';
        const hasImage = item.image_url && item.image_url.trim();
        
        // Generate context-appropriate action buttons based on item status
        const actionButtons = this.getActionButtonsForItem(item);
        
        // Image thumbnail for items with images
        const imageThumbnail = hasImage ? `
            <div class="nm-item-thumbnail">
                <img src="${NewsEngineService.escapeHtml(item.image_url)}" alt="" loading="lazy" onerror="this.parentElement.style.display='none'">
            </div>
        ` : '';
        
        // Image indicator pill
        const imagePill = hasImage ? '<span class="nm-pill nm-pill-image"><i class="fas fa-image"></i></span>' : '<span class="nm-pill nm-pill-no-image"><i class="fas fa-image"></i> No img</span>';
        
        return `
            <div class="nm-item ${hasImage ? 'nm-item-has-image' : ''}" data-item-id="${item.id}">
                ${imageThumbnail}
                <div class="nm-item-body">
                    <div class="nm-item-header">
                        <div class="nm-item-title-row">
                            ${pinnedIcon}
                            ${importantIcon}
                            <h4 class="nm-item-title">${NewsEngineService.escapeHtml(item.title || 'Untitled')}</h4>
                        </div>
                        <div class="nm-item-meta">
                            <span class="nm-meta-source">${NewsEngineService.escapeHtml(item.source_name || '')}</span>
                            <span class="nm-meta-sep">•</span>
                            <span class="nm-meta-time">${timeStr}</span>
                            <span class="nm-meta-sep">•</span>
                            <span class="nm-meta-domain">${NewsEngineService.escapeHtml(domain)}</span>
                        </div>
                    </div>
                    
                    <div class="nm-item-pills">
                        ${imagePill}
                        <span class="nm-pill nm-pill-geo">${NewsEngineService.escapeHtml(item.geo_label || '')}</span>
                        <span class="nm-pill nm-pill-type">${NewsEngineService.escapeHtml(item.content_type || '')}</span>
                        <span class="nm-pill nm-pill-score">Score: ${score}</span>
                        <span class="nm-pill nm-pill-therapy ${item.therapy_area === 'All' ? 'nm-pill-all' : ''} ${(!item.therapy_area || item.therapy_area === 'General') ? 'nm-pill-warning' : ''}">${item.therapy_area === 'All' ? '📢 All Areas' : NewsEngineService.escapeHtml(item.therapy_area || 'No Therapy')}${(!item.therapy_area || item.therapy_area === 'General') ? ' ⚠️' : ''}</span>
                    </div>
                    
                    <div class="nm-item-snippet">
                        ${NewsEngineService.escapeHtml((item.snippet || '').substring(0, 200))}${(item.snippet || '').length > 200 ? '...' : ''}
                    </div>
                    
                    <div class="nm-item-actions">
                        ${actionButtons}
                        <button class="nm-quick-btn nm-btn-pin" data-action="pin" data-item-id="${item.id}">
                            <i class="fas fa-thumbtack"></i> ${item.is_pinned ? 'Unpin' : 'Pin'}
                        </button>
                        <button class="nm-quick-btn nm-btn-important" data-action="important" data-item-id="${item.id}">
                            <i class="fas fa-star"></i> ${item.is_important ? 'Unmark' : 'Mark'}
                        </button>
                        <button class="nm-quick-btn nm-btn-edit" data-action="edit" data-item-id="${item.id}">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <a href="${item.canonical_url}" target="_blank" rel="noopener noreferrer" class="nm-quick-btn nm-btn-link">
                            <i class="fas fa-external-link-alt"></i> Open
                        </a>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Get appropriate action buttons based on item status
     */
    getActionButtonsForItem(item) {
        const status = item.status || 'queued';
        let buttons = '';
        
        switch (status) {
            case 'published':
                // Published items can be unpublished or rejected
                buttons = `
                    <button class="nm-quick-btn nm-btn-unpublish" data-action="unpublish" data-item-id="${item.id}">
                        <i class="fas fa-eye-slash"></i> Unpublish
                    </button>
                    <button class="nm-quick-btn nm-btn-reject" data-action="reject" data-item-id="${item.id}">
                        <i class="fas fa-times"></i> Reject
                    </button>
                `;
                break;
                
            case 'needs_review':
                // Items needing review can be published or rejected
                buttons = `
                    <button class="nm-quick-btn nm-btn-publish" data-action="publish" data-item-id="${item.id}">
                        <i class="fas fa-check"></i> Publish
                    </button>
                    <button class="nm-quick-btn nm-btn-reject" data-action="reject" data-item-id="${item.id}">
                        <i class="fas fa-times"></i> Reject
                    </button>
                `;
                break;
                
            case 'rejected':
                // Rejected items can be restored to review or published directly
                buttons = `
                    <button class="nm-quick-btn nm-btn-publish" data-action="publish" data-item-id="${item.id}">
                        <i class="fas fa-check"></i> Publish
                    </button>
                    <button class="nm-quick-btn nm-btn-review" data-action="review" data-item-id="${item.id}">
                        <i class="fas fa-eye"></i> To Review
                    </button>
                `;
                break;
                
            case 'queued':
            default:
                // Queued items can be published, sent to review, or rejected
                buttons = `
                    <button class="nm-quick-btn nm-btn-publish" data-action="publish" data-item-id="${item.id}">
                        <i class="fas fa-check"></i> Publish
                    </button>
                    <button class="nm-quick-btn nm-btn-review" data-action="review" data-item-id="${item.id}">
                        <i class="fas fa-eye"></i> Review
                    </button>
                    <button class="nm-quick-btn nm-btn-reject" data-action="reject" data-item-id="${item.id}">
                        <i class="fas fa-times"></i> Reject
                    </button>
                `;
                break;
        }
        
        return buttons;
    },

    /**
     * Handle quick action button clicks
     */
    async handleQuickAction(itemId, action) {
        const item = this.state.items.find(i => i.id === itemId);
        if (!item) return;
        
        const user = AuthService.getCurrentUser();
        const performedBy = user ? user.email || user.username : 'admin';
        
        let patch = {};
        let actionType = action;
        
        switch (action) {
            case 'publish':
                // Check if therapy_area is missing or 'General' - prompt user to set it
                if (!item.therapy_area || item.therapy_area === 'General' || item.therapy_area.trim() === '') {
                    const confirmPublish = confirm(
                        `⚠️ Warning: This article has no specific therapy area assigned.\n\n` +
                        `Articles with "General" or no therapy area will NOT appear in the main dashboard News & Updates widget ` +
                        `(which filters by the current therapy area).\n\n` +
                        `Do you want to:\n` +
                        `• Click "OK" to publish anyway (will only show in "All" view)\n` +
                        `• Click "Cancel" to edit the article and assign a therapy area first`
                    );
                    
                    if (!confirmPublish) {
                        // Open the drawer to edit instead
                        this.openDrawer(item);
                        return;
                    }
                }
                patch = { status: 'published', published_at: new Date().toISOString() };
                break;
            case 'unpublish':
                patch = { status: 'needs_review' };
                actionType = 'unpublish';
                break;
            case 'review':
                patch = { status: 'needs_review' };
                break;
            case 'reject':
                patch = { status: 'rejected' };
                actionType = 'reject';
                break;
            case 'pin':
                patch = { is_pinned: !item.is_pinned };
                actionType = item.is_pinned ? 'unpin' : 'pin';
                break;
            case 'important':
                patch = { is_important: !item.is_important };
                actionType = item.is_important ? 'unmark_important' : 'mark_important';
                break;
            case 'edit':
                this.openDrawer(item);
                return; // Don't patch yet
            default:
                return;
        }
        
        // Perform patch
        const updated = await NewsEngineService.patchNewsItem(itemId, patch);
        if (updated) {
            // Log audit action
            await NewsEngineService.createEditorAction({
                news_item_id: itemId,
                action_type: actionType,
                performed_by: performedBy,
                performed_at: new Date().toISOString(),
                before_snapshot: { [Object.keys(patch)[0]]: item[Object.keys(patch)[0]] },
                after_snapshot: patch
            });
            
            // Update local state
            Object.assign(item, patch);
            
            // Re-render
            this.applyFiltersAndRender();
        }
    },

    /**
     * Open drawer editor
     */
    openDrawer(item) {
        this.state.selectedItemId = item.id;
        
        // Build therapy area options with "All Therapy Areas" option
        const therapyOptions = this.state.therapyAreas.map(ta => 
            `<option value="${NewsEngineService.escapeHtml(ta.name)}" ${ta.name === item.therapy_area ? 'selected' : ''}>
                ${NewsEngineService.escapeHtml(ta.name)}
            </option>`
        ).join('');
        
        const isAllTherapies = item.therapy_area === 'All' || item.therapy_area === 'ALL';
        const isGeneral = item.therapy_area === 'General' || !item.therapy_area;
        const imageUrl = item.image_url || '';
        
        this.dom.drawerBody.innerHTML = `
            <div class="nm-form-group">
                <label>Title *</label>
                <input type="text" id="editTitle" class="nm-input" value="${NewsEngineService.escapeHtml(item.title || '')}">
            </div>
            
            <div class="nm-form-group">
                <label>Snippet</label>
                <textarea id="editSnippet" class="nm-textarea" rows="4">${NewsEngineService.escapeHtml(item.snippet || '')}</textarea>
            </div>
            
            <!-- Cover Image Section -->
            <div class="nm-form-section nm-image-section">
                <h4><i class="fas fa-image"></i> Cover Image</h4>
                <div class="nm-image-preview-container">
                    <div class="nm-image-preview ${imageUrl ? '' : 'nm-no-image'}" id="editImagePreview">
                        ${imageUrl ? `<img src="${NewsEngineService.escapeHtml(imageUrl)}" alt="Cover image" onerror="this.parentElement.classList.add('nm-no-image'); this.style.display='none';">` : '<i class="fas fa-image"></i><span>No image</span>'}
                    </div>
                    <div class="nm-image-controls">
                        <div class="nm-form-group" style="margin-bottom: 8px;">
                            <label>Image URL</label>
                            <input type="url" id="editImageUrl" class="nm-input" value="${NewsEngineService.escapeHtml(imageUrl)}" placeholder="https://example.com/image.jpg">
                        </div>
                        <div class="nm-image-actions">
                            <button type="button" class="nm-btn nm-btn-sm nm-btn-secondary" onclick="NewsManager.previewImage()">
                                <i class="fas fa-eye"></i> Preview
                            </button>
                            <button type="button" class="nm-btn nm-btn-sm nm-btn-secondary" onclick="NewsManager.clearImage()">
                                <i class="fas fa-times"></i> Clear
                            </button>
                        </div>
                        <small class="nm-help-text">Enter the URL of the cover image. Images from RSS feeds are often available in og:image meta tags.</small>
                    </div>
                </div>
            </div>
            
            <div class="nm-form-row">
                <div class="nm-form-group">
                    <label>Therapy Area</label>
                    <select id="editTherapy" class="nm-select">
                        <option value="All" ${isAllTherapies ? 'selected' : ''}>📢 All Therapy Areas (shows everywhere)</option>
                        <option value="General" ${isGeneral ? 'selected' : ''} disabled>⚠️ General (not recommended)</option>
                        <optgroup label="Specific Therapy Areas">
                            ${therapyOptions}
                        </optgroup>
                    </select>
                </div>
                
                <div class="nm-form-group">
                    <label>Geography</label>
                    <select id="editGeo" class="nm-select">
                        <option value="india" ${item.geo_label === 'india' ? 'selected' : ''}>India</option>
                        <option value="global" ${item.geo_label === 'global' ? 'selected' : ''}>Global</option>
                    </select>
                </div>
            </div>
            
            <div class="nm-form-row">
                <div class="nm-form-group">
                    <label>Content Type</label>
                    <select id="editContentType" class="nm-select">
                        <option value="news" ${item.content_type === 'news' ? 'selected' : ''}>News</option>
                        <option value="regulator" ${item.content_type === 'regulator' ? 'selected' : ''}>Regulator</option>
                        <option value="study" ${item.content_type === 'study' ? 'selected' : ''}>Study</option>
                        <option value="press" ${item.content_type === 'press' ? 'selected' : ''}>Press Release</option>
                        <option value="video" ${item.content_type === 'video' ? 'selected' : ''}>Video</option>
                        <option value="blog" ${item.content_type === 'blog' ? 'selected' : ''}>Blog</option>
                        <option value="social" ${item.content_type === 'social' ? 'selected' : ''}>Social</option>
                    </select>
                </div>
                
                <div class="nm-form-group">
                    <label>Status</label>
                    <select id="editStatus" class="nm-select">
                        <option value="queued" ${item.status === 'queued' ? 'selected' : ''}>Queued</option>
                        <option value="needs_review" ${item.status === 'needs_review' ? 'selected' : ''}>Needs Review</option>
                        <option value="published" ${item.status === 'published' ? 'selected' : ''}>Published</option>
                        <option value="rejected" ${item.status === 'rejected' ? 'selected' : ''}>Rejected</option>
                    </select>
                </div>
            </div>
            
            <div class="nm-form-row">
                <div class="nm-form-group">
                    <label class="nm-checkbox-label">
                        <input type="checkbox" id="editPinned" ${item.is_pinned ? 'checked' : ''}>
                        <span>Pinned</span>
                    </label>
                </div>
                
                <div class="nm-form-group">
                    <label class="nm-checkbox-label">
                        <input type="checkbox" id="editImportant" ${item.is_important ? 'checked' : ''}>
                        <span>Important</span>
                    </label>
                </div>
            </div>
            
            <div class="nm-form-group">
                <label>Editor Note</label>
                <textarea id="editNote" class="nm-textarea" rows="3" placeholder="Internal notes...">${NewsEngineService.escapeHtml(item.editor_note || '')}</textarea>
            </div>
            
            <div class="nm-form-group nm-readonly">
                <label>URL</label>
                <div class="nm-readonly-field">
                    <a href="${item.canonical_url}" target="_blank" rel="noopener noreferrer">${NewsEngineService.escapeHtml(item.canonical_url || '')}</a>
                </div>
            </div>
            
            <div class="nm-form-row nm-readonly">
                <div class="nm-form-group">
                    <label>Published At</label>
                    <div class="nm-readonly-field">${item.published_at ? new Date(item.published_at).toLocaleString() : '--'}</div>
                </div>
                
                <div class="nm-form-group">
                    <label>Fetched At</label>
                    <div class="nm-readonly-field">${item.fetched_at ? new Date(item.fetched_at).toLocaleString() : '--'}</div>
                </div>
            </div>
            
            <div class="nm-form-row nm-readonly">
                <div class="nm-form-group">
                    <label>Relevance Score</label>
                    <div class="nm-readonly-field">${item.relevance_score || 0}</div>
                </div>
                
                <div class="nm-form-group">
                    <label>Credibility Score</label>
                    <div class="nm-readonly-field">${item.credibility_score || 0}</div>
                </div>
                
                <div class="nm-form-group">
                    <label>Final Score</label>
                    <div class="nm-readonly-field">${item.final_score || 0}</div>
                </div>
            </div>
        `;
        
        this.dom.drawer.classList.add('open');
    },
    
    /**
     * Preview image from URL input
     */
    previewImage() {
        const urlInput = document.getElementById('editImageUrl');
        const previewContainer = document.getElementById('editImagePreview');
        const url = urlInput.value.trim();
        
        if (!url) {
            previewContainer.innerHTML = '<i class="fas fa-image"></i><span>No image</span>';
            previewContainer.classList.add('nm-no-image');
            return;
        }
        
        previewContainer.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>Loading...</span>';
        previewContainer.classList.add('nm-no-image');
        
        const img = new Image();
        img.onload = () => {
            previewContainer.innerHTML = `<img src="${NewsEngineService.escapeHtml(url)}" alt="Cover image preview">`;
            previewContainer.classList.remove('nm-no-image');
        };
        img.onerror = () => {
            previewContainer.innerHTML = '<i class="fas fa-exclamation-triangle"></i><span>Image failed to load</span>';
            previewContainer.classList.add('nm-no-image');
        };
        img.src = url;
    },
    
    /**
     * Clear image URL and preview
     */
    clearImage() {
        const urlInput = document.getElementById('editImageUrl');
        const previewContainer = document.getElementById('editImagePreview');
        
        urlInput.value = '';
        previewContainer.innerHTML = '<i class="fas fa-image"></i><span>No image</span>';
        previewContainer.classList.add('nm-no-image');
    },

    /**
     * Close drawer
     */
    closeDrawer() {
        this.dom.drawer.classList.remove('open');
        this.state.selectedItemId = null;
    },

    /**
     * Save item (PATCH)
     */
    async saveItem() {
        const itemId = this.state.selectedItemId;
        if (!itemId) return;
        
        const item = this.state.items.find(i => i.id === itemId);
        if (!item) return;
        
        const patch = this.collectFormData();
        
        const updated = await NewsEngineService.patchNewsItem(itemId, patch);
        if (updated) {
            // Log audit
            const user = AuthService.getCurrentUser();
            await NewsEngineService.createEditorAction({
                news_item_id: itemId,
                action_type: 'edit',
                performed_by: user ? user.email || user.username : 'admin',
                performed_at: new Date().toISOString(),
                before_snapshot: item,
                after_snapshot: patch
            });
            
            // Update state
            Object.assign(item, patch);
            
            this.closeDrawer();
            this.applyFiltersAndRender();
        }
    },

    /**
     * Save and publish
     */
    async saveAndPublish() {
        const itemId = this.state.selectedItemId;
        if (!itemId) return;
        
        const item = this.state.items.find(i => i.id === itemId);
        if (!item) return;
        
        const patch = this.collectFormData();
        patch.status = 'published';
        if (!patch.published_at) {
            patch.published_at = new Date().toISOString();
        }
        
        const updated = await NewsEngineService.patchNewsItem(itemId, patch);
        if (updated) {
            // Log audit
            const user = AuthService.getCurrentUser();
            await NewsEngineService.createEditorAction({
                news_item_id: itemId,
                action_type: 'publish',
                performed_by: user ? user.email || user.username : 'admin',
                performed_at: new Date().toISOString(),
                before_snapshot: item,
                after_snapshot: patch
            });
            
            Object.assign(item, patch);
            this.closeDrawer();
            this.applyFiltersAndRender();
        }
    },

    /**
     * Reject item
     */
    async rejectItem() {
        const itemId = this.state.selectedItemId;
        if (!itemId) return;
        
        const item = this.state.items.find(i => i.id === itemId);
        if (!item) return;
        
        const patch = { status: 'rejected' };
        
        const updated = await NewsEngineService.patchNewsItem(itemId, patch);
        if (updated) {
            // Log audit
            const user = AuthService.getCurrentUser();
            await NewsEngineService.createEditorAction({
                news_item_id: itemId,
                action_type: 'reject',
                performed_by: user ? user.email || user.username : 'admin',
                performed_at: new Date().toISOString(),
                before_snapshot: { status: item.status },
                after_snapshot: patch
            });
            
            Object.assign(item, patch);
            this.closeDrawer();
            this.applyFiltersAndRender();
        }
    },

    /**
     * Collect form data from drawer
     */
    collectFormData() {
        return {
            title: document.getElementById('editTitle').value.trim(),
            snippet: document.getElementById('editSnippet').value.trim(),
            image_url: document.getElementById('editImageUrl').value.trim(),
            therapy_area: document.getElementById('editTherapy').value,
            geo_label: document.getElementById('editGeo').value,
            content_type: document.getElementById('editContentType').value,
            status: document.getElementById('editStatus').value,
            is_pinned: document.getElementById('editPinned').checked,
            is_important: document.getElementById('editImportant').checked,
            editor_note: document.getElementById('editNote').value.trim()
        };
    },

    /**
     * Open run health modal
     */
    async openRunHealthModal() {
        const result = await NewsEngineService.getNewsRuns({ limit: 10 });
        const runs = result.data || [];
        
        const runsHtml = runs.length === 0 ? '<p>No ingestion runs found.</p>' : runs.map(run => {
            const statusClass = run.status === 'completed' ? 'success' : run.status === 'failed' ? 'error' : 'info';
            const timeStr = NewsEngineService.formatRelativeTime(run.started_at);
            
            return `
                <div class="nm-run-item">
                    <div class="nm-run-status nm-status-${statusClass}">${run.status}</div>
                    <div class="nm-run-details">
                        <div>Started: ${timeStr}</div>
                        <div>Items fetched: ${run.items_fetched || 0}</div>
                        <div>Items added: ${run.items_added || 0}</div>
                        ${run.error_summary ? `<div class="nm-run-error">${NewsEngineService.escapeHtml(run.error_summary)}</div>` : ''}
                    </div>
                </div>
            `;
        }).join('');
        
        this.showModal(`
            <h2><i class="fas fa-heartbeat"></i> Ingestion Run Health</h2>
            <div class="nm-modal-body">
                <div class="nm-runs-list">${runsHtml}</div>
            </div>
            <div class="nm-modal-footer">
                <button class="nm-btn nm-btn-secondary" onclick="NewsManager.closeModal()">Close</button>
            </div>
        `);
    },

    /**
     * Open manual add modal
     */
    openManualAddModal() {
        const therapyOptions = this.state.therapyAreas.map(ta => 
            `<option value="${NewsEngineService.escapeHtml(ta.name)}">${NewsEngineService.escapeHtml(ta.name)}</option>`
        ).join('');
        
        this.showModal(`
            <h2><i class="fas fa-plus"></i> Manually Add News Item</h2>
            <div class="nm-modal-body">
                <div class="nm-form-group">
                    <label>URL *</label>
                    <input type="url" id="manualUrl" class="nm-input" placeholder="https://example.com/article" required>
                </div>
                
                <div class="nm-form-group">
                    <label>Title *</label>
                    <input type="text" id="manualTitle" class="nm-input" required>
                </div>
                
                <div class="nm-form-group">
                    <label>Snippet</label>
                    <textarea id="manualSnippet" class="nm-textarea" rows="3"></textarea>
                </div>
                
                <!-- Cover Image Section -->
                <div class="nm-form-section nm-image-section-modal">
                    <label><i class="fas fa-image"></i> Cover Image URL</label>
                    <div class="nm-image-input-row">
                        <input type="url" id="manualImageUrl" class="nm-input" placeholder="https://example.com/image.jpg">
                        <button type="button" class="nm-btn nm-btn-sm nm-btn-secondary" onclick="NewsManager.previewManualImage()">
                            <i class="fas fa-eye"></i>
                        </button>
                    </div>
                    <div class="nm-image-preview-small nm-no-image" id="manualImagePreview">
                        <i class="fas fa-image"></i>
                    </div>
                    <small class="nm-help-text">Optional: Add a cover image for this news item</small>
                </div>
                
                <div class="nm-form-row">
                    <div class="nm-form-group">
                        <label>Therapy Area *</label>
                        <select id="manualTherapy" class="nm-select">
                            <option value="All">📢 All Therapy Areas (shows everywhere)</option>
                            <optgroup label="Specific Therapy Areas">
                                ${therapyOptions}
                            </optgroup>
                        </select>
                    </div>
                    
                    <div class="nm-form-group">
                        <label>Geography *</label>
                        <select id="manualGeo" class="nm-select">
                            <option value="india">India</option>
                            <option value="global">Global</option>
                        </select>
                    </div>
                </div>
                
                <div class="nm-form-row">
                    <div class="nm-form-group">
                        <label>Content Type *</label>
                        <select id="manualContentType" class="nm-select">
                            <option value="news">News</option>
                            <option value="regulator">Regulator</option>
                            <option value="study">Study</option>
                            <option value="press">Press Release</option>
                            <option value="video">Video</option>
                            <option value="blog">Blog</option>
                            <option value="social">Social</option>
                        </select>
                    </div>
                    
                    <div class="nm-form-group">
                        <label>Source Name</label>
                        <input type="text" id="manualSource" class="nm-input" placeholder="Source name">
                    </div>
                </div>
                
                <div class="nm-form-row">
                    <div class="nm-form-group">
                        <label>Status</label>
                        <select id="manualStatus" class="nm-select">
                            <option value="published" selected>Published</option>
                            <option value="needs_review">Needs Review</option>
                            <option value="queued">Queued</option>
                        </select>
                    </div>
                </div>
                
                <div class="nm-form-row">
                    <div class="nm-form-group">
                        <label class="nm-checkbox-label">
                            <input type="checkbox" id="manualImportant">
                            <span>Mark as Important</span>
                        </label>
                    </div>
                    
                    <div class="nm-form-group">
                        <label class="nm-checkbox-label">
                            <input type="checkbox" id="manualPinned">
                            <span>Pin Item</span>
                        </label>
                    </div>
                </div>
            </div>
            <div class="nm-modal-footer">
                <button class="nm-btn nm-btn-secondary" onclick="NewsManager.closeModal()">Cancel</button>
                <button class="nm-btn nm-btn-primary" onclick="NewsManager.submitManualAdd()">Add Item</button>
            </div>
        `);
    },
    
    /**
     * Preview image for manual add modal
     */
    previewManualImage() {
        const urlInput = document.getElementById('manualImageUrl');
        const previewContainer = document.getElementById('manualImagePreview');
        const url = urlInput.value.trim();
        
        if (!url) {
            previewContainer.innerHTML = '<i class="fas fa-image"></i>';
            previewContainer.classList.add('nm-no-image');
            return;
        }
        
        previewContainer.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        
        const img = new Image();
        img.onload = () => {
            previewContainer.innerHTML = `<img src="${NewsEngineService.escapeHtml(url)}" alt="Preview">`;
            previewContainer.classList.remove('nm-no-image');
        };
        img.onerror = () => {
            previewContainer.innerHTML = '<i class="fas fa-exclamation-triangle"></i>';
            previewContainer.classList.add('nm-no-image');
        };
        img.src = url;
    },

    /**
     * Submit manual add
     */
    async submitManualAdd() {
        const url = document.getElementById('manualUrl').value.trim();
        const title = document.getElementById('manualTitle').value.trim();
        
        if (!url || !title) {
            alert('URL and Title are required');
            return;
        }
        
        const user = AuthService.getCurrentUser();
        const now = new Date().toISOString();
        
        const payload = {
            canonical_url: NewsEngineService.normalizeUrl(url),
            title: title,
            snippet: document.getElementById('manualSnippet').value.trim(),
            image_url: document.getElementById('manualImageUrl').value.trim(),
            therapy_area: document.getElementById('manualTherapy').value,
            geo_label: document.getElementById('manualGeo').value,
            content_type: document.getElementById('manualContentType').value,
            source_name: document.getElementById('manualSource').value.trim() || 'Manual Entry',
            status: document.getElementById('manualStatus').value,
            is_important: document.getElementById('manualImportant').checked,
            is_pinned: document.getElementById('manualPinned').checked,
            created_by: user ? user.email || user.username : 'admin',
            published_at: document.getElementById('manualStatus').value === 'published' ? now : null,
            fetched_at: now
        };
        
        const created = await NewsEngineService.createNewsItem(payload);
        if (created) {
            // Log audit
            await NewsEngineService.createEditorAction({
                news_item_id: created.id,
                action_type: 'manual_add',
                performed_by: payload.created_by,
                performed_at: now,
                before_snapshot: {},
                after_snapshot: payload
            });
            
            // Add to local state
            this.state.items.unshift(created);
            
            this.closeModal();
            this.applyFiltersAndRender();
        } else {
            alert('Failed to add item. Please try again.');
        }
    },

    /**
     * Show modal
     */
    showModal(html) {
        const content = this.dom.modal.querySelector('.nm-modal-content');
        content.innerHTML = html;
        this.dom.modal.classList.add('open');
        
        // Close on overlay click
        const overlay = this.dom.modal.querySelector('.nm-modal-overlay');
        overlay.onclick = () => this.closeModal();
    },

    /**
     * Close modal
     */
    closeModal() {
        this.dom.modal.classList.remove('open');
    },

    /**
     * Show loading state
     */
    showLoading() {
        this.dom.itemList.innerHTML = `
            <div class="nm-loading">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading news items...</p>
            </div>
        `;
    },

    /**
     * Show empty state
     */
    showEmpty() {
        this.dom.itemList.innerHTML = `
            <div class="nm-empty">
                <i class="fas fa-inbox"></i>
                <p>No items found matching your filters.</p>
            </div>
        `;
    },

    /**
     * Show error state
     */
    showError(message) {
        this.dom.itemList.innerHTML = `
            <div class="nm-error">
                <i class="fas fa-exclamation-triangle"></i>
                <p>${NewsEngineService.escapeHtml(message)}</p>
            </div>
        `;
    },

    /**
     * Debounce helper
     */
    debounce(func, wait) {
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
};

// Initialize on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => NewsManager.initialize());
} else {
    NewsManager.initialize();
}
