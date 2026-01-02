/**
 * News Engine Service Module
 * Shared service for admin news management functionality
 * Provides API wrappers and helper functions for news CRUD operations
 */

const NewsEngineService = {
    /**
     * Get news items with optional filtering
     * @param {Object} options - Query options
     * @param {number} options.limit - Max items to fetch (default: 1000)
     * @param {string} options.sort - Sort field (default: '-published_at')
     * @param {string} options.search - Search term (optional)
     * @param {number} options.page - Page number (default: 1)
     * @returns {Promise<Object>} { data: [], total: 0 }
     */
    async getNewsItems({ limit = 1000, sort = '-published_at', search = '', page = 1 } = {}) {
        try {
            const params = new URLSearchParams({ limit, page });
            if (sort) params.append('sort', sort);
            if (search) params.append('search', search);
            
            const response = await fetch(`tables/news_items?${params.toString()}`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            
            const result = await response.json();
            return result || { data: [], total: 0 };
        } catch (error) {
            console.error('NewsEngineService.getNewsItems error:', error);
            return { data: [], total: 0 };
        }
    },

    /**
     * Get single news item by ID
     * @param {string} id - Item ID
     * @returns {Promise<Object|null>}
     */
    async getNewsItem(id) {
        try {
            const response = await fetch(`tables/news_items/${id}`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('NewsEngineService.getNewsItem error:', error);
            return null;
        }
    },

    /**
     * Create new news item
     * @param {Object} payload - Item data
     * @returns {Promise<Object|null>} Created item or null on error
     */
    async createNewsItem(payload) {
        try {
            const response = await fetch('tables/news_items', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('NewsEngineService.createNewsItem error:', error);
            return null;
        }
    },

    /**
     * Patch (partially update) news item
     * @param {string} id - Item ID
     * @param {Object} patch - Fields to update
     * @returns {Promise<Object|null>} Updated item or null on error
     */
    async patchNewsItem(id, patch) {
        try {
            const response = await fetch(`tables/news_items/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(patch)
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('NewsEngineService.patchNewsItem error:', error);
            return null;
        }
    },

    /**
     * Get news ingestion runs
     * @param {Object} options - Query options
     * @param {number} options.limit - Max runs to fetch (default: 100)
     * @param {string} options.sort - Sort field (default: '-started_at')
     * @returns {Promise<Object>} { data: [], total: 0 }
     */
    async getNewsRuns({ limit = 100, sort = '-started_at' } = {}) {
        try {
            const params = new URLSearchParams({ limit });
            if (sort) params.append('sort', sort);
            
            const response = await fetch(`tables/news_ingestion_runs?${params.toString()}`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            
            const result = await response.json();
            return result || { data: [], total: 0 };
        } catch (error) {
            console.error('NewsEngineService.getNewsRuns error:', error);
            return { data: [], total: 0 };
        }
    },

    /**
     * Get news sources
     * @param {Object} options - Query options
     * @param {number} options.limit - Max sources to fetch (default: 500)
     * @param {string} options.sort - Sort field (default: 'name')
     * @returns {Promise<Object>} { data: [], total: 0 }
     */
    async getNewsSources({ limit = 500, sort = 'name' } = {}) {
        try {
            const params = new URLSearchParams({ limit });
            if (sort) params.append('sort', sort);
            
            const response = await fetch(`tables/news_sources?${params.toString()}`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            
            const result = await response.json();
            return result || { data: [], total: 0 };
        } catch (error) {
            console.error('NewsEngineService.getNewsSources error:', error);
            return { data: [], total: 0 };
        }
    },

    /**
     * Get single news source by ID
     * @param {string} id - Source ID
     * @returns {Promise<Object|null>}
     */
    async getNewsSource(id) {
        try {
            const response = await fetch(`tables/news_sources/${id}`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('NewsEngineService.getNewsSource error:', error);
            return null;
        }
    },

    /**
     * Create new news source
     * @param {Object} payload - Source data
     * @returns {Promise<Object|null>}
     */
    async createNewsSource(payload) {
        try {
            const response = await fetch('tables/news_sources', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('NewsEngineService.createNewsSource error:', error);
            return null;
        }
    },

    /**
     * Update news source
     * @param {string} id - Source ID
     * @param {Object} patch - Fields to update
     * @returns {Promise<Object|null>}
     */
    async patchNewsSource(id, patch) {
        try {
            const response = await fetch(`tables/news_sources/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(patch)
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('NewsEngineService.patchNewsSource error:', error);
            return null;
        }
    },

    /**
     * Get news queries
     * @param {Object} options - Query options
     * @param {number} options.limit - Max queries to fetch (default: 500)
     * @param {string} options.sort - Sort field (default: 'therapy_area')
     * @returns {Promise<Object>} { data: [], total: 0 }
     */
    async getNewsQueries({ limit = 500, sort = 'therapy_area' } = {}) {
        try {
            const params = new URLSearchParams({ limit });
            if (sort) params.append('sort', sort);
            
            const response = await fetch(`tables/news_queries?${params.toString()}`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            
            const result = await response.json();
            return result || { data: [], total: 0 };
        } catch (error) {
            console.error('NewsEngineService.getNewsQueries error:', error);
            return { data: [], total: 0 };
        }
    },

    /**
     * Get single news query by ID
     * @param {string} id - Query ID
     * @returns {Promise<Object|null>}
     */
    async getNewsQuery(id) {
        try {
            const response = await fetch(`tables/news_queries/${id}`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('NewsEngineService.getNewsQuery error:', error);
            return null;
        }
    },

    /**
     * Create new news query
     * @param {Object} payload - Query data
     * @returns {Promise<Object|null>}
     */
    async createNewsQuery(payload) {
        try {
            const response = await fetch('tables/news_queries', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('NewsEngineService.createNewsQuery error:', error);
            return null;
        }
    },

    /**
     * Update news query
     * @param {string} id - Query ID
     * @param {Object} patch - Fields to update
     * @returns {Promise<Object|null>}
     */
    async patchNewsQuery(id, patch) {
        try {
            const response = await fetch(`tables/news_queries/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(patch)
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('NewsEngineService.patchNewsQuery error:', error);
            return null;
        }
    },

    /**
     * Create editor action audit log
     * @param {Object} payload - Action data
     * @param {string} payload.news_item_id - Item ID
     * @param {string} payload.action_type - Action type
     * @param {string} payload.performed_by - Admin email/username
     * @param {string} payload.performed_at - ISO timestamp
     * @param {Object} payload.before_snapshot - Before state
     * @param {Object} payload.after_snapshot - After state
     * @returns {Promise<Object|null>}
     */
    async createEditorAction(payload) {
        try {
            const response = await fetch('tables/news_editor_actions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('NewsEngineService.createEditorAction error:', error);
            // Log error but don't block the main operation
            console.warn('Audit logging failed - continuing operation');
            return null;
        }
    },

    /**
     * Helper: Get therapy areas for dropdowns
     * @returns {Promise<Array>} Array of { name: string } objects
     */
    async getTherapyAreas() {
        try {
            const response = await fetch('tables/therapy_areas?limit=100');
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const result = await response.json();
            
            // Sort by display_order (nulls last), then by name
            const sortedData = (result.data || []).sort((a, b) => {
                const orderA = a.display_order ?? 9999;
                const orderB = b.display_order ?? 9999;
                if (orderA !== orderB) return orderA - orderB;
                return (a.therapy_name || '').localeCompare(b.therapy_name || '');
            });
            
            // Map therapy_name to name for consistency
            const areas = sortedData.map(ta => ({
                id: ta.id,
                name: ta.therapy_name || ta.name || '',
                display_order: ta.display_order
            }));
            return areas;
        } catch (error) {
            console.error('NewsEngineService.getTherapyAreas error:', error);
            return [];
        }
    },

    /**
     * Helper: Normalize URL
     * @param {string} url - Raw URL
     * @returns {string} Normalized URL
     */
    normalizeUrl(url) {
        if (!url) return '';
        url = url.trim();
        if (!url.match(/^https?:\/\//i)) {
            url = 'https://' + url;
        }
        return url;
    },

    /**
     * Helper: Format relative time
     * @param {string|Date} timestamp - Timestamp
     * @returns {string} Relative time string
     */
    formatRelativeTime(timestamp) {
        if (!timestamp) return '--';
        try {
            const date = new Date(timestamp);
            const now = new Date();
            const diffMs = now - date;
            const diffSec = Math.floor(diffMs / 1000);
            const diffMin = Math.floor(diffSec / 60);
            const diffHour = Math.floor(diffMin / 60);
            const diffDay = Math.floor(diffHour / 24);

            if (diffSec < 60) return 'Just now';
            if (diffMin < 60) return `${diffMin}m ago`;
            if (diffHour < 24) return `${diffHour}h ago`;
            if (diffDay < 7) return `${diffDay}d ago`;
            
            // Fall back to date string
            return date.toLocaleDateString();
        } catch (error) {
            return '--';
        }
    },

    /**
     * Helper: Escape HTML to prevent XSS
     * @param {string} text - Text to escape
     * @returns {string} Escaped text
     */
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    /**
     * Helper: Extract domain from URL
     * @param {string} url - Full URL
     * @returns {string} Domain name
     */
    extractDomain(url) {
        if (!url) return '';
        try {
            const urlObj = new URL(url);
            return urlObj.hostname.replace(/^www\./, '');
        } catch (error) {
            return url;
        }
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NewsEngineService;
}
