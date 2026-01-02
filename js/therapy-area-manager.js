/**
 * Therapy Area Manager
 * Handles CRUD operations for therapy areas with cascade updates
 */

const TherapyAreaManager = {
    currentTherapyAreas: [],
    
    /**
     * Initialize the therapy area manager
     */
    async initialize() {
        await this.loadTherapyAreas();
        this.attachEventListeners();
    },
    
    /**
     * Load all therapy areas from database
     */
    async loadTherapyAreas() {
        try {
            const response = await fetch('tables/therapy_areas?limit=100');
            const data = await response.json();
            this.currentTherapyAreas = data.data || [];
            
            // Sort by display_order (nulls last), then by name
            this.currentTherapyAreas.sort((a, b) => {
                const orderA = a.display_order ?? 9999;
                const orderB = b.display_order ?? 9999;
                if (orderA !== orderB) return orderA - orderB;
                return (a.therapy_name || '').localeCompare(b.therapy_name || '');
            });
            
            return this.currentTherapyAreas;
        } catch (error) {
            console.error('Error loading therapy areas:', error);
            return [];
        }
    },
    
    /**
     * Get statistics for a therapy area (count of dependent records)
     */
    async getTherapyAreaStats(therapyAreaName) {
        // Standard tables with therapy_area field
        const tables = [
            'market_size_growth',
            'market_subsegments',
            'market_shares',
            'benchmarks',
            'benchmark_tables',
            'sales_force_benchmarks',
            'hcp_segmentation',
            'hcp_locations',
            // News module tables
            'news_items',
            'news_queries',
            // Market intel commentary
            'market_intel_commentary'
        ];
        
        // Special table with multiple therapy area fields
        const hcpDatabaseTable = 'hcp_database';
        
        const stats = {
            total: 0,
            breakdown: {}
        };
        
        for (const table of tables) {
            try {
                // Count records that match therapy_area
                let page = 1;
                let count = 0;
                
                while (true) {
                    const pageResponse = await fetch(`tables/${table}?page=${page}&limit=100`);
                    const pageData = await pageResponse.json();
                    
                    if (!pageData.data || pageData.data.length === 0) break;
                    
                    const matches = pageData.data.filter(record => 
                        record.therapy_area === therapyAreaName
                    );
                    count += matches.length;
                    
                    if (pageData.data.length < 100) break;
                    page++;
                }
                
                stats.breakdown[table] = count;
                stats.total += count;
            } catch (error) {
                console.error(`Error getting stats for ${table}:`, error);
                stats.breakdown[table] = 0;
            }
        }
        
        // Special handling for hcp_database (multiple therapy area fields)
        try {
            let page = 1;
            let count = 0;
            
            while (true) {
                const pageResponse = await fetch(`tables/${hcpDatabaseTable}?page=${page}&limit=100`);
                const pageData = await pageResponse.json();
                
                if (!pageData.data || pageData.data.length === 0) break;
                
                const matches = pageData.data.filter(record => 
                    record.therapy_area === therapyAreaName ||
                    record.therapy_area_key === therapyAreaName ||
                    (Array.isArray(record.therapy_areas) && record.therapy_areas.includes(therapyAreaName))
                );
                count += matches.length;
                
                if (pageData.data.length < 100) break;
                page++;
            }
            
            stats.breakdown[hcpDatabaseTable] = count;
            stats.total += count;
        } catch (error) {
            console.error(`Error getting stats for ${hcpDatabaseTable}:`, error);
            stats.breakdown[hcpDatabaseTable] = 0;
        }
        
        // Get report associations
        try {
            const reportAssocResponse = await fetch(`tables/report_therapy_areas?limit=1000`);
            const reportAssocData = await reportAssocResponse.json();
            
            // Find therapy area ID
            const therapyArea = this.currentTherapyAreas.find(ta => ta.therapy_name === therapyAreaName);
            if (therapyArea) {
                const reportCount = reportAssocData.data.filter(assoc => 
                    assoc.therapy_area_id === therapyArea.id
                ).length;
                stats.breakdown['reports'] = reportCount;
                stats.total += reportCount;
            }
        } catch (error) {
            console.error('Error getting report associations:', error);
            stats.breakdown['reports'] = 0;
        }
        
        return stats;
    },
    
    /**
     * Create a new therapy area
     * @param {string} name - Therapy area name
     * @param {number} displayOrder - Optional display order (defaults to end of list)
     */
    async createTherapyArea(name, displayOrder = null) {
        // Validation
        const validation = this.validateTherapyAreaName(name);
        if (!validation.valid) {
            throw new Error(validation.error);
        }
        
        // Check for duplicates
        const duplicate = this.currentTherapyAreas.find(
            ta => ta.therapy_name.toLowerCase() === name.trim().toLowerCase()
        );
        if (duplicate) {
            throw new Error('A therapy area with this name already exists');
        }
        
        // Calculate display order if not provided
        if (displayOrder === null) {
            const maxOrder = this.currentTherapyAreas.reduce((max, ta) => 
                Math.max(max, ta.display_order || 0), 0);
            displayOrder = maxOrder + 1;
        }
        
        // Create new therapy area
        try {
            const response = await fetch('tables/therapy_areas', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    therapy_name: name.trim(),
                    display_order: displayOrder
                })
            });
            
            if (!response.ok) {
                throw new Error('Failed to create therapy area');
            }
            
            const newTherapyArea = await response.json();
            
            // Reload therapy areas
            await this.loadTherapyAreas();
            
            return newTherapyArea;
        } catch (error) {
            console.error('Error creating therapy area:', error);
            throw error;
        }
    },
    
    /**
     * Update therapy area name with cascade to all dependent tables
     */
    async updateTherapyArea(id, oldName, newName) {
        // Validation
        const validation = this.validateTherapyAreaName(newName);
        if (!validation.valid) {
            throw new Error(validation.error);
        }
        
        // Check for duplicates (excluding current)
        const duplicate = this.currentTherapyAreas.find(
            ta => ta.id !== id && ta.therapy_name.toLowerCase() === newName.trim().toLowerCase()
        );
        if (duplicate) {
            throw new Error('A therapy area with this name already exists');
        }
        
        try {
            // Update therapy_areas table
            const response = await fetch(`tables/therapy_areas/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    therapy_name: newName.trim()
                })
            });
            
            if (!response.ok) {
                throw new Error('Failed to update therapy area');
            }
            
            // Cascade update to all dependent tables
            await this.cascadeUpdateTherapyAreaName(oldName, newName.trim());
            
            // Reload therapy areas
            await this.loadTherapyAreas();
            
            return await response.json();
        } catch (error) {
            console.error('Error updating therapy area:', error);
            throw error;
        }
    },
    
    /**
     * Delete therapy area with cleanup of dependent records
     */
    async deleteTherapyArea(id, therapyAreaName, options = { deleteData: false }) {
        try {
            // Get statistics first
            const stats = await this.getTherapyAreaStats(therapyAreaName);
            
            if (stats.total > 0 && !options.confirmed) {
                throw new Error(`This therapy area has ${stats.total} associated records. Please confirm deletion.`);
            }
            
            // Delete report associations
            const reportAssocResponse = await fetch(`tables/report_therapy_areas?limit=1000`);
            const reportAssocData = await reportAssocResponse.json();
            const associations = reportAssocData.data.filter(assoc => assoc.therapy_area_id === id);
            
            for (const assoc of associations) {
                await fetch(`tables/report_therapy_areas/${assoc.id}`, { method: 'DELETE' });
            }
            
            // If deleteData option is true, delete all dependent records
            if (options.deleteData) {
                await this.cascadeDeleteTherapyAreaData(therapyAreaName);
            }
            
            // Delete therapy area
            const response = await fetch(`tables/therapy_areas/${id}`, {
                method: 'DELETE'
            });
            
            if (!response.ok && response.status !== 204) {
                throw new Error('Failed to delete therapy area');
            }
            
            // Reload therapy areas
            await this.loadTherapyAreas();
            
            return { success: true, deletedRecords: stats.total };
        } catch (error) {
            console.error('Error deleting therapy area:', error);
            throw error;
        }
    },
    
    /**
     * Cascade update therapy area name across all tables
     */
    async cascadeUpdateTherapyAreaName(oldName, newName) {
        // Standard tables with therapy_area field
        const tables = [
            'market_size_growth',
            'market_subsegments',
            'market_shares',
            'benchmarks',
            'benchmark_tables',
            'sales_force_benchmarks',
            'hcp_segmentation',
            'hcp_locations',
            // News module tables
            'news_items',
            'news_queries',
            // Market intel commentary
            'market_intel_commentary'
        ];
        
        let totalUpdated = 0;
        
        // Update standard tables
        for (const table of tables) {
            try {
                let page = 1;
                
                while (true) {
                    const response = await fetch(`tables/${table}?page=${page}&limit=100`);
                    const data = await response.json();
                    
                    if (!data.data || data.data.length === 0) break;
                    
                    for (const record of data.data) {
                        if (record.therapy_area === oldName) {
                            await fetch(`tables/${table}/${record.id}`, {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                    therapy_area: newName
                                })
                            });
                            totalUpdated++;
                            
                            // Update progress if available
                            if (typeof this.updateProgress === 'function') {
                                this.updateProgress(totalUpdated, totalUpdated + 10);
                            }
                        }
                    }
                    
                    if (data.data.length < 100) break;
                    page++;
                }
            } catch (error) {
                console.error(`Error updating ${table}:`, error);
            }
        }
        
        // Special handling for hcp_database (multiple therapy area fields)
        try {
            let page = 1;
            
            while (true) {
                const response = await fetch(`tables/hcp_database?page=${page}&limit=100`);
                const data = await response.json();
                
                if (!data.data || data.data.length === 0) break;
                
                for (const record of data.data) {
                    const updates = {};
                    let needsUpdate = false;
                    
                    // Check and update therapy_area field
                    if (record.therapy_area === oldName) {
                        updates.therapy_area = newName;
                        needsUpdate = true;
                    }
                    
                    // Check and update therapy_area_key field
                    if (record.therapy_area_key === oldName) {
                        updates.therapy_area_key = newName;
                        needsUpdate = true;
                    }
                    
                    // Check and update therapy_areas array field
                    if (Array.isArray(record.therapy_areas) && record.therapy_areas.includes(oldName)) {
                        updates.therapy_areas = record.therapy_areas.map(ta => ta === oldName ? newName : ta);
                        needsUpdate = true;
                    }
                    
                    if (needsUpdate) {
                        await fetch(`tables/hcp_database/${record.id}`, {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(updates)
                        });
                        totalUpdated++;
                        
                        // Update progress if available
                        if (typeof this.updateProgress === 'function') {
                            this.updateProgress(totalUpdated, totalUpdated + 10);
                        }
                    }
                }
                
                if (data.data.length < 100) break;
                page++;
            }
        } catch (error) {
            console.error('Error updating hcp_database:', error);
        }
        
        return totalUpdated;
    },
    
    /**
     * Cascade delete therapy area data from all tables
     */
    async cascadeDeleteTherapyAreaData(therapyAreaName) {
        // Standard tables with therapy_area field
        const tables = [
            'market_size_growth',
            'market_subsegments',
            'market_shares',
            'benchmarks',
            'benchmark_tables',
            'sales_force_benchmarks',
            'hcp_segmentation',
            'hcp_locations',
            // News module tables
            'news_items',
            'news_queries',
            // Market intel commentary
            'market_intel_commentary'
        ];
        
        let totalDeleted = 0;
        
        // Delete from standard tables
        for (const table of tables) {
            try {
                let page = 1;
                
                while (true) {
                    const response = await fetch(`tables/${table}?page=${page}&limit=100`);
                    const data = await response.json();
                    
                    if (!data.data || data.data.length === 0) break;
                    
                    for (const record of data.data) {
                        if (record.therapy_area === therapyAreaName) {
                            await fetch(`tables/${table}/${record.id}`, { method: 'DELETE' });
                            totalDeleted++;
                        }
                    }
                    
                    if (data.data.length < 100) break;
                    page++;
                }
            } catch (error) {
                console.error(`Error deleting from ${table}:`, error);
            }
        }
        
        // Special handling for hcp_database (multiple therapy area fields)
        try {
            let page = 1;
            
            while (true) {
                const response = await fetch(`tables/hcp_database?page=${page}&limit=100`);
                const data = await response.json();
                
                if (!data.data || data.data.length === 0) break;
                
                for (const record of data.data) {
                    // Delete if primary therapy_area matches
                    if (record.therapy_area === therapyAreaName ||
                        record.therapy_area_key === therapyAreaName) {
                        await fetch(`tables/hcp_database/${record.id}`, { method: 'DELETE' });
                        totalDeleted++;
                    }
                    // If therapy_areas array contains the name, remove it from array (not delete record)
                    else if (Array.isArray(record.therapy_areas) && record.therapy_areas.includes(therapyAreaName)) {
                        const updatedAreas = record.therapy_areas.filter(ta => ta !== therapyAreaName);
                        await fetch(`tables/hcp_database/${record.id}`, {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ therapy_areas: updatedAreas })
                        });
                    }
                }
                
                if (data.data.length < 100) break;
                page++;
            }
        } catch (error) {
            console.error('Error deleting from hcp_database:', error);
        }
        
        return totalDeleted;
    },
    
    /**
     * Validate therapy area name
     */
    validateTherapyAreaName(name) {
        if (!name || name.trim().length === 0) {
            return { valid: false, error: 'Therapy area name cannot be empty' };
        }
        
        if (name.trim().length < 3) {
            return { valid: false, error: 'Therapy area name must be at least 3 characters' };
        }
        
        if (name.trim().length > 100) {
            return { valid: false, error: 'Therapy area name must be less than 100 characters' };
        }
        
        const reservedNames = ['all', 'none', 'unassigned', 'select', 'null', 'undefined'];
        if (reservedNames.includes(name.trim().toLowerCase())) {
            return { valid: false, error: 'This is a reserved name and cannot be used' };
        }
        
        // Allow alphanumeric, spaces, slashes, hyphens, ampersands
        const validPattern = /^[a-zA-Z0-9\s\/\-&]+$/;
        if (!validPattern.test(name.trim())) {
            return { valid: false, error: 'Therapy area name can only contain letters, numbers, spaces, slashes, hyphens, and ampersands' };
        }
        
        return { valid: true };
    },
    
    /**
     * Attach event listeners
     */
    attachEventListeners() {
        // Modal event listeners will be attached when modal is rendered
    },
    
    /**
     * Show progress for long operations
     */
    showProgress(title, message) {
        const modal = document.getElementById('progressModal');
        if (modal) {
            modal.classList.add('show');
            document.getElementById('progressTitle').textContent = title;
            document.getElementById('progressMessage').textContent = message;
        }
    },
    
    /**
     * Hide progress modal
     */
    hideProgress() {
        const modal = document.getElementById('progressModal');
        if (modal) {
            modal.classList.remove('show');
        }
    },
    
    /**
     * Update progress
     */
    updateProgress(current, total) {
        const percentage = total > 0 ? Math.round((current / total) * 100) : 0;
        const progressBar = document.getElementById('progressBar');
        const progressStats = document.getElementById('progressStats');
        
        if (progressBar) {
            progressBar.style.width = `${percentage}%`;
        }
        
        if (progressStats) {
            progressStats.textContent = `${current} / ${total} records processed (${percentage}%)`;
        }
    }
};
