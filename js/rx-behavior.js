/**
 * HCP Behavior Module (formerly Rx Behavior)
 * Handles HCP behavior analytics visualizations
 * Including HCP segmentation, decision drivers, and regional patterns
 * 
 * DATA SOURCE: Now loads from database via API
 * Use rx-behavior-manager.html (HCP Behavior Manager) to upload/manage data for each therapy area
 */

const RxBehavior = {
    // Chart instances
    charts: {
        segmentation: null,
        decisionDrivers: null,
        heatmap: null
    },

    // State
    state: {
        selectedSegment: null,
        comparisonMode: 'all', // 'all', 'specialists', 'gps'
        initialized: false,
        currentTherapyArea: null,
        isLoading: false,
        hasData: false
    },

    // Data from API (populated on load)
    data: {
        marketStats: [],
        segments: [],
        decisionDrivers: [],
        regionalData: []
    },

    // =====================================================
    // INITIALIZATION
    // =====================================================

    initialize() {
        if (this.state.initialized) {
            console.log('RxBehavior already initialized');
            return;
        }

        console.log('Initializing HCP Behavior module...');
        
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setup());
        } else {
            this.setup();
        }
    },

    async setup() {
        // Check if container exists
        const container = document.getElementById('rxBehaviorTab');
        if (!container) {
            console.warn('HCP Behavior tab container not found');
            return;
        }

        // Get current therapy area (use already set value or get fresh)
        if (!this.state.currentTherapyArea) {
            this.state.currentTherapyArea = this.getCurrentTherapyArea();
        }
        
        // Normalize the therapy area (trim whitespace)
        const normalizedTherapyArea = (this.state.currentTherapyArea || '').trim();
        this.state.currentTherapyArea = normalizedTherapyArea;
        
        if (!normalizedTherapyArea) {
            console.warn('No therapy area selected');
            this.showNoTherapyMessage();
            this.state.initialized = true;
            return;
        }

        console.log(`RxBehavior setup for therapy area: "${normalizedTherapyArea}"`);

        // Show loading state
        this.showLoadingState();

        // Load data from API
        await this.loadData(normalizedTherapyArea);

        // Render based on data availability
        if (this.state.hasData) {
            this.renderContent();
        } else {
            this.showNoDataMessage();
        }
        
        this.state.initialized = true;
        console.log('HCP Behavior module initialized successfully');
    },

    /**
     * Load data from API for a therapy area
     */
    async loadData(therapyArea) {
        this.state.isLoading = true;
        const normalizedTherapyArea = (therapyArea || '').trim();
        
        try {
            console.log(`Loading HCP Behavior data for "${normalizedTherapyArea}"...`);
            
            // Force reload to ensure fresh data (don't use cache)
            const apiData = await AppState.loadRxBehaviorData(normalizedTherapyArea, true);
            
            if (apiData) {
                // Transform API data to internal format
                this.data.marketStats = apiData.marketStats || [];
                this.data.segments = this.transformSegmentsFromAPI(apiData.segments || []);
                this.data.decisionDrivers = this.transformDriversFromAPI(apiData.decisionDrivers || []);
                this.data.regionalData = this.transformRegionalFromAPI(apiData.regionalData || []);
                
                this.state.hasData = this.data.segments.length > 0;
                console.log('HCP Behavior data loaded:', {
                    therapyArea: normalizedTherapyArea,
                    marketStats: this.data.marketStats.length,
                    segments: this.data.segments.length,
                    decisionDrivers: this.data.decisionDrivers.labels?.length || 0,
                    regionalData: Object.keys(this.data.regionalData).length
                });
            } else {
                this.clearData();
                this.state.hasData = false;
                console.log(`No HCP Behavior data found for "${normalizedTherapyArea}"`);
            }
        } catch (error) {
            console.error('Error loading HCP Behavior data:', error);
            this.clearData();
            this.state.hasData = false;
        }
        
        this.state.isLoading = false;
    },

    /**
     * Clear all data
     */
    clearData() {
        this.data.marketStats = [];
        this.data.segments = [];
        this.data.decisionDrivers = { labels: [], specialists: [], gps: [] };
        this.data.regionalData = { regions: [], metrics: [] };
    },

    // =====================================================
    // DATA TRANSFORMATION (API → Internal Format)
    // =====================================================

    /**
     * Transform segments from API format to internal format
     */
    transformSegmentsFromAPI(apiSegments) {
        return apiSegments.map(seg => ({
            id: seg.segment_id,
            name: seg.segment_name,
            icon: seg.icon_class,
            shortName: seg.short_name,
            patientVolume: seg.patient_volume,
            influenceScore: seg.influence_score,
            genericUsage: seg.generic_usage,
            marketImpact: seg.market_impact,
            color: seg.color_hex,
            colorRgba: seg.color_rgba,
            description: seg.description,
            topDriver: seg.top_driver,
            characteristics: seg.characteristics || []
        }));
    },

    /**
     * Transform decision drivers from API format to internal format
     */
    transformDriversFromAPI(apiDrivers) {
        if (!apiDrivers || apiDrivers.length === 0) {
            return { labels: [], specialists: [], gps: [] };
        }

        const labels = [];
        const specialists = [];
        const gps = [];

        apiDrivers.forEach(driver => {
            labels.push(driver.driver_name);
            specialists.push(driver.specialist_score);
            gps.push(driver.gp_score);
        });

        return { labels, specialists, gps };
    },

    /**
     * Transform regional data from API format to internal format
     */
    transformRegionalFromAPI(apiRegional) {
        if (!apiRegional || apiRegional.length === 0) {
            return { regions: [], metrics: [] };
        }

        // Get unique regions and metrics
        const regions = [...new Set(apiRegional.map(r => r.region))];
        const metricNames = [...new Set(apiRegional.map(r => r.metric_name))];

        // Build metrics array with values and trends
        const metrics = metricNames.map(metricName => {
            const values = [];
            const trends = [];
            const insights = {};

            regions.forEach(region => {
                const record = apiRegional.find(r => r.region === region && r.metric_name === metricName);
                if (record) {
                    values.push(record.metric_value);
                    trends.push(record.trend_indicator || '');
                    insights[region] = record.insight_text || '';
                } else {
                    values.push(0);
                    trends.push('');
                    insights[region] = '';
                }
            });

            return { name: metricName, values, trends, insights };
        });

        return { regions, metrics };
    },

    /**
     * Get current therapy area from AppState or DOM
     */
    getCurrentTherapyArea() {
        // Try AppState first
        if (typeof AppState !== 'undefined' && AppState.currentTherapy) {
            return AppState.currentTherapy;
        }
        // Fallback to search input
        const searchEl = document.getElementById('therapySearch');
        return searchEl ? searchEl.value : null;
    },

    // =====================================================
    // UI STATE MANAGEMENT
    // =====================================================

    /**
     * Show loading state
     */
    showLoadingState() {
        const container = document.querySelector('#rxBehaviorTab .rx-behavior-container');
        if (!container) return;

        container.innerHTML = `
            <div class="rx-loading-state">
                <div class="rx-loading-spinner">
                    <i class="fas fa-spinner fa-spin"></i>
                </div>
                <p>Loading HCP Behavior data...</p>
            </div>
        `;
    },

    /**
     * Show no therapy area message
     */
    showNoTherapyMessage() {
        const container = document.querySelector('#rxBehaviorTab .rx-behavior-container');
        if (!container) return;

        container.innerHTML = `
            <div class="rx-unsupported-message">
                <div class="rx-unsupported-icon">
                    <i class="fas fa-exclamation-circle"></i>
                </div>
                <h3>No Therapy Area Selected</h3>
                <p>Please select a therapy area from the dropdown above to view HCP Behavior analytics.</p>
            </div>
        `;
    },

    /**
     * Show no data available message
     */
    showNoDataMessage() {
        const container = document.querySelector('#rxBehaviorTab .rx-behavior-container');
        if (!container) return;

        const therapyArea = this.state.currentTherapyArea || 'this therapy area';

        container.innerHTML = `
            <div class="rx-unsupported-message">
                <div class="rx-unsupported-icon">
                    <i class="fas fa-info-circle"></i>
                </div>
                <h3>HCP Behavior Data Not Available</h3>
                <p>HCP behavior analytics are not yet configured for <strong>${therapyArea}</strong>.</p>
                <p class="rx-unsupported-hint">
                    Administrators can upload HCP Behavior data via the 
                    <a href="rx-behavior-manager.html" style="color: #2c5aa0; text-decoration: underline;">HCP Behavior Manager</a>.
                </p>
            </div>
        `;
    },

    /**
     * Handle therapy area change - called from App.selectTherapy
     */
    async onTherapyAreaChange(newTherapyArea) {
        console.log(`HCPBehavior: Therapy area changed to "${newTherapyArea}"`);
        
        const previousTherapy = this.state.currentTherapyArea;
        const normalizedNew = (newTherapyArea || '').trim();
        const normalizedPrev = (previousTherapy || '').trim();
        
        this.state.currentTherapyArea = normalizedNew;

        // Reload if therapy area actually changed (case-insensitive comparison)
        if (normalizedPrev.toLowerCase() !== normalizedNew.toLowerCase()) {
            console.log(`RxBehavior: Switching from "${normalizedPrev}" to "${normalizedNew}"`);
            
            // Clear the cache to force fresh data load
            if (typeof AppState !== 'undefined') {
                AppState.clearRxBehaviorCache();
            }
            
            // Destroy existing charts
            this.destroy();
            this.state.initialized = false;
            
            // Re-setup with new therapy area
            await this.setup();
        }
    },

    // =====================================================
    // RENDER CONTENT
    // =====================================================

    renderContent() {
        const container = document.querySelector('#rxBehaviorTab .rx-behavior-container');
        if (!container) return;

        // Build the full HTML structure
        container.innerHTML = `
            <!-- Hero Stats Section -->
            <section class="rx-hero-section" id="rxHeroStats"></section>

            <!-- Main Charts Grid -->
            <div class="rx-main-grid">
                <!-- HCP Segmentation Chart -->
                <div class="rx-chart-card">
                    <div class="rx-chart-header">
                        <div>
                            <h3 class="rx-chart-title">HCP Segmentation Matrix</h3>
                            <p class="rx-chart-subtitle">Patient Volume vs Influence Score</p>
                        </div>
                    </div>
                    <div class="rx-chart-body">
                        <div class="rx-chart-canvas-container">
                            <canvas id="segmentationChart"></canvas>
                        </div>
                    </div>
                </div>

                <!-- Decision Drivers Radar -->
                <div class="rx-chart-card">
                    <div class="rx-chart-header">
                        <div>
                            <h3 class="rx-chart-title">Prescribing Decision Drivers</h3>
                            <p class="rx-chart-subtitle">Specialists vs GPs/Nursing Homes</p>
                        </div>
                        <div class="rx-chart-controls">
                            <div class="rx-compare-toggle">
                                <button class="rx-compare-btn active" data-mode="all">Both</button>
                                <button class="rx-compare-btn" data-mode="specialists">Specialists</button>
                                <button class="rx-compare-btn" data-mode="gps">GPs</button>
                            </div>
                        </div>
                    </div>
                    <div class="rx-chart-body">
                        <div class="rx-chart-canvas-container">
                            <canvas id="decisionDriversChart"></canvas>
                        </div>
                    </div>
                </div>

                <!-- Segment Cards - Full Width -->
                <div class="rx-chart-card full-width">
                    <div class="rx-chart-header">
                        <div>
                            <h3 class="rx-chart-title">HCP Segment Profiles</h3>
                            <p class="rx-chart-subtitle">Click a segment to highlight in the matrix above</p>
                        </div>
                    </div>
                    <div class="rx-segment-cards" id="rxSegmentCards"></div>
                    <div id="rxAIInsight"></div>
                </div>

                <!-- Regional Heatmap - Full Width -->
                <div class="rx-chart-card full-width">
                    <div class="rx-chart-header">
                        <div>
                            <h3 class="rx-chart-title">Regional Prescribing Intensity</h3>
                            <p class="rx-chart-subtitle">Diagnostic use, generic volume, and premium Rx by region</p>
                        </div>
                    </div>
                    <div class="rx-chart-body">
                        <div class="rx-heatmap-container" id="regionalHeatmap"></div>
                    </div>
                </div>
            </div>
        `;

        // Render all components
        this.renderHeroStats();
        this.renderSegmentCards();
        this.initializeCharts();
        this.bindEvents();
    },

    // =====================================================
    // HERO STATS RENDERING
    // =====================================================

    renderHeroStats() {
        const container = document.getElementById('rxHeroStats');
        if (!container) return;

        // Use API data if available
        if (this.data.marketStats.length > 0) {
            container.innerHTML = this.data.marketStats.map(stat => `
                <div class="rx-stat-card ${stat.color_class}">
                    <div class="rx-stat-label">${stat.stat_label}</div>
                    <div class="rx-stat-value">${stat.stat_value}</div>
                    <div class="rx-stat-description">${stat.stat_description}</div>
                </div>
            `).join('');
        } else {
            // Show placeholder if no market stats
            container.innerHTML = `
                <div class="rx-stat-card blue">
                    <div class="rx-stat-label">MARKET STATS</div>
                    <div class="rx-stat-value">--</div>
                    <div class="rx-stat-description">No market stats configured</div>
                </div>
            `;
        }
    },

    // =====================================================
    // SEGMENT CARDS RENDERING
    // =====================================================

    renderSegmentCards() {
        const container = document.getElementById('rxSegmentCards');
        if (!container) return;

        if (this.data.segments.length === 0) {
            container.innerHTML = '<p style="color: #9ca3af; text-align: center; padding: 20px;">No segment data available</p>';
            return;
        }

        container.innerHTML = this.data.segments.map(segment => `
            <div class="rx-segment-card ${segment.id}" data-segment="${segment.id}">
                <div class="rx-segment-card-icon">
                    <i class="fas ${segment.icon}"></i>
                </div>
                <div class="rx-segment-card-title" title="${segment.name}">${segment.name}</div>
                <div class="rx-segment-card-subtitle" title="${segment.description}">${segment.description}</div>
                <div class="rx-segment-card-stats">
                    <div class="rx-segment-stat">
                        <div class="rx-segment-stat-value">${segment.patientVolume}</div>
                        <div class="rx-segment-stat-label">Pts/Day</div>
                    </div>
                    <div class="rx-segment-stat">
                        <div class="rx-segment-stat-value">${segment.influenceScore}</div>
                        <div class="rx-segment-stat-label">Influence</div>
                    </div>
                    <div class="rx-segment-stat">
                        <div class="rx-segment-stat-value">${segment.genericUsage}%</div>
                        <div class="rx-segment-stat-label">Generic</div>
                    </div>
                </div>
            </div>
        `).join('');

        // Bind click events
        container.querySelectorAll('.rx-segment-card').forEach(card => {
            card.addEventListener('click', () => {
                const segmentId = card.dataset.segment;
                this.selectSegment(segmentId);
            });
        });
    },

    selectSegment(segmentId) {
        console.log('selectSegment called with:', segmentId, 'current:', this.state.selectedSegment);
        
        // Toggle selection - clicking same segment deselects
        if (this.state.selectedSegment === segmentId) {
            this.state.selectedSegment = null;
            console.log('Segment deselected');
        } else {
            this.state.selectedSegment = segmentId;
            console.log('Segment selected:', segmentId);
        }

        // Update card states - add/remove 'active' class
        document.querySelectorAll('.rx-segment-card').forEach(card => {
            const isActive = card.dataset.segment === this.state.selectedSegment;
            card.classList.toggle('active', isActive);
        });

        // Update bubble chart highlight
        this.updateBubbleHighlight();
        
        // Scroll to the selected card if on mobile/small screen
        if (this.state.selectedSegment) {
            const activeCard = document.querySelector(`.rx-segment-card[data-segment="${this.state.selectedSegment}"]`);
            if (activeCard && window.innerWidth < 768) {
                activeCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }
    },

    // =====================================================
    // CHARTS INITIALIZATION
    // =====================================================

    initializeCharts() {
        this.initSegmentationChart();
        this.initDecisionDriversChart();
        this.renderHeatmap();
    },

    // =====================================================
    // SEGMENTATION BUBBLE CHART
    // =====================================================

    initSegmentationChart() {
        const canvas = document.getElementById('segmentationChart');
        if (!canvas) {
            console.warn('Segmentation chart canvas not found');
            return;
        }

        if (this.data.segments.length === 0) {
            console.warn('No segment data for bubble chart');
            return;
        }

        const ctx = canvas.getContext('2d');

        // Destroy existing chart
        if (this.charts.segmentation) {
            this.charts.segmentation.destroy();
        }

        // Store reference for callbacks (arrow functions maintain 'this' context)
        const self = this;
        const segmentData = this.data.segments;

        // Uniform bubble size for all segments (reduced by ~30% from 18px)
        const BUBBLE_RADIUS = 13;

        // Helper function to create RGBA color with specific opacity
        const makeRgba = (hexColor, opacity) => {
            const hex = hexColor.replace('#', '');
            const r = parseInt(hex.substring(0, 2), 16);
            const g = parseInt(hex.substring(2, 4), 16);
            const b = parseInt(hex.substring(4, 6), 16);
            return `rgba(${r}, ${g}, ${b}, ${opacity})`;
        };
        
        this.charts.segmentation = new Chart(ctx, {
            type: 'bubble',
            data: {
                datasets: segmentData.map((segment, index) => {
                    const bgColor = makeRgba(segment.color, 0.7);
                    return {
                        label: segment.shortName,
                        data: [{
                            x: segment.patientVolume,
                            y: segment.influenceScore,
                            r: BUBBLE_RADIUS
                        }],
                        backgroundColor: bgColor,
                        borderColor: segment.color,
                        borderWidth: 2,
                        hoverBackgroundColor: bgColor,
                        hoverBorderColor: segment.color,
                        hoverBorderWidth: 3,
                        // Store original colors for highlight logic
                        _segmentId: segment.id,
                        _baseColor: segment.color,
                        _baseBgColor: bgColor
                    };
                })
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'nearest',
                    intersect: false,
                    axis: 'xy'
                },
                onHover: (event, elements) => {
                    // Change cursor to pointer when hovering over a bubble
                    const canvas = event.native ? event.native.target : event.target;
                    if (canvas) {
                        canvas.style.cursor = elements.length > 0 ? 'pointer' : 'default';
                    }
                },
                plugins: {
                    legend: {
                        display: true,
                        position: 'bottom',
                        labels: {
                            usePointStyle: true,
                            pointStyle: 'circle',
                            padding: 15,
                            boxWidth: 8,
                            boxHeight: 8,
                            font: { size: 11 },
                            generateLabels: (chart) => {
                                return chart.data.datasets.map((dataset, i) => ({
                                    text: dataset.label,
                                    fillStyle: segmentData[i].color,
                                    strokeStyle: segmentData[i].color,
                                    lineWidth: 0,
                                    pointStyle: 'circle',
                                    hidden: false,
                                    datasetIndex: i
                                }));
                            }
                        },
                        // Legend click selects the segment
                        onClick: function(event, legendItem, legend) {
                            const index = legendItem.datasetIndex;
                            const segment = segmentData[index];
                            console.log('Legend clicked:', segment.id);
                            self.selectSegment(segment.id);
                        }
                    },
                    // Enable tooltips with segment info
                    tooltip: {
                        enabled: true,
                        mode: 'nearest',
                        intersect: false,
                        backgroundColor: '#1f2937',
                        titleColor: '#fff',
                        bodyColor: '#d1d5db',
                        padding: 12,
                        cornerRadius: 8,
                        displayColors: true,
                        callbacks: {
                            title: function(tooltipItems) {
                                if (tooltipItems.length > 0) {
                                    const datasetIndex = tooltipItems[0].datasetIndex;
                                    return segmentData[datasetIndex].name;
                                }
                                return '';
                            },
                            label: function(context) {
                                const segment = segmentData[context.datasetIndex];
                                return [
                                    `Patient Volume: ~${segment.patientVolume}/day`,
                                    `Influence Score: ${segment.influenceScore}`,
                                    `Generic Usage: ${segment.genericUsage}%`,
                                    `Top Driver: ${segment.topDriver || 'N/A'}`
                                ];
                            }
                        }
                    }
                },
                layout: {
                    padding: {
                        top: 20,
                        right: 20,
                        bottom: 10,
                        left: 10
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Patient Volume (per day)',
                            font: { size: 11, weight: '500' },
                            color: '#6b7280',
                            padding: { top: 8 }
                        },
                        min: 10,
                        max: 100,
                        grid: { color: '#f3f4f6' },
                        ticks: { 
                            font: { size: 10 }, 
                            color: '#9ca3af',
                            stepSize: 15
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Influence Score',
                            font: { size: 11, weight: '500' },
                            color: '#6b7280',
                            padding: { bottom: 8 }
                        },
                        min: 30,
                        max: 105,
                        grid: { color: '#f3f4f6' },
                        ticks: { 
                            font: { size: 10 }, 
                            color: '#9ca3af',
                            stepSize: 15,
                            callback: function(value) {
                                return value <= 100 ? value : '';
                            }
                        }
                    }
                },
                onClick: function(event, elements) {
                    console.log('Chart clicked, elements:', elements.length);
                    if (elements.length > 0) {
                        const index = elements[0].datasetIndex;
                        const segment = segmentData[index];
                        console.log('Bubble clicked:', segment.id);
                        self.selectSegment(segment.id);
                    }
                }
            }
        });
        
        console.log('Segmentation chart initialized with', segmentData.length, 'segments');
    },

    updateBubbleHighlight() {
        if (!this.charts.segmentation) return;

        const selectedId = this.state.selectedSegment;
        const segmentData = this.data.segments;
        
        // Helper function to create RGBA color with specific opacity
        const makeRgba = (hexColor, opacity) => {
            const hex = hexColor.replace('#', '');
            const r = parseInt(hex.substring(0, 2), 16);
            const g = parseInt(hex.substring(2, 4), 16);
            const b = parseInt(hex.substring(4, 6), 16);
            return `rgba(${r}, ${g}, ${b}, ${opacity})`;
        };
        
        this.charts.segmentation.data.datasets.forEach((dataset, index) => {
            const segment = segmentData[index];
            const baseColor = segment.color;
            
            if (selectedId) {
                if (segment.id === selectedId) {
                    // Highlight selected segment - full opacity and thick border
                    dataset.backgroundColor = makeRgba(baseColor, 0.8);
                    dataset.borderColor = baseColor;
                    dataset.borderWidth = 4;
                    dataset.hoverBorderWidth = 4;
                } else {
                    // Fade out non-selected segments - low opacity and thin border
                    dataset.backgroundColor = makeRgba(baseColor, 0.15);
                    dataset.borderColor = makeRgba(baseColor, 0.4);
                    dataset.borderWidth = 1;
                    dataset.hoverBorderWidth = 1;
                }
            } else {
                // No selection - show all normally
                dataset.backgroundColor = makeRgba(baseColor, 0.7);
                dataset.borderColor = baseColor;
                dataset.borderWidth = 2;
                dataset.hoverBorderWidth = 3;
            }
        });

        this.charts.segmentation.update('none');
        
        // Update AI insight when selection changes
        this.updateAIInsightBox();
        
        console.log('Bubble highlight updated, selected:', selectedId);
    },

    // =====================================================
    // DECISION DRIVERS RADAR CHART
    // =====================================================

    initDecisionDriversChart() {
        const canvas = document.getElementById('decisionDriversChart');
        if (!canvas) {
            console.warn('Decision drivers chart canvas not found');
            return;
        }

        const drivers = this.data.decisionDrivers;
        if (!drivers.labels || drivers.labels.length === 0) {
            console.warn('No decision drivers data for radar chart');
            return;
        }

        const ctx = canvas.getContext('2d');

        // Destroy existing chart
        if (this.charts.decisionDrivers) {
            this.charts.decisionDrivers.destroy();
        }

        this.charts.decisionDrivers = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: drivers.labels,
                datasets: [
                    {
                        label: 'Specialists',
                        data: drivers.specialists,
                        backgroundColor: 'rgba(44, 90, 160, 0.2)',
                        borderColor: '#2c5aa0',
                        borderWidth: 2,
                        pointBackgroundColor: '#2c5aa0',
                        pointBorderColor: '#fff',
                        pointBorderWidth: 2,
                        pointRadius: 4,
                        pointHoverRadius: 6
                    },
                    {
                        label: 'GPs/Nursing Homes',
                        data: drivers.gps,
                        backgroundColor: 'rgba(20, 184, 166, 0.2)',
                        borderColor: '#14b8a6',
                        borderWidth: 2,
                        pointBackgroundColor: '#14b8a6',
                        pointBorderColor: '#fff',
                        pointBorderWidth: 2,
                        pointRadius: 4,
                        pointHoverRadius: 6
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'bottom',
                        labels: {
                            usePointStyle: true,
                            pointStyle: 'line',
                            padding: 20,
                            font: { size: 11 }
                        }
                    },
                    tooltip: {
                        backgroundColor: '#1f2937',
                        titleColor: '#fff',
                        bodyColor: '#d1d5db',
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: {
                            label: (context) => `${context.dataset.label}: ${context.raw}%`
                        }
                    }
                },
                scales: {
                    r: {
                        min: 0,
                        max: 100,
                        beginAtZero: true,
                        ticks: {
                            stepSize: 20,
                            font: { size: 9 },
                            color: '#9ca3af',
                            backdropColor: 'transparent'
                        },
                        pointLabels: {
                            font: { size: 10, weight: '500' },
                            color: '#4b5563'
                        },
                        grid: { color: '#e5e7eb' },
                        angleLines: { color: '#e5e7eb' }
                    }
                }
            }
        });
    },

    // =====================================================
    // REGIONAL HEATMAP
    // =====================================================

    renderHeatmap() {
        const container = document.getElementById('regionalHeatmap');
        if (!container) return;

        const { regions, metrics } = this.data.regionalData;

        if (!regions || regions.length === 0 || !metrics || metrics.length === 0) {
            container.innerHTML = '<p style="color: #9ca3af; text-align: center; padding: 40px;">No regional data available</p>';
            return;
        }

        // Calculate intensity levels (1-8 scale based on value)
        const getIntensity = (value) => {
            if (value >= 85) return 8;
            if (value >= 75) return 7;
            if (value >= 65) return 6;
            if (value >= 55) return 5;
            if (value >= 45) return 4;
            if (value >= 35) return 3;
            if (value >= 25) return 2;
            return 1;
        };

        // Helper to format trend indicator
        const formatTrend = (trend) => {
            if (!trend) return '';
            const isPositive = trend.includes('+');
            return `<span class="cell-trend ${isPositive ? 'positive' : 'negative'}">${trend}</span>`;
        };

        let html = `
            <table class="rx-heatmap-table">
                <thead>
                    <tr>
                        <th class="metric-header"></th>
                        ${regions.map(r => `<th class="region-header">${r}</th>`).join('')}
                    </tr>
                </thead>
                <tbody>
                    ${metrics.map(metric => `
                        <tr>
                            <td class="metric-label">${metric.name}</td>
                            ${metric.values.map((value, i) => {
                                const intensity = getIntensity(value);
                                const trend = metric.trends[i];
                                const insight = metric.insights ? metric.insights[regions[i]] : '';
                                return `
                                    <td class="rx-heatmap-cell intensity-${intensity}" 
                                        data-metric="${metric.name}" 
                                        data-region="${regions[i]}"
                                        data-value="${value}"
                                        data-insight="${insight || ''}">
                                        <span class="cell-value">${value}</span>${formatTrend(trend)}
                                    </td>
                                `;
                            }).join('')}
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            
            <!-- Legend -->
            <div class="rx-heatmap-legend">
                <span class="rx-heatmap-legend-label">Low</span>
                <div class="rx-heatmap-legend-scale">
                    <span style="background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)"></span>
                    <span style="background: linear-gradient(135deg, #7dd3fc 0%, #38bdf8 100%)"></span>
                    <span style="background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)"></span>
                    <span style="background: linear-gradient(135deg, #0369a1 0%, #075985 100%)"></span>
                    <span style="background: linear-gradient(135deg, #075985 0%, #0c4a6e 100%)"></span>
                </div>
                <span class="rx-heatmap-legend-label">High</span>
            </div>
        `;

        container.innerHTML = html;

        // Add hover interactions
        container.querySelectorAll('.rx-heatmap-cell').forEach(cell => {
            cell.addEventListener('mouseenter', (e) => this.showHeatmapTooltip(e, cell));
            cell.addEventListener('mouseleave', () => this.hideHeatmapTooltip());
        });
    },

    showHeatmapTooltip(event, cell) {
        const metric = cell.dataset.metric;
        const region = cell.dataset.region;
        const value = cell.dataset.value;
        const insight = cell.dataset.insight || 'Regional data analysis pending';

        let tooltip = document.getElementById('rxHeatmapTooltip');
        if (!tooltip) {
            tooltip = document.createElement('div');
            tooltip.id = 'rxHeatmapTooltip';
            tooltip.className = 'rx-tooltip';
            document.body.appendChild(tooltip);
        }

        tooltip.innerHTML = `
            <div class="rx-tooltip-title">${region} - ${metric}</div>
            <div class="rx-tooltip-row">
                <span class="rx-tooltip-label">Score:</span>
                <span class="rx-tooltip-value">${value}</span>
            </div>
            <div style="margin-top: 8px; font-size: 11px; color: #9ca3af;">
                ${insight}
            </div>
        `;

        // Position tooltip
        const rect = cell.getBoundingClientRect();
        tooltip.style.left = `${rect.left + rect.width / 2}px`;
        tooltip.style.top = `${rect.top - 10}px`;
        tooltip.style.transform = 'translate(-50%, -100%)';
        tooltip.classList.add('visible');
    },

    hideHeatmapTooltip() {
        const tooltip = document.getElementById('rxHeatmapTooltip');
        if (tooltip) {
            tooltip.classList.remove('visible');
        }
    },

    // =====================================================
    // AI INSIGHT GENERATION
    // =====================================================

    generateAIInsight() {
        const selectedSegment = this.state.selectedSegment;
        
        if (selectedSegment) {
            const segment = this.data.segments.find(s => s.id === selectedSegment);
            if (segment) {
                return {
                    title: `${segment.name} Engagement Strategy`,
                    insight: `<strong>Key finding:</strong> ${segment.name}s prioritize ${segment.topDriver.toLowerCase()}. 
                              With ${segment.genericUsage}% generic usage, consider ${segment.genericUsage > 50 ? 
                              'value-based messaging emphasizing cost-effectiveness' : 
                              'clinical differentiation and evidence-based positioning'}.`
                };
            }
        }

        // Default insight based on decision drivers
        const drivers = this.data.decisionDrivers;
        if (drivers.labels && drivers.labels.length > 0) {
            const guidelinesIdx = drivers.labels.indexOf('Guidelines');
            const affordIdx = drivers.labels.indexOf('Affordability');
            
            if (guidelinesIdx >= 0 && affordIdx >= 0) {
                const specGuidelines = drivers.specialists[guidelinesIdx] || 0;
                const gpGuidelines = drivers.gps[guidelinesIdx] || 0;
                const specAfford = drivers.specialists[affordIdx] || 0;
                const gpAfford = drivers.gps[affordIdx] || 0;

                return {
                    title: 'Market Overview Insight',
                    insight: `<strong>Key finding:</strong> Specialists are ${Math.round(specGuidelines/gpGuidelines)}x more guidelines-driven (${specGuidelines}%) than GPs (${gpGuidelines}%), 
                              while GPs prioritize affordability ${Math.round(gpAfford/specAfford)}x more (${gpAfford}% vs ${specAfford}%). Tailor engagement strategies accordingly.`
                };
            }
        }

        return {
            title: 'Market Overview Insight',
            insight: `<strong>Key finding:</strong> Click on a segment above to see targeted engagement recommendations.`
        };
    },

    updateAIInsightBox() {
        const container = document.getElementById('rxAIInsight');
        if (!container) return;

        const insight = this.generateAIInsight();
        
        container.innerHTML = `
            <div class="rx-ai-insight">
                <div class="rx-ai-insight-icon">
                    <i class="fas fa-lightbulb"></i>
                </div>
                <div class="rx-ai-insight-text">
                    ${insight.insight}
                </div>
            </div>
        `;
    },

    // =====================================================
    // EVENT BINDING
    // =====================================================

    bindEvents() {
        // Comparison mode toggle
        const compareButtons = document.querySelectorAll('.rx-compare-btn');
        compareButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                compareButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.state.comparisonMode = btn.dataset.mode;
                this.updateDecisionDriversVisibility();
            });
        });

        // Initial AI insight
        this.updateAIInsightBox();

        // Handle window resize
        window.addEventListener('resize', () => {
            this.resizeCharts();
        });

        // Listen for expand/collapse events
        this.observeLayoutChanges();
    },

    /**
     * Resize all charts
     */
    resizeCharts() {
        if (this.charts.segmentation) {
            this.charts.segmentation.resize();
        }
        if (this.charts.decisionDrivers) {
            this.charts.decisionDrivers.resize();
        }
    },

    /**
     * Observe layout changes (expand/collapse) and resize charts
     */
    observeLayoutChanges() {
        const mainLayout = document.querySelector('.main-layout');
        if (!mainLayout) return;

        // Use MutationObserver to detect class changes
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.attributeName === 'class') {
                    // Layout changed, resize charts after transition
                    setTimeout(() => {
                        this.resizeCharts();
                    }, 350);
                }
            });
        });

        observer.observe(mainLayout, { attributes: true });
    },

    updateDecisionDriversVisibility() {
        if (!this.charts.decisionDrivers) return;

        const mode = this.state.comparisonMode;
        const chart = this.charts.decisionDrivers;

        chart.data.datasets[0].hidden = mode === 'gps';
        chart.data.datasets[1].hidden = mode === 'specialists';
        
        chart.update();
    },

    // =====================================================
    // CLEANUP
    // =====================================================

    destroy() {
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.destroy();
        });
        this.charts = { segmentation: null, decisionDrivers: null, heatmap: null };
        this.state.initialized = false;
        this.state.selectedSegment = null;
        this.state.comparisonMode = 'all';
    }
};

// Export for use in app.js
window.RxBehavior = RxBehavior;
