/**
 * Regional Insights Module
 * Provides interactive India map visualization with state-level market intelligence
 */

const RegionalInsights = {
    // Current state
    currentView: 'state', // 'state' or 'zone'
    currentMetric: 'market_share', // 'market_share' or 'growth'
    selectedState: null,
    selectedZone: null,
    insightsData: [],
    therapyArea: null,
    isInitialized: false, // Track if map has been initialized
    isMapRendered: false, // Track if map SVG has been rendered
    _listenersAttached: false, // Track if event listeners have been attached
    
    // Zone definitions
    zones: {
        'North': ['Delhi NCR', 'Uttar Pradesh', 'Punjab', 'Haryana', 'Rajasthan', 'Uttarakhand', 'Himachal Pr.', 'Chandigarh', 'J & K'], // 'Ladakh' temporarily disabled - SVG path needs correction
        'South': ['Tamil Nadu', 'Karnataka', 'Kerala', 'Andhra Pradesh', 'Telangana', 'Puducherry', 'Andaman & Nic.', 'Lakshadweep'],
        'East': ['West Bengal', 'Bihar', 'Odisha', 'Jharkhand', 'Sikkim'],
        'West': ['Maharashtra', 'Gujarat', 'Goa', 'D & NH / D & D'],
        'Central': ['Madhya Pradesh', 'Chhattisgarh'],
        'NE': ['Assam', 'Tripura', 'Meghalaya', 'Manipur', 'Nagaland', 'Arunachal Pr.', 'Mizoram']
    },
    
    // State name mapping for SVG IDs
    stateIdMap: {
        'Maharashtra': 'IN-MH',
        'Kerala': 'IN-KL',
        'Karnataka': 'IN-KA',
        'Delhi NCR': 'IN-DL',
        'Gujarat': 'IN-GJ',
        'Tamil Nadu': 'IN-TN',
        'Andhra Pradesh': 'IN-AP',
        'Rajasthan': 'IN-RJ',
        'Telangana': 'IN-TG',
        'Haryana': 'IN-HR',
        'Uttar Pradesh': 'IN-UP',
        'West Bengal': 'IN-WB',
        'Punjab': 'IN-PB',
        'Madhya Pradesh': 'IN-MP',
        'Odisha': 'IN-OR',
        'Chandigarh': 'IN-CH',
        'Chhattisgarh': 'IN-CT',
        'Bihar': 'IN-BR',
        'Uttarakhand': 'IN-UT',
        'J & K': 'IN-JK',
        'Assam': 'IN-AS',
        'Himachal Pr.': 'IN-HP',
        'Jharkhand': 'IN-JH',
        'Goa': 'IN-GA',
        'Tripura': 'IN-TR',
        'Meghalaya': 'IN-ML',
        'Manipur': 'IN-MN',
        'Nagaland': 'IN-NL',
        'Puducherry': 'IN-PY',
        'Arunachal Pr.': 'IN-AR',
        'Sikkim': 'IN-SK',
        'Mizoram': 'IN-MZ',
        'D & NH / D & D': 'IN-DN',
        'Andaman & Nic.': 'IN-AN',
        'Lakshadweep': 'IN-LD'
        // 'Ladakh': 'IN-LA' // Temporarily disabled - SVG path needs correction
    },
    
    // Reverse mapping
    idToStateMap: {},
    
    /**
     * Initialize the Regional Insights module
     * @param {string} therapyArea - Current therapy area
     */
    async initialize(therapyArea) {
        console.log('Initializing Regional Insights for:', therapyArea);
        
        // First-time initialization
        if (!this.isInitialized) {
            console.log('First-time initialization - setting up map and UI');
            
            // Build reverse mapping
            Object.entries(this.stateIdMap).forEach(([name, id]) => {
                this.idToStateMap[id] = name;
            });
            
            // Populate selector dropdown (only once)
            this.populateSelector();
            
            // Attach event listeners (only once)
            this.attachEventListeners();
            
            this.isInitialized = true;
        }
        
        // Set/update therapy area
        this.therapyArea = therapyArea;
        
        // Load data for current therapy area
        await this.loadData(therapyArea);
        
        // Render map only if not already rendered
        if (!this.isMapRendered) {
            console.log('Rendering map for the first time');
            await this.renderMap();
            this.isMapRendered = true;
        } else {
            console.log('Map already rendered - only updating colors');
            // Just update the colors with new data
            this.updateMapColors();
        }
    },
    
    /**
     * Load regional insights data from API
     */
    async loadData(therapyArea) {
        try {
            const data = await API.getRegionalInsights(therapyArea);
            this.insightsData = data.data || [];
            console.log('Regional insights loaded:', this.insightsData.length, 'records');
            
            // Update the map colors after data load
            if (this.insightsData.length > 0) {
                this.updateMapColors();
            }
        } catch (error) {
            console.error('Error loading regional insights:', error);
            this.insightsData = [];
        }
    },
    
    /**
     * Populate the state/zone selector dropdown (custom dropdown with search)
     */
    populateSelector() {
        const dropdown = document.getElementById('regionalDropdown');
        if (!dropdown) return;
        
        // Clear existing options
        dropdown.innerHTML = '';
        
        // Get all states sorted alphabetically
        const allStates = Object.keys(this.stateIdMap).sort();
        
        // Store mapping for lookup
        this.selectorMapping = {};
        
        // Add States/UTs
        allStates.forEach(state => {
            const option = document.createElement('div');
            option.className = 'regional-option';
            option.textContent = state;
            option.dataset.value = state;
            option.dataset.type = 'state';
            
            option.addEventListener('click', () => {
                this.selectFromDropdown(state, 'state');
            });
            
            dropdown.appendChild(option);
            this.selectorMapping[state] = 'state';
        });
        
        // Add a separator/divider
        const separator = document.createElement('div');
        separator.className = 'regional-option zone-group';
        separator.textContent = '— Zones —';
        dropdown.appendChild(separator);
        
        // Add Zones (with "Zone" suffix for clarity)
        Object.keys(this.zones).sort().forEach(zone => {
            const option = document.createElement('div');
            option.className = 'regional-option';
            option.textContent = `${zone} Zone`;
            option.dataset.value = `${zone} Zone`;
            option.dataset.type = 'zone';
            
            option.addEventListener('click', () => {
                this.selectFromDropdown(zone, 'zone');
            });
            
            dropdown.appendChild(option);
            this.selectorMapping[`${zone} Zone`] = 'zone';
            this.selectorMapping[zone] = 'zone'; // Also allow just zone name
        });
    },
    
    /**
     * Render the India SVG map
     * Loads geographically accurate SVG from CDN and transforms it
     */
    async renderMap() {
        const container = document.getElementById('indiaSvgMap');
        if (!container) return;
        
        // Show loading state
        container.innerHTML = `
            <div class="map-loading">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading map...</p>
            </div>
        `;
        
        try {
            // Fetch the SVG from local file (downloaded from CDN)
            const svgContent = await this.fetchAndTransformSVG();
            container.innerHTML = svgContent;
            
            // Add interactivity
            this.addMapInteractivity();
            
            // Apply initial colors
            this.updateMapColors();
        } catch (error) {
            console.error('Error loading India map:', error);
            container.innerHTML = `
                <div class="map-loading">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Failed to load map</p>
                </div>
            `;
        }
    },
    
    /**
     * Fetch SVG from local file and transform it for our use
     * The SVG was downloaded from https://unpkg.com/@svg-maps/india@1.0.1/india.svg
     */
    async fetchAndTransformSVG() {
        const LOCAL_URL = 'data/india-svg-source.svg';
        
        const response = await fetch(LOCAL_URL);
        if (!response.ok) throw new Error('Failed to load SVG map');
        const svgText = await response.text();
        
        // Parse and transform the SVG
        const parser = new DOMParser();
        const svgDoc = parser.parseFromString(svgText, 'image/svg+xml');
        const originalSvg = svgDoc.querySelector('svg');
        
        if (!originalSvg) throw new Error('Invalid SVG');
        
        // State ID mapping (original short IDs to IN-XX format)
        const idMap = {
            'an': 'IN-AN', 'ap': 'IN-AP', 'ar': 'IN-AR', 'as': 'IN-AS',
            'br': 'IN-BR', 'ch': 'IN-CH', 'ct': 'IN-CT', 'dn': 'IN-DN',
            'dd': 'IN-DN', 'dl': 'IN-DL', 'ga': 'IN-GA', 'gj': 'IN-GJ',
            'hr': 'IN-HR', 'hp': 'IN-HP', 'jk': 'IN-JK', 'jh': 'IN-JH',
            'ka': 'IN-KA', 'kl': 'IN-KL', 'ld': 'IN-LD', 'mp': 'IN-MP',
            'mh': 'IN-MH', 'mn': 'IN-MN', 'ml': 'IN-ML', 'mz': 'IN-MZ',
            'nl': 'IN-NL', 'or': 'IN-OR', 'py': 'IN-PY', 'pb': 'IN-PB',
            'rj': 'IN-RJ', 'sk': 'IN-SK', 'tn': 'IN-TN', 'tg': 'IN-TG',
            'tr': 'IN-TR', 'up': 'IN-UP', 'ut': 'IN-UT', 'wb': 'IN-WB'
        };
        
        // State name mapping (display names for data correlation)
        const nameMap = {
            'IN-AN': 'Andaman & Nic.', 'IN-AP': 'Andhra Pradesh', 'IN-AR': 'Arunachal Pr.',
            'IN-AS': 'Assam', 'IN-BR': 'Bihar', 'IN-CH': 'Chandigarh',
            'IN-CT': 'Chhattisgarh', 'IN-DN': 'D & NH / D & D', 'IN-DL': 'Delhi NCR',
            'IN-GA': 'Goa', 'IN-GJ': 'Gujarat', 'IN-HR': 'Haryana',
            'IN-HP': 'Himachal Pr.', 'IN-JK': 'J & K', 'IN-JH': 'Jharkhand',
            'IN-KA': 'Karnataka', 'IN-KL': 'Kerala', 'IN-LD': 'Lakshadweep',
            'IN-MP': 'Madhya Pradesh', 'IN-MH': 'Maharashtra', 'IN-MN': 'Manipur',
            'IN-ML': 'Meghalaya', 'IN-MZ': 'Mizoram', 'IN-NL': 'Nagaland',
            'IN-OR': 'Odisha', 'IN-PY': 'Puducherry', 'IN-PB': 'Punjab',
            'IN-RJ': 'Rajasthan', 'IN-SK': 'Sikkim', 'IN-TN': 'Tamil Nadu',
            'IN-TG': 'Telangana', 'IN-TR': 'Tripura', 'IN-UP': 'Uttar Pradesh',
            'IN-UT': 'Uttarakhand', 'IN-WB': 'West Bengal'
            // 'IN-LA': 'Ladakh' // Temporarily disabled - SVG path needs correction
        };
        
        // Build transformed paths
        let pathsHtml = '';
        const paths = originalSvg.querySelectorAll('path');
        
        paths.forEach(path => {
            const oldId = path.getAttribute('id');
            const newId = idMap[oldId] || `IN-${oldId.toUpperCase()}`;
            const stateName = nameMap[newId] || path.getAttribute('name') || oldId;
            const d = path.getAttribute('d');
            
            pathsHtml += `<path id="${newId}" class="state-path" data-state="${stateName}" d="${d}"/>\n`;
        });
        
        // NOTE: Ladakh temporarily disabled - SVG path needs correction
        // To re-enable, uncomment the code below and fix the path coordinates
        // Original Ladakh code (not in original SVG as it was created in 2019):
        // if (!pathsHtml.includes('IN-LA')) {
        //     pathsHtml += `<path id="IN-LA" class="state-path" data-state="Ladakh" d="M 252,22 L 275,15 L 300,8 L 328,5 L 355,12 L 378,25 L 385,42 L 380,58 L 368,68 L 350,72 L 330,68 L 310,72 L 290,68 L 270,58 L 258,48 L 255,35 Z"/>\n`;
        // }
        
        // Create the final SVG with proper styling
        return `
        <svg viewBox="0 0 612 696" class="india-map-svg" id="indiaMapSvg" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
            <defs>
                <style>
                    .state-path { 
                        fill: #e8e8e8; 
                        stroke: #ffffff; 
                        stroke-width: 0.5; 
                        cursor: pointer; 
                        transition: all 0.2s ease;
                    }
                    .state-path:hover { 
                        stroke: #374151; 
                        stroke-width: 1; 
                        filter: brightness(0.95);
                    }
                    .state-path.selected { 
                        stroke: #1a56db; 
                        stroke-width: 1.5;
                        filter: drop-shadow(0 0 3px rgba(26,86,219,0.4));
                    }
                </style>
            </defs>
            
            <g id="india-states">
                ${pathsHtml}
            </g>
        </svg>`;
    },
    
    // NOTE: Old generateIndiaSVG() and buildMapPaths() functions removed.
    // Map now loads from data/india-svg-source.svg via fetchAndTransformSVG()
    
    /**
     * Add interactivity to map states
     */
    addMapInteractivity() {
        const states = document.querySelectorAll('.state-path, .ut-marker');
        
        states.forEach(state => {
            const stateName = state.dataset.state;
            
            // Mouse enter - show tooltip
            state.addEventListener('mouseenter', (e) => {
                this.showTooltip(stateName, e);
            });
            
            // Mouse leave - hide tooltip
            state.addEventListener('mouseleave', () => {
                this.hideTooltip();
            });
            
            // Click - select state
            state.addEventListener('click', () => {
                this.selectState(stateName);
            });
        });
    },
    
    /**
     * Show tooltip on hover
     */
    showTooltip(stateName, event) {
        const data = this.getStateData(stateName);
        if (!data) return;
        
        const tooltip = document.createElement('div');
        tooltip.className = 'regional-tooltip';
        tooltip.innerHTML = `
            <div class="tooltip-title">${stateName}</div>
            <div class="tooltip-zone">${data.zone} Zone</div>
            <div class="tooltip-metrics">
                <span>Share: ${data.market_share.toFixed(2)}%</span>
                <span>Growth: ${data.growth_trend}%</span>
            </div>
        `;
        tooltip.id = 'regionalTooltip';
        
        document.body.appendChild(tooltip);
        
        // Position tooltip
        const rect = event.target.getBoundingClientRect();
        tooltip.style.left = `${rect.left + rect.width / 2}px`;
        tooltip.style.top = `${rect.top - 10}px`;
    },
    
    /**
     * Hide tooltip
     */
    hideTooltip() {
        const tooltip = document.getElementById('regionalTooltip');
        if (tooltip) tooltip.remove();
    },
    
    /**
     * Get data for a specific state
     */
    getStateData(stateName) {
        return this.insightsData.find(d => d.state_ut === stateName);
    },
    
    /**
     * Select a state by name (from dropdown)
     */
    selectStateByName(stateName) {
        // Use the existing selectState method
        this.selectState(stateName);
        
        // Update dropdown to match selection
        const selector = document.getElementById('regionalSelector');
        if (selector) {
            selector.value = stateName;
            selector.classList.add('has-value');
        }
    },
    
    /**
     * Select a state and show details
     */
    selectState(stateName) {
        // Remove previous selection
        document.querySelectorAll('.state-path.selected, .ut-marker.selected').forEach(el => {
            el.classList.remove('selected');
        });
        
        // Add selection to new state
        const stateId = this.stateIdMap[stateName];
        if (stateId) {
            const stateEl = document.getElementById(stateId);
            if (stateEl) stateEl.classList.add('selected');
        }
        
        this.selectedState = stateName;
        this.selectedZone = null;
        
        // Switch to State view if currently in Zone view
        if (this.currentView !== 'state') {
            this.currentView = 'state';
            // Update toggle buttons
            document.querySelectorAll('.regional-view-toggle .toggle-btn').forEach(btn => {
                btn.classList.remove('active');
                if (btn.dataset.view === 'state') {
                    btn.classList.add('active');
                }
            });
        }
        
        // Update insights panel
        this.showStateDetails(stateName);
        
        // Update dropdown to match selection (if not already set)
        const selector = document.getElementById('regionalSelector');
        if (selector && selector.value !== stateName) {
            selector.value = stateName;
            selector.classList.add('has-value');
        }
    },
    
    /**
     * Show state details in the insights panel
     */
    showStateDetails(stateName) {
        const data = this.getStateData(stateName);
        
        // Hide placeholder and zone card
        const placeholder = document.querySelector('.regional-insight-placeholder');
        const zoneCard = document.getElementById('zoneSummaryCard');
        const stateCard = document.getElementById('stateDetailsCard');
        
        if (placeholder) placeholder.style.display = 'none';
        if (zoneCard) zoneCard.style.display = 'none';
        if (stateCard) stateCard.style.display = 'block';
        
        if (!data) {
            // Show no data message
            document.getElementById('stateNameTitle').textContent = stateName;
            document.getElementById('stateZoneBadge').textContent = '--';
            document.getElementById('stateMarketShare').textContent = 'No data';
            document.getElementById('stateGrowthTrend').textContent = '--';
            document.getElementById('stateKeyDriver').textContent = 'No data available for this state.';
            document.getElementById('stateDominantOpportunity').textContent = '--';
            document.getElementById('stateStrategicSummary').textContent = '--';
            return;
        }
        
        // Populate state details
        document.getElementById('stateNameTitle').textContent = data.state_ut;
        document.getElementById('stateZoneBadge').textContent = data.zone;
        document.getElementById('stateZoneBadge').className = `zone-badge zone-${data.zone.toLowerCase()}`;
        document.getElementById('stateMarketShare').textContent = `${data.market_share.toFixed(2)}%`;
        document.getElementById('stateGrowthTrend').textContent = `+${data.growth_trend}%`;
        document.getElementById('stateKeyDriver').textContent = data.key_driver || '--';
        document.getElementById('stateDominantOpportunity').textContent = data.dominant_opportunity || '--';
        document.getElementById('stateStrategicSummary').textContent = data.strategic_summary || '--';
        
        // Update range info
        const rangeInfo = document.getElementById('regionalInsightsRange');
        if (rangeInfo) {
            rangeInfo.textContent = `${data.state_ut} • ${data.zone} Zone • ${data.market_share_type || 'Actual'}`;
        }
    },
    
    /**
     * Show zone details
     */
    showZoneDetails(zoneName) {
        const zoneStates = this.insightsData.filter(d => d.zone === zoneName);
        
        // Hide placeholder and state card
        const placeholder = document.querySelector('.regional-insight-placeholder');
        const stateCard = document.getElementById('stateDetailsCard');
        const zoneCard = document.getElementById('zoneSummaryCard');
        
        if (placeholder) placeholder.style.display = 'none';
        if (stateCard) stateCard.style.display = 'none';
        if (zoneCard) zoneCard.style.display = 'block';
        
        if (zoneStates.length === 0) {
            document.getElementById('zoneNameTitle').textContent = `${zoneName} Zone`;
            document.getElementById('zoneStatesCount').textContent = '0 states';
            document.getElementById('zoneTotalShare').textContent = 'No data';
            document.getElementById('zoneAvgGrowth').textContent = '--';
            document.getElementById('zoneStatesList').innerHTML = '<span class="no-data">No data available</span>';
            return;
        }
        
        // Calculate zone metrics
        const totalShare = zoneStates.reduce((sum, s) => sum + (s.market_share || 0), 0);
        const avgGrowth = zoneStates.reduce((sum, s) => sum + (s.growth_trend || 0), 0) / zoneStates.length;
        
        // Populate zone details
        document.getElementById('zoneNameTitle').textContent = `${zoneName} Zone`;
        document.getElementById('zoneStatesCount').textContent = `${zoneStates.length} states`;
        document.getElementById('zoneTotalShare').textContent = `${totalShare.toFixed(2)}%`;
        document.getElementById('zoneAvgGrowth').textContent = `+${avgGrowth.toFixed(1)}%`;
        
        // Populate states list
        const statesList = document.getElementById('zoneStatesList');
        statesList.innerHTML = zoneStates
            .sort((a, b) => (b.market_share || 0) - (a.market_share || 0))
            .map(s => `
                <span class="state-chip" data-state="${s.state_ut}">
                    ${s.state_ut}
                    <small>${s.market_share ? s.market_share.toFixed(1) + '%' : '--'}</small>
                </span>
            `).join('');
        
        // Add click handlers to state chips
        statesList.querySelectorAll('.state-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                this.selectState(chip.dataset.state);
            });
        });
        
        // Update range info
        const rangeInfo = document.getElementById('regionalInsightsRange');
        if (rangeInfo) {
            rangeInfo.textContent = `${zoneName} Zone • ${zoneStates.length} States/UTs`;
        }
    },
    
    /**
     * Update map colors based on current metric
     */
    updateMapColors() {
        if (this.insightsData.length === 0) return;
        
        const metric = this.currentMetric;
        const isMarketShare = metric === 'market_share';
        
        // Get min/max values for color scaling
        const values = this.insightsData.map(d => isMarketShare ? d.market_share : d.growth_trend);
        const minVal = Math.min(...values);
        const maxVal = Math.max(...values);
        
        // Update each state
        this.insightsData.forEach(data => {
            const stateId = this.stateIdMap[data.state_ut];
            if (!stateId) return;
            
            const stateEl = document.getElementById(stateId);
            if (!stateEl) return;
            
            const value = isMarketShare ? data.market_share : data.growth_trend;
            const color = this.getColorForValue(value, minVal, maxVal, isMarketShare);
            stateEl.style.fill = color;
        });
        
        // Update legend
        this.updateLegend(isMarketShare);
    },
    
    /**
     * Get color for a value in the range
     */
    getColorForValue(value, min, max, isMarketShare) {
        const range = max - min;
        const normalized = range > 0 ? (value - min) / range : 0.5;
        
        if (isMarketShare) {
            // Blue gradient for market share
            const r = Math.round(219 - (normalized * 186)); // 219 -> 33
            const g = Math.round(234 - (normalized * 149)); // 234 -> 85
            const b = Math.round(254 - (normalized * 116)); // 254 -> 138
            return `rgb(${r}, ${g}, ${b})`;
        } else {
            // Green gradient for growth
            const r = Math.round(220 - (normalized * 200)); // 220 -> 20
            const g = Math.round(252 - (normalized * 129)); // 252 -> 123
            const b = Math.round(231 - (normalized * 176)); // 231 -> 55
            return `rgb(${r}, ${g}, ${b})`;
        }
    },
    
    /**
     * Update legend based on current metric
     */
    updateLegend(isMarketShare) {
        const legend = document.getElementById('regionalMapLegend');
        if (!legend) return;
        
        const title = legend.querySelector('.legend-title');
        const gradientBar = legend.querySelector('.gradient-bar');
        
        if (title) {
            title.textContent = isMarketShare ? 'Market Share' : 'Growth Trend';
        }
        
        if (gradientBar) {
            gradientBar.className = `gradient-bar ${isMarketShare ? 'market-share-gradient' : 'growth-gradient'}`;
        }
    },
    
    /**
     * Attach event listeners for view/metric toggles
     * Only called once during first initialization
     */
    attachEventListeners() {
        // Prevent attaching listeners multiple times
        if (this._listenersAttached) {
            console.log('Event listeners already attached, skipping');
            return;
        }
        
        console.log('Attaching Regional Insights event listeners');
        
        // View toggle (State/Zone)
        document.querySelectorAll('.regional-view-toggle .toggle-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.regional-view-toggle .toggle-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                this.currentView = btn.dataset.view;
                this.updateViewMode();
            });
        });
        
        // Metric toggle (Market Share/Growth)
        document.querySelectorAll('.regional-metric-toggle .toggle-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.regional-metric-toggle .toggle-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                this.currentMetric = btn.dataset.metric;
                this.updateMapColors();
            });
        });
        
        // State/Zone search selector with custom dropdown
        const selector = document.getElementById('regionalSelector');
        const dropdown = document.getElementById('regionalDropdown');
        const dropdownIcon = document.querySelector('.regional-dropdown-icon');
        
        if (selector && dropdown) {
            // Toggle dropdown on icon click
            if (dropdownIcon) {
                dropdownIcon.addEventListener('click', (e) => {
                    e.stopPropagation();
                    dropdown.classList.toggle('hidden');
                });
            }
            
            // Filter dropdown on search input
            selector.addEventListener('input', (e) => {
                const searchTerm = e.target.value.toLowerCase();
                this.filterRegionalDropdown(searchTerm);
                if (dropdown.classList.contains('hidden')) {
                    dropdown.classList.remove('hidden');
                }
            });
            
            // Focus behavior - show dropdown
            selector.addEventListener('focus', () => {
                dropdown.classList.remove('hidden');
            });
            
            // Close dropdown when clicking outside
            document.addEventListener('click', (e) => {
                if (!selector.contains(e.target) && !dropdown.contains(e.target) && !dropdownIcon?.contains(e.target)) {
                    dropdown.classList.add('hidden');
                }
            });
        }
        
        // Zone back arrow - return to zone selector view
        const zoneBackArrow = document.getElementById('zoneBackArrow');
        if (zoneBackArrow) {
            zoneBackArrow.addEventListener('click', () => {
                this.showZoneSelector();
            });
        }
        
        // Mark listeners as attached
        this._listenersAttached = true;
        console.log('Regional Insights event listeners attached successfully');
    },
    
    /**
     * Select from dropdown
     */
    selectFromDropdown(value, type) {
        const selector = document.getElementById('regionalSelector');
        const dropdown = document.getElementById('regionalDropdown');
        
        if (type === 'state') {
            // Update input
            selector.value = value;
            selector.classList.add('has-value');
            
            // Switch to state view if not already
            if (this.currentView !== 'state') {
                document.querySelector('.regional-view-toggle .toggle-btn[data-view="state"]').click();
            }
            // Select the state
            this.selectStateByName(value);
        } else if (type === 'zone') {
            // Update input with "Zone" suffix
            selector.value = `${value} Zone`;
            selector.classList.add('has-value');
            
            // Switch to zone view if not already
            if (this.currentView !== 'zone') {
                document.querySelector('.regional-view-toggle .toggle-btn[data-view="zone"]').click();
            }
            // Select the zone
            this.selectZone(value);
        }
        
        // Close dropdown
        dropdown.classList.add('hidden');
    },
    
    /**
     * Filter regional dropdown based on search term
     */
    filterRegionalDropdown(searchTerm) {
        const options = document.querySelectorAll('.regional-option');
        
        options.forEach(option => {
            // Skip zone group headers
            if (option.classList.contains('zone-group')) {
                option.style.display = 'block';
                return;
            }
            
            const optionText = option.textContent.toLowerCase();
            if (optionText.includes(searchTerm)) {
                option.style.display = 'block';
            } else {
                option.style.display = 'none';
            }
        });
    },
    
    /**
     * Update view mode (state vs zone)
     */
    updateViewMode() {
        // Reset dropdown selection when switching views
        const selector = document.getElementById('regionalSelector');
        if (selector) {
            selector.value = '';
        }
        
        if (this.currentView === 'zone') {
            // Reset selection and show zone prompt
            this.selectedState = null;
            document.querySelectorAll('.state-path.selected, .ut-marker.selected').forEach(el => {
                el.classList.remove('selected');
            });
            
            // Show zone selection prompt
            const placeholder = document.querySelector('.regional-insight-placeholder');
            const stateCard = document.getElementById('stateDetailsCard');
            const zoneCard = document.getElementById('zoneSummaryCard');
            
            if (placeholder) {
                placeholder.innerHTML = `
                    <i class="fas fa-layer-group"></i>
                    <p>Select a zone to view aggregated insights</p>
                    <div class="zone-buttons">
                        ${Object.keys(this.zones).map(zone => `
                            <button class="zone-select-btn" data-zone="${zone}">${zone}</button>
                        `).join('')}
                    </div>
                `;
                placeholder.style.display = 'block';
                
                // Add zone button handlers
                placeholder.querySelectorAll('.zone-select-btn').forEach(btn => {
                    btn.addEventListener('click', () => {
                        this.selectZone(btn.dataset.zone);
                    });
                });
            }
            if (stateCard) stateCard.style.display = 'none';
            if (zoneCard) zoneCard.style.display = 'none';
            
            // Update range info
            const rangeInfo = document.getElementById('regionalInsightsRange');
            if (rangeInfo) {
                rangeInfo.textContent = 'Select a zone to view aggregated insights';
            }
        } else {
            // State view - reset to initial state
            const placeholder = document.querySelector('.regional-insight-placeholder');
            if (placeholder) {
                placeholder.innerHTML = `
                    <i class="fas fa-hand-pointer"></i>
                    <p>Click on a state to view detailed insights</p>
                    <p class="hint">Hover over states to preview market data</p>
                `;
                placeholder.style.display = 'block';
            }
            
            const stateCard = document.getElementById('stateDetailsCard');
            const zoneCard = document.getElementById('zoneSummaryCard');
            if (stateCard) stateCard.style.display = 'none';
            if (zoneCard) zoneCard.style.display = 'none';
            
            // Update range info
            const rangeInfo = document.getElementById('regionalInsightsRange');
            if (rangeInfo) {
                rangeInfo.textContent = 'Select a state or zone to view insights';
            }
        }
    },
    
    /**
     * Select a zone
     */
    selectZone(zoneName) {
        this.selectedZone = zoneName;
        this.selectedState = null;
        
        // Update dropdown to match selection
        const selector = document.getElementById('regionalSelector');
        if (selector && selector.value !== zoneName) {
            selector.value = `${zoneName} Zone`;
            selector.classList.add('has-value');
        }
        
        // Highlight zone states
        document.querySelectorAll('.state-path, .ut-marker').forEach(el => {
            el.classList.remove('selected');
        });
        
        const zoneStates = this.zones[zoneName] || [];
        zoneStates.forEach(stateName => {
            const stateId = this.stateIdMap[stateName];
            if (stateId) {
                const stateEl = document.getElementById(stateId);
                if (stateEl) stateEl.classList.add('selected');
            }
        });
        
        // Show zone details
        this.showZoneDetails(zoneName);
    },
    
    /**
     * Show zone selector (back from zone details)
     */
    showZoneSelector() {
        // Clear selected zone
        this.selectedZone = null;
        
        // Clear selector input
        const selector = document.getElementById('regionalSelector');
        if (selector) {
            selector.value = '';
            selector.classList.remove('has-value');
        }
        
        // Remove all state selections on map
        document.querySelectorAll('.state-path.selected, .ut-marker.selected').forEach(el => {
            el.classList.remove('selected');
        });
        
        // Show zone selector with buttons
        const placeholder = document.querySelector('.regional-insight-placeholder');
        const zoneCard = document.getElementById('zoneSummaryCard');
        const stateCard = document.getElementById('stateDetailsCard');
        
        if (placeholder) {
            placeholder.innerHTML = `
                <i class="fas fa-layer-group"></i>
                <p>Select a zone to view aggregated insights</p>
                <div class="zone-buttons">
                    ${Object.keys(this.zones).map(zone => `
                        <button class="zone-select-btn" data-zone="${zone}">${zone}</button>
                    `).join('')}
                </div>
            `;
            placeholder.style.display = 'block';
            
            // Add zone button handlers
            placeholder.querySelectorAll('.zone-select-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.selectZone(btn.dataset.zone);
                });
            });
        }
        
        if (zoneCard) zoneCard.style.display = 'none';
        if (stateCard) stateCard.style.display = 'none';
    },
    
    /**
     * Refresh data for a new therapy area
     */
    async refresh(therapyArea) {
        this.therapyArea = therapyArea;
        this.selectedState = null;
        this.selectedZone = null;
        
        // Clear selector input
        const selector = document.getElementById('regionalSelector');
        if (selector) {
            selector.value = '';
            selector.classList.remove('has-value');
        }
        
        await this.loadData(therapyArea);
        
        // Reset view
        this.updateViewMode();
    }
};

// Export for global access
window.RegionalInsights = RegionalInsights;
