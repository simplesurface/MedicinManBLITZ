// API service for fetching data from the RESTful Table API
const API = {
    // Base function to fetch data from tables
    async fetchTable(tableName, params = {}) {
        try {
            const queryParams = new URLSearchParams(params);
            const url = `tables/${tableName}${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error(`Error fetching ${tableName}:`, error);
            return { data: [], total: 0 };
        }
    },

    // Fetch all therapy areas (sorted by display_order)
    async getTherapyAreas() {
        const result = await this.fetchTable('therapy_areas', { limit: 100 });
        // Sort by display_order (nulls last), then by name
        if (result.data) {
            result.data.sort((a, b) => {
                const orderA = a.display_order ?? 9999;
                const orderB = b.display_order ?? 9999;
                if (orderA !== orderB) return orderA - orderB;
                return (a.therapy_name || '').localeCompare(b.therapy_name || '');
            });
        }
        return result;
    },

    // Fetch market subsegments data
    async getMarketSubsegments(therapyArea) {
        const result = await this.fetchTable('market_subsegments', {
            limit: 1000
        });
        // Filter client-side for exact match
        result.data = (result.data || []).filter(item => 
            item.therapy_area === therapyArea
        );
        console.log(`getMarketSubsegments for "${therapyArea}":`, result.data.length, 'records');
        return result;
    },

    // Fetch market shares data
    async getMarketShares(therapyArea) {
        const result = await this.fetchTable('market_shares', {
            limit: 1000
        });
        // Filter client-side for exact match
        result.data = (result.data || []).filter(item => 
            item.therapy_area === therapyArea
        );
        console.log(`getMarketShares for "${therapyArea}":`, result.data.length, 'records');
        return result;
    },

    // Fetch benchmarks data
    async getBenchmarks(therapyArea) {
        return await this.fetchTable('benchmarks', {
            limit: 100,
            search: therapyArea
        });
    },

    // Fetch HCP locations
    async getHCPLocations(therapyArea, searchTerm = '') {
        const result = await this.fetchTable('hcp_locations', {
            limit: 100,
            search: searchTerm || therapyArea
        });
        return result;
    },

    // Search HCP by location
    async searchHCPByLocation(location) {
        return await this.fetchTable('hcp_locations', {
            limit: 100,
            search: location
        });
    },
    
    /**
     * Search HCP Database (new comprehensive implementation)
     * Searches across Hospital_Clinic_Name, City, State, Therapy_Area_Key
     * Supports therapy area filtering and sorting
     */
    async searchHCPDatabase(query = '', therapyAreaKey = null, page = 1, limit = 1000) {
        try {
            const params = { page, limit };
            
            // Fetch all records from hcp_database table
            const result = await this.fetchTable('hcp_database', params);
            let data = result.data || [];
            
            console.log(`searchHCPDatabase: Fetched ${data.length} records from hcp_database table`);
            
            // Client-side filtering for Therapy_Area_Key
            if (therapyAreaKey && therapyAreaKey !== '') {
                data = data.filter(item => item.therapy_area_key === therapyAreaKey);
                console.log(`Filtered by therapy area "${therapyAreaKey}": ${data.length} records`);
            }
            
            // Client-side text search across multiple fields
            if (query && query.trim() !== '') {
                const lowerQuery = query.toLowerCase().trim();
                data = data.filter(item => {
                    return (
                        (item.hospital_clinic_name && item.hospital_clinic_name.toLowerCase().includes(lowerQuery)) ||
                        (item.city && item.city.toLowerCase().includes(lowerQuery)) ||
                        (item.state && item.state.toLowerCase().includes(lowerQuery)) ||
                        (item.therapy_area_key && item.therapy_area_key.toLowerCase().includes(lowerQuery))
                    );
                });
                console.log(`Filtered by query "${query}": ${data.length} records`);
            }
            
            // Sort by name (A→Z), then city
            data.sort((a, b) => {
                const nameCompare = (a.hospital_clinic_name || '').localeCompare(b.hospital_clinic_name || '');
                if (nameCompare !== 0) return nameCompare;
                return (a.city || '').localeCompare(b.city || '');
            });
            
            console.log(`Final result: ${data.length} records`);
            
            return {
                data,
                total: data.length,
                page,
                limit
            };
            
        } catch (error) {
            console.error('Error searching HCP database:', error);
            return { data: [], total: 0, page, limit };
        }
    },
    
    /**
     * Get unique therapy area keys from HCP Database
     */
    async getTherapyAreaKeys() {
        try {
            const result = await this.fetchTable('hcp_database', { limit: 10000 });
            const data = result.data || [];
            
            // Extract unique therapy area keys
            const keys = [...new Set(data.map(item => item.therapy_area_key).filter(Boolean))];
            keys.sort();
            
            console.log(`Found ${keys.length} unique therapy area keys:`, keys);
            
            return keys;
        } catch (error) {
            console.error('Error fetching therapy area keys:', error);
            return [];
        }
    },

    // Fetch all reports
    async getReports(therapyArea = null) {
        const params = { limit: 100, sort: 'display_order' };
        if (therapyArea) {
            params.search = therapyArea;
        }
        return await this.fetchTable('reports', params);
    },
    
    // Fetch reports filtered by therapy area
    async getReportsForTherapyArea(therapyAreaId) {
        try {
            // Get all reports
            const allReports = await this.getReports();
            const reports = allReports.data || [];
            
            // Get all report-therapy area associations
            const associationsResult = await this.fetchTable('report_therapy_areas', { limit: 1000 });
            const associations = associationsResult.data || [];
            
            console.log('Filtering reports for therapy area:', therapyAreaId);
            console.log('Total reports:', reports.length);
            console.log('Total associations:', associations.length);
            
            // Filter reports that either:
            // 1. Apply to all therapy areas (applies_to_all = true)
            // 2. Are specifically associated with this therapy area
            const filteredReports = reports.filter(report => {
                // If applies to all, include it
                if (report.applies_to_all === true) {
                    console.log(`Report "${report.title}" applies to all - INCLUDED`);
                    return true;
                }
                
                // Check if this report is associated with the therapy area
                const reportAssociations = associations.filter(assoc => assoc.report_id === report.id);
                const hasAssociation = reportAssociations.some(assoc => 
                    assoc.therapy_area_id === therapyAreaId
                );
                
                if (hasAssociation) {
                    console.log(`Report "${report.title}" associated with therapy area - INCLUDED`);
                } else {
                    console.log(`Report "${report.title}" NOT associated - associations:`, reportAssociations);
                }
                
                return hasAssociation;
            });
            
            console.log('Filtered reports:', filteredReports.length);
            
            return { data: filteredReports, total: filteredReports.length };
        } catch (error) {
            console.error('Error filtering reports by therapy area:', error);
            return { data: [], total: 0 };
        }
    },

    // Fetch benchmark tables data
    async getBenchmarkTables(therapyArea) {
        return await this.fetchTable('benchmark_tables', {
            limit: 100,
            search: therapyArea
        });
    },

    // Fetch news items with optional parameters
    async getNewsItems({ limit = 1000, search = '', sort = '-published_at' } = {}) {
        try {
            const params = { limit };
            if (sort) params.sort = sort;
            if (search) params.search = search;
            
            const result = await this.fetchTable('news_items', params);
            console.log(`getNewsItems: Fetched ${result.data ? result.data.length : 0} records`);
            return result;
        } catch (error) {
            console.warn('Error fetching news items:', error);
            return { data: [], total: 0 };
        }
    },

    // =====================================================
    // REGIONAL INSIGHTS API METHODS
    // =====================================================

    /**
     * Fetch Regional Insights data for a therapy area
     * @param {string} therapyArea - The therapy area name
     * @returns {Promise<{data: Array, total: number}>}
     */
    async getRegionalInsights(therapyArea) {
        try {
            const result = await this.fetchTable('regional_insights', { limit: 100 });
            const filtered = (result.data || []).filter(item => 
                item.therapy_area && item.therapy_area.toLowerCase() === therapyArea.toLowerCase()
            );
            // Sort by display_order (market share rank)
            filtered.sort((a, b) => (a.display_order || 999) - (b.display_order || 999));
            console.log(`getRegionalInsights for "${therapyArea}":`, filtered.length, 'records');
            return { data: filtered, total: filtered.length };
        } catch (error) {
            console.error('Error fetching Regional Insights:', error);
            return { data: [], total: 0 };
        }
    },

    /**
     * Get list of therapy areas that have Regional Insights data
     * @returns {Promise<Array<string>>}
     */
    async getTherapyAreasWithRegionalInsights() {
        try {
            const result = await this.fetchTable('regional_insights', { limit: 500 });
            const therapyAreas = [...new Set((result.data || []).map(item => item.therapy_area))];
            therapyAreas.sort();
            console.log('Therapy areas with Regional Insights data:', therapyAreas);
            return therapyAreas;
        } catch (error) {
            console.error('Error fetching therapy areas with Regional Insights:', error);
            return [];
        }
    },

    // =====================================================
    // RX BEHAVIOR API METHODS
    // =====================================================

    /**
     * Fetch HCP Behavior market stats (hero cards) for a therapy area
     * @param {string} therapyArea - The therapy area name
     * @returns {Promise<{data: Array, total: number}>}
     */
    async getRxBehaviorMarketStats(therapyArea) {
        try {
            const normalizedTherapyArea = (therapyArea || '').trim().toLowerCase();
            const result = await this.fetchTable('rx_behavior_market_stats', { limit: 100 });
            const filtered = (result.data || []).filter(item => 
                item.therapy_area && item.therapy_area.trim().toLowerCase() === normalizedTherapyArea
            );
            // Sort by display_order
            filtered.sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
            console.log(`getRxBehaviorMarketStats for "${therapyArea}":`, filtered.length, 'records');
            return { data: filtered, total: filtered.length };
        } catch (error) {
            console.error('Error fetching HCP Behavior market stats:', error);
            return { data: [], total: 0 };
        }
    },

    /**
     * Fetch HCP Behavior segments for a therapy area
     * @param {string} therapyArea - The therapy area name
     * @returns {Promise<{data: Array, total: number}>}
     */
    async getRxBehaviorSegments(therapyArea) {
        try {
            const normalizedTherapyArea = (therapyArea || '').trim().toLowerCase();
            const result = await this.fetchTable('rx_behavior_segments', { limit: 100 });
            const filtered = (result.data || []).filter(item => 
                item.therapy_area && item.therapy_area.trim().toLowerCase() === normalizedTherapyArea
            );
            // Sort by display_order
            filtered.sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
            console.log(`getRxBehaviorSegments for "${therapyArea}":`, filtered.length, 'records');
            return { data: filtered, total: filtered.length };
        } catch (error) {
            console.error('Error fetching HCP Behavior segments:', error);
            return { data: [], total: 0 };
        }
    },

    /**
     * Fetch HCP Behavior decision drivers (radar chart data) for a therapy area
     * @param {string} therapyArea - The therapy area name
     * @returns {Promise<{data: Array, total: number}>}
     */
    async getRxBehaviorDecisionDrivers(therapyArea) {
        try {
            const normalizedTherapyArea = (therapyArea || '').trim().toLowerCase();
            const result = await this.fetchTable('rx_behavior_decision_drivers', { limit: 100 });
            const filtered = (result.data || []).filter(item => 
                item.therapy_area && item.therapy_area.trim().toLowerCase() === normalizedTherapyArea
            );
            // Sort by display_order
            filtered.sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
            console.log(`getRxBehaviorDecisionDrivers for "${therapyArea}":`, filtered.length, 'records');
            return { data: filtered, total: filtered.length };
        } catch (error) {
            console.error('Error fetching HCP Behavior decision drivers:', error);
            return { data: [], total: 0 };
        }
    },

    /**
     * Fetch HCP Behavior regional data (heatmap) for a therapy area
     * @param {string} therapyArea - The therapy area name
     * @returns {Promise<{data: Array, total: number}>}
     */
    async getRxBehaviorRegionalData(therapyArea) {
        try {
            const normalizedTherapyArea = (therapyArea || '').trim().toLowerCase();
            const result = await this.fetchTable('rx_behavior_regional_data', { limit: 200 });
            const filtered = (result.data || []).filter(item => 
                item.therapy_area && item.therapy_area.trim().toLowerCase() === normalizedTherapyArea
            );
            // Sort by display_order
            filtered.sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
            console.log(`getRxBehaviorRegionalData for "${therapyArea}":`, filtered.length, 'records');
            return { data: filtered, total: filtered.length };
        } catch (error) {
            console.error('Error fetching HCP Behavior regional data:', error);
            return { data: [], total: 0 };
        }
    },

    /**
     * Fetch all HCP Behavior data for a therapy area (combined)
     * Returns null if no data found for the therapy area
     * @param {string} therapyArea - The therapy area name
     * @returns {Promise<Object|null>}
     */
    async getRxBehaviorData(therapyArea) {
        try {
            const normalizedTherapyArea = (therapyArea || '').trim();
            console.log(`Fetching all HCP Behavior data for "${normalizedTherapyArea}"...`);
            
            // Fetch all data in parallel
            const [marketStats, segments, decisionDrivers, regionalData] = await Promise.all([
                this.getRxBehaviorMarketStats(normalizedTherapyArea),
                this.getRxBehaviorSegments(normalizedTherapyArea),
                this.getRxBehaviorDecisionDrivers(normalizedTherapyArea),
                this.getRxBehaviorRegionalData(normalizedTherapyArea)
            ]);

            // Check if we have any data for this therapy area
            const hasData = marketStats.total > 0 || 
                           segments.total > 0 || 
                           decisionDrivers.total > 0 || 
                           regionalData.total > 0;

            if (!hasData) {
                console.log(`No HCP Behavior data found for "${normalizedTherapyArea}"`);
                return null;
            }

            console.log(`HCP Behavior data loaded for "${normalizedTherapyArea}":`, {
                marketStats: marketStats.total,
                segments: segments.total,
                decisionDrivers: decisionDrivers.total,
                regionalData: regionalData.total
            });

            return {
                marketStats: marketStats.data,
                segments: segments.data,
                decisionDrivers: decisionDrivers.data,
                regionalData: regionalData.data,
                therapyArea: normalizedTherapyArea
            };
        } catch (error) {
            console.error('Error fetching HCP Behavior data:', error);
            return null;
        }
    },

    /**
     * Get list of therapy areas that have HCP Behavior data
     * @returns {Promise<Array<string>>}
     */
    async getTherapyAreasWithRxBehaviorData() {
        try {
            // Check segments table as primary indicator
            const result = await this.fetchTable('rx_behavior_segments', { limit: 100 });
            const therapyAreas = [...new Set((result.data || []).map(item => item.therapy_area))];
            therapyAreas.sort();
            console.log('Therapy areas with HCP Behavior data:', therapyAreas);
            return therapyAreas;
        } catch (error) {
            console.error('Error fetching therapy areas with HCP Behavior data:', error);
            return [];
        }
    }
};

// Global state management
const AppState = {
    currentTherapy: null, // Will be set dynamically from first available therapy area
    currentTab: 'reports',
    therapyAreas: [],
    subsegmentsData: [],
    marketSharesData: [], // Market shares data
    benchmarksData: [],
    benchmarkTablesData: [],
    hcpLocations: [],
    reportsData: [],
    currentPeriod: null,
    currentReport: null,
    currentBenchmarkSubtab: 'market-overview',
    currentMarketSizePeriodType: 'Quarter', // 'Quarter' or 'Year'
    currentMarketSharePeriodType: 'Quarter', // 'Quarter' or 'Year'
    newsItems: [], // News feed items
    newsLastLoadedAt: null, // Timestamp of last news load
    
    // HCP Behavior data (formerly Rx Behavior)
    rxBehaviorData: null, // Cached HCP Behavior data for current therapy area
    rxBehaviorLastLoadedFor: null, // Which therapy area was last loaded

    // Initialize state with data
    async initialize() {
        // Load therapy areas first (needed for filtering)
        const therapyResult = await API.getTherapyAreas();
        this.therapyAreas = therapyResult.data || [];

        // DON'T load all reports here - let loadTherapyData handle filtering
        // This prevents showing all reports before filtering is applied
        this.reportsData = [];

        // Set default therapy area to the first available one
        if (this.therapyAreas.length > 0 && !this.currentTherapy) {
            this.currentTherapy = this.therapyAreas[0].therapy_name;
            console.log('Default therapy area set to:', this.currentTherapy);
        }

        // Load initial data for the default therapy area (includes filtered reports)
        if (this.currentTherapy) {
            await this.loadTherapyData(this.currentTherapy);
        } else {
            console.warn('No therapy areas available');
        }
    },

    // Load all data for a specific therapy
    async loadTherapyData(therapyArea) {
        this.currentTherapy = therapyArea;
        
        // Find the therapy area ID
        const therapyAreaObj = this.therapyAreas.find(ta => ta.therapy_name === therapyArea);
        const therapyAreaId = therapyAreaObj ? therapyAreaObj.id : null;
        
        console.log('Loading therapy data for:', therapyArea);
        console.log('Therapy area ID:', therapyAreaId);
        console.log('Available therapy areas:', this.therapyAreas.map(ta => `${ta.therapy_name} (${ta.id})`));
        
        // Load market subsegments data
        console.log('Loading market subsegments for:', therapyArea);
        const subsegmentsResult = await API.getMarketSubsegments(therapyArea);
        console.log('API response:', subsegmentsResult);
        
        // DIAGNOSTIC: Check what therapy_area values are in the data
        if (subsegmentsResult.data && subsegmentsResult.data.length > 0) {
            console.log('📊 Sample subsegment record FROM API:', subsegmentsResult.data[0]);
            console.log('📊 therapy_area in API data:', subsegmentsResult.data[0].therapy_area);
            console.log('📊 therapy_area we are filtering for:', therapyArea);
            console.log('📊 Do they match exactly?', subsegmentsResult.data[0].therapy_area === therapyArea);
        }
        
        // Data is already filtered by API.getMarketSubsegments, no need to filter again
        this.subsegmentsData = subsegmentsResult.data || [];
        console.log('Subsegments loaded AFTER FILTER:', this.subsegmentsData.length);
        
        if (this.subsegmentsData.length > 0) {
            console.log('Sample record:', this.subsegmentsData[0]);
        } else {
            console.error('❌ NO SUBSEGMENTS DATA after filtering!');
            console.error('API returned total records:', subsegmentsResult.data ? subsegmentsResult.data.length : 0);
        }

        // Load market shares data
        console.log('Loading market shares for:', therapyArea);
        const marketSharesResult = await API.getMarketShares(therapyArea);
        console.log('Market shares API response:', marketSharesResult);
        console.log('Market shares API response.data length:', marketSharesResult.data ? marketSharesResult.data.length : 'NULL/UNDEFINED');
        
        // DIAGNOSTIC: Check what therapy_area values are in the data
        if (marketSharesResult.data && marketSharesResult.data.length > 0) {
            console.log('📊 Sample market share record FROM API:', marketSharesResult.data[0]);
            console.log('📊 therapy_area in API data:', marketSharesResult.data[0].therapy_area);
            console.log('📊 therapy_area we are filtering for:', therapyArea);
            console.log('📊 Do they match exactly?', marketSharesResult.data[0].therapy_area === therapyArea);
            
            // Show all unique therapy areas in the response
            const uniqueTherapyAreas = [...new Set(marketSharesResult.data.map(item => item.therapy_area))];
            console.log('📊 All unique therapy_area values in API response:', uniqueTherapyAreas);
        }
        
        // Data is already filtered by API.getMarketShares, no need to filter again
        this.marketSharesData = marketSharesResult.data || [];
        console.log('Market shares loaded AFTER FILTER:', this.marketSharesData.length);
        
        if (this.marketSharesData.length === 0) {
            console.error('❌ NO MARKET SHARES DATA LOADED!');
            console.error('API returned total records:', marketSharesResult.data ? marketSharesResult.data.length : 0);
            console.error('After filtering by therapy_area === "' + therapyArea + '": 0 records');
            console.error('This means the therapy_area field in database does not match "' + therapyArea + '"');
        } else {
            console.log('✅ Market shares data sample:', this.marketSharesData[0]);
        }

        // Set current period to the latest available
        if (this.subsegmentsData.length > 0) {
            const periods = [...new Set(this.subsegmentsData.map(item => item.period))];
            this.currentPeriod = periods[periods.length - 1];
        }

        // Load benchmarks (old format - keeping for backward compatibility)
        const benchmarksResult = await API.getBenchmarks(therapyArea);
        this.benchmarksData = (benchmarksResult.data || []).filter(item => 
            item.therapy_area && item.therapy_area.toLowerCase() === therapyArea.toLowerCase()
        );

        // Load benchmark tables data (new format with sub-tabs)
        const benchmarkTablesResult = await API.getBenchmarkTables(therapyArea);
        this.benchmarkTablesData = (benchmarkTablesResult.data || []).filter(item => 
            item.therapy_area && item.therapy_area.toLowerCase() === therapyArea.toLowerCase()
        );

        // Don't load HCP locations during initial load (lazy load when HCP tab is clicked)
        this.hcpLocations = [];
        
        // Load reports filtered by therapy area
        if (therapyAreaId) {
            const reportsResult = await API.getReportsForTherapyArea(therapyAreaId);
            this.reportsData = reportsResult.data || [];
        } else {
            // If no therapy area ID found, load all reports
            const reportsResult = await API.getReports();
            this.reportsData = reportsResult.data || [];
        }
    },

    // Get unique periods from subsegments data
    getPeriods() {
        const periods = [...new Set(this.subsegmentsData.map(item => item.period))];
        // Sort periods chronologically
        return periods.sort((a, b) => {
            const [q1, y1] = a.split('-');
            const [q2, y2] = b.split('-');
            if (y1 !== y2) return parseInt(y1) - parseInt(y2);
            return parseInt(q1.substring(1)) - parseInt(q2.substring(1));
        });
    },

    // Get data for a specific period
    getDataForPeriod(period) {
        return this.subsegmentsData.filter(item => item.period === period);
    },
    
    // Compare two period strings (e.g., "Q1-2020" vs "Q3-2022")
    comparePeriods(period1, period2) {
        // Handle year-only periods
        if (!period1.includes('-')) {
            const year1 = parseInt(period1);
            const year2 = period2.includes('-') ? parseInt(period2.split('-')[1]) : parseInt(period2);
            return year1 - year2;
        }
        if (!period2.includes('-')) {
            const year1 = parseInt(period1.split('-')[1]);
            const year2 = parseInt(period2);
            return year1 - year2;
        }
        
        // Both are quarterly periods
        const [q1, y1] = period1.split('-');
        const [q2, y2] = period2.split('-');
        
        const year1 = parseInt(y1);
        const year2 = parseInt(y2);
        
        if (year1 !== year2) return year1 - year2;
        
        const quarter1 = parseInt(q1.replace('Q', ''));
        const quarter2 = parseInt(q2.replace('Q', ''));
        
        return quarter1 - quarter2;
    },
    
    // Calculate 5-year range from latest quarter
    getFiveYearRange(therapyArea) {
        const quarterlyData = this.subsegmentsData.filter(
            d => d.therapy_area === therapyArea && d.period_type === 'Quarter'
        );
        
        if (quarterlyData.length === 0) return null;
        
        // Find latest period
        const periods = [...new Set(quarterlyData.map(d => d.period))];
        periods.sort((a, b) => this.comparePeriods(a, b));
        const latestPeriod = periods[periods.length - 1]; // e.g., "Q2-2025"
        
        // Parse latest period
        const [latestQ, latestYear] = latestPeriod.split('-');
        const latestYearNum = parseInt(latestYear);
        const quarterNum = parseInt(latestQ.replace('Q', ''));
        
        // Calculate start (5 years before, same quarter)
        const startYear = latestYearNum - 5;
        const startPeriod = `${latestQ}-${startYear}`;
        
        // For yearly view
        const startYearOnly = startYear;
        const endYearOnly = latestYearNum;
        
        return {
            startPeriod,
            endPeriod: latestPeriod,
            startYear: startYearOnly,
            endYear: endYearOnly,
            latestQuarter: latestQ,
            latestYearNum
        };
    },
    
    // Get filtered market data (last 5 years only)
    getFilteredMarketData(therapyArea, periodType = 'Quarter') {
        console.log('getFilteredMarketData called:', {
            therapyArea,
            periodType,
            totalSubsegments: this.subsegmentsData.length
        });
        
        const range = this.getFiveYearRange(therapyArea);
        if (!range) {
            console.warn('No 5-year range calculated - no data available');
            return [];
        }
        
        console.log('5-year range:', range);
        
        const allData = this.subsegmentsData.filter(
            d => d.therapy_area === therapyArea && d.period_type === periodType
        );
        
        console.log('Filtered by therapy and period type:', allData.length, 'records');
        
        if (periodType === 'Quarter') {
            // Filter quarters within range
            const filtered = allData.filter(d => {
                return this.comparePeriods(d.period, range.startPeriod) >= 0 &&
                       this.comparePeriods(d.period, range.endPeriod) <= 0;
            }).sort((a, b) => this.comparePeriods(a.period, b.period));
            
            console.log('After 5-year filtering:', filtered.length, 'records');
            return filtered;
        } else {
            // Filter years (simpler)
            const filtered = allData.filter(d => {
                const year = parseInt(d.period);
                return year >= range.startYear && year <= range.endYear;
            }).sort((a, b) => this.comparePeriods(a.period, b.period));
            
            console.log('After 5-year filtering (yearly):', filtered.length, 'records');
            return filtered;
        }
    },
    
    // Get filtered periods (last 5 years only)
    getFilteredPeriods(therapyArea, periodType = 'Quarter') {
        const data = this.getFilteredMarketData(therapyArea, periodType);
        const periods = [...new Set(data.map(d => d.period))];
        return periods.sort((a, b) => this.comparePeriods(a, b));
    },
    
    // Get unique subsegments from filtered data (excluding Total Market)
    getFilteredSubsegments(therapyArea, periodType = 'Quarter') {
        const data = this.getFilteredMarketData(therapyArea, periodType);
        return [...new Set(data.map(d => d.segment))].filter(seg => seg !== 'Total Market');
    },
    
    // Get market shares for a specific period (segment percentages)
    // Uses the same data source as Market Size chart for consistency
    getMarketSharesForPeriod(period, periodType = 'Quarter') {
        const therapyArea = this.currentTherapy;
        
        console.log('getMarketSharesForPeriod - Using DB market_share values for:', { period, periodType, therapyArea });
        
        
        // CRITICAL FIX: Use the SAME filtered data method as Market Size chart
        // This ensures we're using the exact same 5-year filtered dataset
        const allFilteredData = this.getFilteredMarketData(therapyArea, periodType);
        
        // Now filter for the specific period from the already-filtered data
        const segmentData = allFilteredData.filter(
            item => item.period === period && 
                    item.segment !== 'Total Market'
        );
        
        console.log('Filtered segment data count:', segmentData.length);
        if (segmentData.length > 0) {
            console.log('Sample segment data:', segmentData[0]);
        } else {
            // Debug why nothing was found
            console.log('NO DATA FOUND! Checking why...');
            const periodMatches = this.subsegmentsData.filter(item => item.period === period);
            console.log('  Records matching period:', periodMatches.length);
            const typeMatches = this.subsegmentsData.filter(item => item.period_type === periodType);
            console.log('  Records matching period_type:', typeMatches.length);
            const therapyMatches = this.subsegmentsData.filter(item => item.therapy_area === therapyArea);
            console.log('  Records matching therapy_area:', therapyMatches.length);
        }
        
        let periodShares = [];
        
        if (segmentData.length > 0) {
            // CRITICAL FIX: Use the pre-calculated market_share field from the database
            // The market_subsegments table already has a market_share column with the percentage values
            periodShares = segmentData.map(item => {
                // Use the market_share value directly from the database
                // This field contains values like 7.00, 13.00, etc.
                const dbMarketShare = parseFloat(item.market_share) || 0;
                
                console.log(`  ${item.segment}: market_share from DB = ${dbMarketShare}%`);
                
                return {
                    ...item,
                    segment: item.segment,
                    market_share: dbMarketShare  // Use the DB value directly, don't calculate
                };
            });
            
            console.log(`Total segments with market shares: ${periodShares.length}`);
        }

        // STRATEGY 2: Fallback to market_shares table (Legacy support)
        // Only use if we couldn't calculate from subsegments
        if (periodShares.length === 0) {
            let sharesData = this.marketSharesData || [];
            periodShares = sharesData.filter(
                item => item.period === period && 
                        item.period_type === periodType &&
                        item.therapy_area === therapyArea  // Use exact match here too
            );
            
            // Map company_name to segment for consistency
            if (periodShares.length > 0) {
                periodShares = periodShares.map(item => ({
                    ...item,
                    segment: item.company_name || item.segment
                }));
            }
        }
        
        // Sort by market share descending
        return periodShares.sort((a, b) => {
            const shareA = parseFloat(a.market_share || 0);
            const shareB = parseFloat(b.market_share || 0);
            return shareB - shareA;
        });
    },
    
    // Get filtered market shares periods (last 5 years only)
    // Uses the same filtering logic as Market Size chart
    getFilteredMarketSharesPeriods(therapyArea, periodType = 'Quarter') {
        // SIMPLIFIED: Use the EXACT same periods as Market Size chart
        // This ensures both charts show the same date range
        return this.getFilteredPeriods(therapyArea, periodType);
    },

    // Get all segments (excluding Total Market)
    getSubsegments() {
        return [...new Set(this.subsegmentsData.map(item => item.segment))].filter(seg => seg !== 'Total Market');
    },

    // Get market size totals by period
    getMarketSizeByPeriod() {
        const periods = this.getPeriods();
        return periods.map(period => {
            const periodData = this.getDataForPeriod(period);
            const total = periodData.reduce((sum, item) => sum + item.market_size, 0);
            return { period, total };
        });
    },



    // Search HCP by location
    async searchHCP(location) {
        const result = await API.searchHCPByLocation(location);
        return (result.data || []).filter(item => 
            item.therapy_area === this.currentTherapy &&
            (item.city.toLowerCase().includes(location.toLowerCase()) ||
             item.state.toLowerCase().includes(location.toLowerCase()) ||
             item.region.toLowerCase().includes(location.toLowerCase()))
        );
    },

    // Get benchmark data for specific subcategory
    getBenchmarkDataForSubtab(subtabId) {
        // Map subtab IDs to topic names
        const topicMap = {
            'market-overview': 'Market Overview',
            'field-force-productivity': 'Field Force Productivity',
            'field-force-coverage': 'Field Force Coverage',
            'other-field-force-kpis': 'Other Field Force KPIs',
            'patient-support': 'Patient Support',
            'investment-roi': 'Investment and ROI',
            'capability-gap': 'Capability Gap'
        };

        const topic = topicMap[subtabId];
        if (!topic) return null;

        // Filter benchmarks by current therapy area and topic
        const benchmarks = this.benchmarksData.filter(
            item => item.therapy_area === this.currentTherapy && item.topic === topic
        );

        if (benchmarks.length === 0) return null;

        // Parse and structure the data for display
        const records = benchmarks.map(record => {
            let data = {};
            try {
                data = JSON.parse(record.data || '{}');
            } catch (e) {
                console.error('Error parsing benchmark data:', e);
            }
            return {
                ...data,
                _metric: record.metric,
                _id: record.id
            };
        });

        return {
            topic: topic,
            records: records,
            columns: this.getBenchmarkColumns(records)
        };
    },

    // Extract column names from benchmark records
    getBenchmarkColumns(records) {
        if (records.length === 0) return [];
        
        // Get all unique keys from first record (excluding internal fields)
        const firstRecord = records[0];
        const columns = Object.keys(firstRecord).filter(key => !key.startsWith('_'));
        
        return columns;
    },

    // Load all HCP locations (not filtered by therapy area)
    async loadHCPLocations() {
        const result = await API.fetchTable('hcp_locations', { limit: 500 });
        this.hcpLocations = result.data || [];
        return this.hcpLocations;
    },

    // Load news items for a specific therapy area
    async loadNewsItems(therapyArea) {
        try {
            console.log(`Loading news items for therapy area: ${therapyArea}`);
            
            // Fetch news items from API (all at once, we'll filter client-side)
            const result = await API.getNewsItems({ limit: 1000, sort: '-published_at' });
            const allItems = result.data || [];
            
            console.log(`Fetched ${allItems.length} news items from API`);
            
            // Client-side filtering:
            // 1. Only published items
            // 2. Match therapy area (case-insensitive) OR therapy_area is 'All' (shows everywhere)
            this.newsItems = allItems.filter(item => {
                const isPublished = item.status === 'published';
                const isAllTherapies = item.therapy_area && 
                                       (item.therapy_area.toLowerCase() === 'all');
                const matchesTherapy = item.therapy_area && 
                                      item.therapy_area.toLowerCase() === therapyArea.toLowerCase();
                return isPublished && (matchesTherapy || isAllTherapies);
            });
            
            this.newsLastLoadedAt = new Date();
            
            console.log(`Filtered to ${this.newsItems.length} published items for ${therapyArea}`);
            return this.newsItems;
            
        } catch (error) {
            console.warn('Error loading news items (non-fatal):', error);
            this.newsItems = [];
            this.newsLastLoadedAt = new Date();
            return [];
        }
    },

    // =====================================================
    // HCP BEHAVIOR DATA LOADING (formerly Rx Behavior)
    // =====================================================

    /**
     * Load HCP Behavior data for a therapy area
     * Uses caching to avoid redundant API calls
     * @param {string} therapyArea - The therapy area name
     * @param {boolean} forceReload - Force reload even if cached
     * @returns {Promise<Object|null>}
     */
    async loadRxBehaviorData(therapyArea, forceReload = false) {
        const normalizedTherapyArea = (therapyArea || '').trim();
        
        // Check if already loaded for this therapy area (case-insensitive)
        if (!forceReload && 
            this.rxBehaviorData && 
            this.rxBehaviorLastLoadedFor && 
            this.rxBehaviorLastLoadedFor.trim().toLowerCase() === normalizedTherapyArea.toLowerCase()) {
            console.log(`Using cached HCP Behavior data for "${normalizedTherapyArea}"`);
            return this.rxBehaviorData;
        }

        console.log(`Loading HCP Behavior data for "${normalizedTherapyArea}" (forceReload=${forceReload})...`);
        
        try {
            const data = await API.getRxBehaviorData(normalizedTherapyArea);
            
            if (data) {
                this.rxBehaviorData = data;
                this.rxBehaviorLastLoadedFor = normalizedTherapyArea;
                console.log(`HCP Behavior data cached for "${normalizedTherapyArea}"`);
            } else {
                // No data found - clear cache
                this.rxBehaviorData = null;
                this.rxBehaviorLastLoadedFor = normalizedTherapyArea;
                console.log(`No HCP Behavior data available for "${normalizedTherapyArea}"`);
            }
            
            return this.rxBehaviorData;
        } catch (error) {
            console.error('Error loading HCP Behavior data:', error);
            this.rxBehaviorData = null;
            this.rxBehaviorLastLoadedFor = normalizedTherapyArea;
            return null;
        }
    },

    /**
     * Clear HCP Behavior data cache
     */
    clearRxBehaviorCache() {
        this.rxBehaviorData = null;
        this.rxBehaviorLastLoadedFor = null;
        console.log('HCP Behavior cache cleared');
    },

    /**
     * Check if Rx Behavior data is available for a therapy area
     * Quick check without full data load
     * @param {string} therapyArea - The therapy area name
     * @returns {boolean}
     */
    hasRxBehaviorData(therapyArea) {
        if (this.rxBehaviorLastLoadedFor && 
            this.rxBehaviorLastLoadedFor.toLowerCase() === therapyArea.toLowerCase()) {
            return this.rxBehaviorData !== null;
        }
        // Unknown - needs to be loaded first
        return null;
    }
};
