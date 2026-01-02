/**
 * News Sources Manager
 * Admin interface for managing news sources
 * Includes manual RSS fetch functionality
 */

// Require admin authentication
if (!AuthService.requireAdmin()) {
    // Will redirect automatically if not admin
}

const SourcesManager = {
    state: {
        sources: [],
        filtered: [],
        searchTerm: '',
        editingSource: null,
        fetchingSourceId: null // Track which source is currently being fetched
    },

    // CORS proxy for fetching RSS feeds (browser security requires this)
    // Using multiple fallback options for reliability
    CORS_PROXIES: [
        { url: 'https://api.rss2json.com/v1/api.json?rss_url=', type: 'json' },
        { url: 'https://api.allorigins.win/get?url=', type: 'allorigins' },
        { url: 'https://corsproxy.io/?', type: 'raw' }
    ],

    /**
     * Initialize
     */
    async initialize() {
        console.log('SourcesManager: Initializing...');
        
        this.loadUserInfo();
        this.bindEvents();
        await this.loadSources();
        
        console.log('SourcesManager: Ready');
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
        // Search
        document.getElementById('sourceSearch').addEventListener('input', (e) => {
            this.state.searchTerm = e.target.value.trim().toLowerCase();
            this.filterAndRender();
        });
        
        // Add source button
        document.getElementById('addSourceBtn').addEventListener('click', () => {
            this.openSourceModal();
        });
        
        // Table actions - event delegation
        document.getElementById('sourcesTableBody').addEventListener('click', async (e) => {
            const btn = e.target.closest('[data-action]');
            if (!btn) return;
            
            const sourceId = btn.dataset.sourceId;
            const action = btn.dataset.action;
            
            if (action === 'edit') {
                const source = this.state.sources.find(s => s.id === sourceId);
                if (source) this.openSourceModal(source);
            } else if (action === 'fetch') {
                const source = this.state.sources.find(s => s.id === sourceId);
                if (source) await this.fetchSourceNow(source);
            }
        });
        
        // Toggle active switches
        document.getElementById('sourcesTableBody').addEventListener('change', (e) => {
            if (e.target.classList.contains('source-active-toggle')) {
                const sourceId = e.target.dataset.sourceId;
                const isActive = e.target.checked;
                this.toggleSourceActive(sourceId, isActive);
            }
        });
    },

    /**
     * Load sources from API
     */
    async loadSources() {
        try {
            const result = await NewsEngineService.getNewsSources({ limit: 500, sort: 'name' });
            this.state.sources = result.data || [];
            this.filterAndRender();
        } catch (error) {
            console.error('SourcesManager: Error loading sources', error);
            this.showError('Failed to load sources');
        }
    },

    /**
     * Filter and render
     */
    filterAndRender() {
        let filtered = [...this.state.sources];
        
        // Apply search filter
        if (this.state.searchTerm) {
            filtered = filtered.filter(source => {
                const name = (source.name || '').toLowerCase();
                const type = (source.source_type || '').toLowerCase();
                const geo = (source.geo_scope || '').toLowerCase();
                return name.includes(this.state.searchTerm) || 
                       type.includes(this.state.searchTerm) || 
                       geo.includes(this.state.searchTerm);
            });
        }
        
        this.state.filtered = filtered;
        this.render();
    },

    /**
     * Render table
     */
    render() {
        const tbody = document.getElementById('sourcesTableBody');
        
        if (this.state.filtered.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" style="text-align: center; padding: 40px;">
                        <i class="fas fa-inbox" style="font-size: 48px; color: #ddd;"></i>
                        <p style="margin-top: 12px; color: #999;">No sources found</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        const html = this.state.filtered.map(source => this.renderSourceRow(source)).join('');
        tbody.innerHTML = html;
    },

    /**
     * Render single source row
     */
    renderSourceRow(source) {
        const lastFetch = source.last_fetch_at ? 
            NewsEngineService.formatRelativeTime(source.last_fetch_at) : 
            'Never';
        
        const statusClass = source.last_fetch_status === 'success' ? 'success' : 
                          source.last_fetch_status === 'error' ? 'error' : '';
        
        const isFetching = this.state.fetchingSourceId === source.id;
        const canFetch = source.source_type === 'rss' && source.feed_url;
        
        return `
            <tr>
                <td>
                    <strong>${NewsEngineService.escapeHtml(source.name || 'Unnamed')}</strong>
                    ${source.feed_url ? `<br><small style="color: #999;">${NewsEngineService.escapeHtml(source.feed_url.substring(0, 50))}...</small>` : ''}
                </td>
                <td>
                    <span class="nm-pill nm-pill-type">${NewsEngineService.escapeHtml(source.source_type || 'N/A')}</span>
                </td>
                <td>
                    <span class="nm-pill nm-pill-geo">${NewsEngineService.escapeHtml(source.geo_scope || 'N/A')}</span>
                </td>
                <td>${source.credibility_tier || '-'}</td>
                <td>${source.weight || '1.0'}</td>
                <td>
                    <label class="toggle-switch">
                        <input type="checkbox" class="source-active-toggle" data-source-id="${source.id}" ${source.is_active ? 'checked' : ''}>
                        <span class="toggle-slider"></span>
                    </label>
                </td>
                <td>
                    ${lastFetch}
                    ${source.last_fetch_status ? `<br><small class="nm-status-${statusClass}">${source.last_fetch_status}</small>` : ''}
                </td>
                <td>
                    <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                        ${canFetch ? `
                            <button class="nm-quick-btn nm-btn-fetch ${isFetching ? 'fetching' : ''}" 
                                    data-action="fetch" 
                                    data-source-id="${source.id}"
                                    ${isFetching ? 'disabled' : ''}
                                    title="Fetch articles now">
                                <i class="fas ${isFetching ? 'fa-spinner fa-spin' : 'fa-download'}"></i> 
                                ${isFetching ? 'Fetching...' : 'Fetch'}
                            </button>
                        ` : ''}
                        <button class="nm-quick-btn nm-btn-edit" data-action="edit" data-source-id="${source.id}">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                    </div>
                </td>
            </tr>
        `;
    },

    /**
     * Fetch RSS feed now (manual trigger)
     */
    async fetchSourceNow(source) {
        if (!source.feed_url) {
            alert('No feed URL configured for this source');
            return;
        }

        if (source.source_type !== 'rss') {
            alert('Manual fetch is only supported for RSS sources');
            return;
        }

        console.log(`Fetching RSS feed for: ${source.name}`);
        this.state.fetchingSourceId = source.id;
        this.filterAndRender();

        try {
            // Fetch and parse RSS
            const articles = await this.fetchRSSFeed(source.feed_url);
            console.log(`Parsed ${articles.length} articles from feed`);

            if (articles.length === 0) {
                throw new Error('No articles found in feed');
            }

            // Get existing news items to check for duplicates
            const existingResult = await NewsEngineService.getNewsItems({ limit: 5000 });
            const existingUrls = new Set((existingResult.data || []).map(item => item.canonical_url));
            console.log(`Found ${existingUrls.size} existing articles in database`);

            // Filter out duplicates and prepare for insert
            const newArticles = articles.filter(article => !existingUrls.has(article.link));
            console.log(`${newArticles.length} new articles to add (${articles.length - newArticles.length} duplicates skipped)`);

            // Save new articles
            let savedCount = 0;
            let errorCount = 0;

            for (const article of newArticles) {
                try {
                    const newsItem = this.transformToNewsItem(article, source);
                    await NewsEngineService.createNewsItem(newsItem);
                    savedCount++;
                } catch (err) {
                    console.error('Error saving article:', article.title, err);
                    errorCount++;
                }
            }

            // Update source fetch status
            await NewsEngineService.patchNewsSource(source.id, {
                last_fetch_at: new Date().toISOString(),
                last_fetch_status: 'success'
            });

            // Update local state
            const sourceIndex = this.state.sources.findIndex(s => s.id === source.id);
            if (sourceIndex !== -1) {
                this.state.sources[sourceIndex].last_fetch_at = new Date().toISOString();
                this.state.sources[sourceIndex].last_fetch_status = 'success';
            }

            // Show success message
            const message = `✅ Fetch complete!\n\n` +
                `• ${articles.length} articles in feed\n` +
                `• ${savedCount} new articles saved\n` +
                `• ${articles.length - newArticles.length} duplicates skipped` +
                (errorCount > 0 ? `\n• ${errorCount} errors` : '');
            
            alert(message);

        } catch (error) {
            console.error('Fetch error:', error);
            
            // Update source fetch status to error
            await NewsEngineService.patchNewsSource(source.id, {
                last_fetch_at: new Date().toISOString(),
                last_fetch_status: 'error'
            });

            // Update local state
            const sourceIndex = this.state.sources.findIndex(s => s.id === source.id);
            if (sourceIndex !== -1) {
                this.state.sources[sourceIndex].last_fetch_at = new Date().toISOString();
                this.state.sources[sourceIndex].last_fetch_status = 'error';
            }

            alert(`❌ Fetch failed: ${error.message}`);
        } finally {
            this.state.fetchingSourceId = null;
            this.filterAndRender();
        }
    },

    /**
     * Fetch RSS feed via CORS proxy
     */
    async fetchRSSFeed(feedUrl) {
        let lastError = null;

        // Try each CORS proxy
        for (const proxy of this.CORS_PROXIES) {
            try {
                console.log(`Trying proxy: ${proxy.url} (type: ${proxy.type})`);
                
                if (proxy.type === 'json') {
                    // rss2json returns parsed JSON directly
                    const proxyUrl = proxy.url + encodeURIComponent(feedUrl);
                    const response = await fetch(proxyUrl);
                    
                    if (!response.ok) {
                        throw new Error(`HTTP ${response.status}`);
                    }
                    
                    const json = await response.json();
                    
                    if (json.status !== 'ok') {
                        throw new Error(json.message || 'RSS2JSON error');
                    }
                    
                    // Convert rss2json format to our article format
                    return (json.items || []).map(item => ({
                        title: item.title || '',
                        link: item.link || '',
                        description: this.stripHtml(item.description || ''),
                        content: item.content || '',
                        pubDate: item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString(),
                        creator: item.author || '',
                        categories: item.categories || []
                    }));
                    
                } else if (proxy.type === 'allorigins') {
                    // allorigins wraps response in JSON with 'contents' field
                    const proxyUrl = proxy.url + encodeURIComponent(feedUrl);
                    const response = await fetch(proxyUrl);
                    
                    if (!response.ok) {
                        throw new Error(`HTTP ${response.status}`);
                    }
                    
                    const json = await response.json();
                    const xmlText = json.contents;
                    
                    if (!xmlText) {
                        throw new Error('Empty response from allorigins');
                    }
                    
                    return this.parseRSSXML(xmlText);
                    
                } else {
                    // Raw proxy returns XML directly
                    const proxyUrl = proxy.url + encodeURIComponent(feedUrl);
                    const response = await fetch(proxyUrl, {
                        headers: {
                            'Accept': 'application/rss+xml, application/xml, text/xml, */*'
                        }
                    });

                    if (!response.ok) {
                        throw new Error(`HTTP ${response.status}`);
                    }

                    const xmlText = await response.text();
                    return this.parseRSSXML(xmlText);
                }

            } catch (error) {
                console.warn(`Proxy ${proxy.url} failed:`, error.message);
                lastError = error;
            }
        }

        throw new Error(`All proxies failed. Last error: ${lastError?.message || 'Unknown'}`);
    },

    /**
     * Parse RSS XML into article objects
     */
    parseRSSXML(xmlText) {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, 'text/xml');

        // Check for parse errors
        const parseError = xmlDoc.querySelector('parsererror');
        if (parseError) {
            throw new Error('Invalid RSS XML format');
        }

        const articles = [];
        const items = xmlDoc.querySelectorAll('item');

        items.forEach((item, index) => {
            try {
                const title = item.querySelector('title')?.textContent?.trim() || '';
                const link = item.querySelector('link')?.textContent?.trim() || '';
                const description = item.querySelector('description')?.textContent?.trim() || '';
                const pubDate = item.querySelector('pubDate')?.textContent?.trim() || '';
                const creator = item.querySelector('creator')?.textContent?.trim() || 
                               item.querySelector('author')?.textContent?.trim() || '';
                
                // Get categories
                const categories = [];
                item.querySelectorAll('category').forEach(cat => {
                    if (cat.textContent) categories.push(cat.textContent.trim());
                });

                // Get content:encoded if available (full content)
                const contentEncoded = item.querySelector('encoded')?.textContent?.trim() || '';

                if (title && link) {
                    articles.push({
                        title,
                        link,
                        description: this.stripHtml(description),
                        content: contentEncoded,
                        pubDate: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
                        creator,
                        categories
                    });
                }
            } catch (err) {
                console.warn(`Error parsing item ${index}:`, err);
            }
        });

        return articles;
    },

    /**
     * Strip HTML tags from text
     */
    stripHtml(html) {
        if (!html) return '';
        const div = document.createElement('div');
        div.innerHTML = html;
        return div.textContent || div.innerText || '';
    },

    /**
     * Transform RSS article to news_items format
     */
    transformToNewsItem(article, source) {
        // Determine geo_label based on source settings
        let geoLabel = source.geo_scope || 'global';
        if (geoLabel === 'both') {
            // Default to 'india' for sources marked as 'both'
            geoLabel = 'india';
        }

        // Determine content type from categories or default
        let contentType = 'news';
        const categoriesLower = (article.categories || []).map(c => c.toLowerCase());
        
        if (categoriesLower.some(c => c.includes('press') || c.includes('release'))) {
            contentType = 'press';
        } else if (categoriesLower.some(c => c.includes('study') || c.includes('research') || c.includes('clinical'))) {
            contentType = 'study';
        } else if (categoriesLower.some(c => c.includes('regulat') || c.includes('fda') || c.includes('approval'))) {
            contentType = 'regulator';
        } else if (categoriesLower.some(c => c.includes('video'))) {
            contentType = 'video';
        } else if (categoriesLower.some(c => c.includes('blog') || c.includes('opinion'))) {
            contentType = 'blog';
        }

        // Calculate a simple relevance score based on source credibility and weight
        const baseScore = (source.credibility_tier || 3) / 5;
        const weightedScore = baseScore * (source.weight || 1.0);
        const finalScore = Math.min(1.0, Math.max(0.1, weightedScore));

        // Determine therapy area from source settings or mark as general
        const therapyAreas = source.therapy_scopes || [];
        const therapyArea = therapyAreas.length > 0 ? therapyAreas[0] : 'General';

        // Create snippet from description or content
        let snippet = article.description || '';
        if (!snippet && article.content) {
            snippet = this.stripHtml(article.content).substring(0, 300);
        }
        if (snippet.length > 300) {
            snippet = snippet.substring(0, 297) + '...';
        }

        return {
            therapy_area: therapyArea,
            status: 'queued',  // Start as queued so admin can review and assign therapy area before publishing
            title: article.title,
            snippet: snippet,
            source_name: source.name,
            canonical_url: article.link,
            published_at: article.pubDate,
            geo_label: geoLabel,
            content_type: contentType,
            final_score: parseFloat(finalScore.toFixed(2)),
            is_important: finalScore >= 0.8
        };
    },

    /**
     * Toggle source active status
     */
    async toggleSourceActive(sourceId, isActive) {
        const source = this.state.sources.find(s => s.id === sourceId);
        if (!source) return;
        
        const updated = await NewsEngineService.patchNewsSource(sourceId, { is_active: isActive });
        if (updated) {
            source.is_active = isActive;
            console.log(`Source "${source.name}" ${isActive ? 'enabled' : 'disabled'}`);
        }
    },

    /**
     * Open source modal (add or edit)
     */
    openSourceModal(source = null) {
        this.state.editingSource = source;
        const isEdit = source !== null;
        
        const modalContent = document.querySelector('#sourceModal .nm-modal-content');
        modalContent.innerHTML = `
            <h2>
                <i class="fas fa-${isEdit ? 'edit' : 'plus'}"></i>
                ${isEdit ? 'Edit Source' : 'Add New Source'}
            </h2>
            <div class="nm-modal-body">
                <div class="nm-form-group">
                    <label>Name *</label>
                    <input type="text" id="sourceName" class="nm-input" value="${isEdit ? NewsEngineService.escapeHtml(source.name || '') : ''}" required>
                </div>
                
                <div class="nm-form-row">
                    <div class="nm-form-group">
                        <label>Source Type *</label>
                        <select id="sourceType" class="nm-select">
                            <option value="rss" ${isEdit && source.source_type === 'rss' ? 'selected' : ''}>RSS Feed</option>
                            <option value="html" ${isEdit && source.source_type === 'html' ? 'selected' : ''}>HTML Scraper</option>
                            <option value="api" ${isEdit && source.source_type === 'api' ? 'selected' : ''}>API</option>
                        </select>
                    </div>
                    
                    <div class="nm-form-group">
                        <label>Geography Scope *</label>
                        <select id="sourceGeoScope" class="nm-select">
                            <option value="india" ${isEdit && source.geo_scope === 'india' ? 'selected' : ''}>India</option>
                            <option value="global" ${isEdit && source.geo_scope === 'global' ? 'selected' : ''}>Global</option>
                            <option value="both" ${isEdit && source.geo_scope === 'both' ? 'selected' : ''}>Both</option>
                        </select>
                    </div>
                </div>
                
                <div class="nm-form-group">
                    <label>Base URL</label>
                    <input type="url" id="sourceBaseUrl" class="nm-input" value="${isEdit ? NewsEngineService.escapeHtml(source.base_url || '') : ''}" placeholder="https://example.com">
                </div>
                
                <div class="nm-form-group">
                    <label>Feed URL (for RSS)</label>
                    <input type="url" id="sourceFeedUrl" class="nm-input" value="${isEdit ? NewsEngineService.escapeHtml(source.feed_url || '') : ''}" placeholder="https://example.com/feed.xml">
                </div>
                
                <div class="nm-form-group">
                    <label>Therapy Areas (comma-separated)</label>
                    <input type="text" id="sourceTherapies" class="nm-input" value="${isEdit ? NewsEngineService.escapeHtml((source.therapy_scopes || []).join(', ')) : ''}" placeholder="Cardiology, Oncology, Diabetes">
                    <small style="color: #999; font-size: 12px;">Leave empty for all therapy areas. Use exact therapy area names.</small>
                </div>
                
                <div class="nm-form-row">
                    <div class="nm-form-group">
                        <label>Credibility Tier (1-5)</label>
                        <input type="number" id="sourceCredibilityTier" class="nm-input" min="1" max="5" value="${isEdit ? (source.credibility_tier || 3) : 3}">
                    </div>
                    
                    <div class="nm-form-group">
                        <label>Weight (0.1-5.0)</label>
                        <input type="number" id="sourceWeight" class="nm-input" min="0.1" max="5.0" step="0.1" value="${isEdit ? (source.weight || 1.0) : 1.0}">
                    </div>
                    
                    <div class="nm-form-group">
                        <label>Rate Limit (per day)</label>
                        <input type="number" id="sourceRateLimit" class="nm-input" min="1" value="${isEdit ? (source.rate_limit_per_day || 100) : 100}">
                    </div>
                </div>
                
                <div class="nm-form-group">
                    <label>Notes</label>
                    <textarea id="sourceNotes" class="nm-textarea" rows="3" placeholder="Internal notes...">${isEdit ? NewsEngineService.escapeHtml(source.notes || '') : ''}</textarea>
                </div>
                
                <div class="nm-form-group">
                    <label class="nm-checkbox-label">
                        <input type="checkbox" id="sourceIsActive" ${isEdit ? (source.is_active ? 'checked' : '') : 'checked'}>
                        <span>Active</span>
                    </label>
                </div>
            </div>
            <div class="nm-modal-footer">
                <button class="nm-btn nm-btn-secondary" onclick="SourcesManager.closeModal()">Cancel</button>
                <button class="nm-btn nm-btn-primary" onclick="SourcesManager.saveSource()">${isEdit ? 'Update' : 'Add'} Source</button>
            </div>
        `;
        
        document.getElementById('sourceModal').classList.add('open');
        
        // Close on overlay click
        document.querySelector('#sourceModal .nm-modal-overlay').onclick = () => this.closeModal();
    },

    /**
     * Close modal
     */
    closeModal() {
        document.getElementById('sourceModal').classList.remove('open');
        this.state.editingSource = null;
    },

    /**
     * Save source (create or update)
     */
    async saveSource() {
        const name = document.getElementById('sourceName').value.trim();
        const sourceType = document.getElementById('sourceType').value;
        
        if (!name || !sourceType) {
            alert('Name and Source Type are required');
            return;
        }
        
        const therapiesStr = document.getElementById('sourceTherapies').value.trim();
        const therapyScopes = therapiesStr ? therapiesStr.split(',').map(t => t.trim()).filter(t => t) : [];
        
        const payload = {
            name: name,
            source_type: sourceType,
            base_url: document.getElementById('sourceBaseUrl').value.trim(),
            feed_url: document.getElementById('sourceFeedUrl').value.trim(),
            geo_scope: document.getElementById('sourceGeoScope').value,
            therapy_scopes: therapyScopes,
            credibility_tier: parseInt(document.getElementById('sourceCredibilityTier').value, 10),
            weight: parseFloat(document.getElementById('sourceWeight').value),
            rate_limit_per_day: parseInt(document.getElementById('sourceRateLimit').value, 10),
            notes: document.getElementById('sourceNotes').value.trim(),
            is_active: document.getElementById('sourceIsActive').checked
        };
        
        // Client-side validation
        if (sourceType === 'rss' && !payload.feed_url) {
            alert('Feed URL is required for RSS sources');
            return;
        }
        
        if (sourceType === 'html' && !payload.base_url) {
            alert('Base URL is required for HTML scrapers');
            return;
        }
        
        let result;
        if (this.state.editingSource) {
            // Update existing
            result = await NewsEngineService.patchNewsSource(this.state.editingSource.id, payload);
            if (result) {
                const index = this.state.sources.findIndex(s => s.id === this.state.editingSource.id);
                if (index !== -1) {
                    this.state.sources[index] = { ...this.state.sources[index], ...result };
                }
            }
        } else {
            // Create new
            result = await NewsEngineService.createNewsSource(payload);
            if (result) {
                this.state.sources.unshift(result);
            }
        }
        
        if (result) {
            this.closeModal();
            this.filterAndRender();
        } else {
            alert('Failed to save source. Please try again.');
        }
    },

    /**
     * Show error
     */
    showError(message) {
        const tbody = document.getElementById('sourcesTableBody');
        tbody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; padding: 40px;">
                    <i class="fas fa-exclamation-triangle" style="font-size: 48px; color: #ef4444;"></i>
                    <p style="margin-top: 12px; color: #ef4444;">${NewsEngineService.escapeHtml(message)}</p>
                </td>
            </tr>
        `;
    }
};

// Initialize on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => SourcesManager.initialize());
} else {
    SourcesManager.initialize();
}
