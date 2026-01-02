/**
 * Tag Management Service
 * Handles all tag-related operations and report associations
 */

const TagService = {
    /**
     * Get all tags, optionally filtered by category
     */
    async getAllTags(category = null, activeOnly = true) {
        try {
            let url = 'tables/tags?limit=1000&sort=display_order';
            if (category) {
                url += `&search=${category}`;
            }
            
            const response = await fetch(url);
            const result = await response.json();
            let tags = result.data || [];
            
            // Filter by category if specified
            if (category) {
                tags = tags.filter(tag => tag.category === category);
            }
            
            // Filter active only if specified
            if (activeOnly) {
                tags = tags.filter(tag => tag.is_active !== false);
            }
            
            // Sort by display_order
            tags.sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
            
            return tags;
        } catch (error) {
            console.error('Error fetching tags:', error);
            return [];
        }
    },
    
    /**
     * Get tags grouped by category
     */
    async getTagsByCategory(activeOnly = true) {
        const tags = await this.getAllTags(null, activeOnly);
        
        const grouped = {};
        tags.forEach(tag => {
            if (!grouped[tag.category]) {
                grouped[tag.category] = [];
            }
            grouped[tag.category].push(tag);
        });
        
        return grouped;
    },
    
    /**
     * Get single tag by ID
     */
    async getTag(tagId) {
        try {
            const response = await fetch(`tables/tags/${tagId}`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching tag:', error);
            return null;
        }
    },
    
    /**
     * Create new tag
     */
    async createTag(tagData) {
        try {
            const response = await fetch('tables/tags', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...tagData,
                    is_active: true,
                    usage_count: 0,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                })
            });
            
            return await response.json();
        } catch (error) {
            console.error('Error creating tag:', error);
            throw error;
        }
    },
    
    /**
     * Update tag
     */
    async updateTag(tagId, updates) {
        try {
            const response = await fetch(`tables/tags/${tagId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...updates,
                    updated_at: new Date().toISOString()
                })
            });
            
            return await response.json();
        } catch (error) {
            console.error('Error updating tag:', error);
            throw error;
        }
    },
    
    /**
     * Soft delete tag (set is_active = false)
     */
    async deleteTag(tagId) {
        try {
            // Get tag usage count first
            const tag = await this.getTag(tagId);
            if (tag && tag.usage_count > 0) {
                console.warn(`Tag ${tagId} is used in ${tag.usage_count} reports`);
            }
            
            // Soft delete
            const response = await fetch(`tables/tags/${tagId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    is_active: false,
                    updated_at: new Date().toISOString()
                })
            });
            
            return await response.json();
        } catch (error) {
            console.error('Error deleting tag:', error);
            throw error;
        }
    },
    
    /**
     * Get tags for a specific report
     */
    async getReportTags(reportId) {
        try {
            // Get report_tags associations
            const response = await fetch(`tables/report_tags?search=${reportId}&limit=100`);
            const result = await response.json();
            const associations = (result.data || []).filter(a => a.report_id === reportId);
            
            // Get full tag details for each
            const tagIds = associations.map(a => a.tag_id);
            const tags = [];
            
            for (const tagId of tagIds) {
                const tag = await this.getTag(tagId);
                if (tag && tag.is_active !== false) {
                    tags.push(tag);
                }
            }
            
            return tags;
        } catch (error) {
            console.error('Error fetching report tags:', error);
            return [];
        }
    },
    
    /**
     * Get therapy areas for a specific report
     */
    async getReportTherapyAreas(reportId) {
        try {
            const response = await fetch(`tables/report_therapy_areas?search=${reportId}&limit=100`);
            const result = await response.json();
            const associations = (result.data || []).filter(a => a.report_id === reportId);
            
            return associations.map(a => a.therapy_area_id);
        } catch (error) {
            console.error('Error fetching report therapy areas:', error);
            return [];
        }
    },
    
    /**
     * Associate tags with a report
     */
    async setReportTags(reportId, tagIds) {
        try {
            // Delete existing associations
            const existing = await fetch(`tables/report_tags?search=${reportId}&limit=100`);
            const existingData = await existing.json();
            const existingAssociations = (existingData.data || []).filter(a => a.report_id === reportId);
            
            for (const assoc of existingAssociations) {
                await fetch(`tables/report_tags/${assoc.id}`, { method: 'DELETE' });
            }
            
            // Create new associations
            const associations = [];
            for (const tagId of tagIds) {
                const response = await fetch('tables/report_tags', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        report_id: reportId,
                        tag_id: tagId,
                        created_at: new Date().toISOString()
                    })
                });
                associations.push(await response.json());
            }
            
            // Update usage counts
            await this.updateTagUsageCounts();
            
            return associations;
        } catch (error) {
            console.error('Error setting report tags:', error);
            throw error;
        }
    },
    
    /**
     * Associate therapy areas with a report
     */
    async setReportTherapyAreas(reportId, therapyAreaIds) {
        try {
            // Delete existing associations
            const existing = await fetch(`tables/report_therapy_areas?search=${reportId}&limit=100`);
            const existingData = await existing.json();
            const existingAssociations = (existingData.data || []).filter(a => a.report_id === reportId);
            
            for (const assoc of existingAssociations) {
                await fetch(`tables/report_therapy_areas/${assoc.id}`, { method: 'DELETE' });
            }
            
            // Create new associations
            const associations = [];
            for (const therapyAreaId of therapyAreaIds) {
                const response = await fetch('tables/report_therapy_areas', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        report_id: reportId,
                        therapy_area_id: therapyAreaId,
                        created_at: new Date().toISOString()
                    })
                });
                associations.push(await response.json());
            }
            
            return associations;
        } catch (error) {
            console.error('Error setting report therapy areas:', error);
            throw error;
        }
    },
    
    /**
     * Update usage counts for all tags
     */
    async updateTagUsageCounts() {
        try {
            const allTags = await this.getAllTags(null, false);
            const response = await fetch('tables/report_tags?limit=1000');
            const result = await response.json();
            const allAssociations = result.data || [];
            
            for (const tag of allTags) {
                const count = allAssociations.filter(a => a.tag_id === tag.id).length;
                if (count !== tag.usage_count) {
                    await this.updateTag(tag.id, { usage_count: count });
                }
            }
        } catch (error) {
            console.error('Error updating tag usage counts:', error);
        }
    },
    
    /**
     * Get reports filtered by therapy area and optionally by tags
     */
    async getFilteredReports(therapyArea = null, tagFilters = {}) {
        try {
            // Get all reports
            const reportsResponse = await fetch('tables/reports?limit=100&sort=-date_published');
            const reportsResult = await reportsResponse.json();
            let reports = reportsResult.data || [];
            
            // Filter by therapy area if specified
            if (therapyArea && therapyArea !== 'all') {
                const taResponse = await fetch('tables/report_therapy_areas?limit=1000');
                const taResult = await taResponse.json();
                const therapyAssociations = (taResult.data || []).filter(a => 
                    a.therapy_area_id === therapyArea
                );
                
                const reportIds = therapyAssociations.map(a => a.report_id);
                
                // Also include reports with applies_to_all flag
                reports = reports.filter(r => 
                    reportIds.includes(r.id) || r.applies_to_all === true
                );
            }
            
            // Filter by tags if specified
            if (Object.keys(tagFilters).length > 0) {
                const tagResponse = await fetch('tables/report_tags?limit=1000');
                const tagResult = await tagResponse.json();
                const tagAssociations = tagResult.data || [];
                
                for (const [category, value] of Object.entries(tagFilters)) {
                    if (!value || value === 'all') continue;
                    
                    // Get tag ID for this value
                    const tags = await this.getAllTags(category);
                    const tag = tags.find(t => t.value === value);
                    if (!tag) continue;
                    
                    // Filter reports that have this tag
                    const reportIdsWithTag = tagAssociations
                        .filter(a => a.tag_id === tag.id)
                        .map(a => a.report_id);
                    
                    reports = reports.filter(r => reportIdsWithTag.includes(r.id));
                }
            }
            
            // Fetch tags and therapy areas for each report
            for (const report of reports) {
                report.tags = await this.getReportTags(report.id);
                report.therapy_areas = await this.getReportTherapyAreas(report.id);
            }
            
            return reports;
        } catch (error) {
            console.error('Error getting filtered reports:', error);
            return [];
        }
    },
    
    /**
     * Generate slug from label
     */
    generateSlug(label) {
        return label
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    },
    
    /**
     * Get category display name
     */
    getCategoryDisplayName(category) {
        const names = {
            'report_type': 'Report Type',
            'category': 'Category',
            'audience': 'Audience',
            'priority': 'Priority',
            'content_type': 'Content Type'
        };
        return names[category] || category;
    }
};

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.TagService = TagService;
}
