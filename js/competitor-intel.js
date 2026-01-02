/**
 * Competitor Intelligence Module
 * Market Monitoring App - Competitor Intel Dashboard
 * 
 * Provides interactive competitive analysis dashboards including:
 * - Market Landscape Overview
 * - Company Leaderboard
 * - Company Deep Dive
 * - Sub-segment Analysis
 * - Competitor Moves
 */

const CompetitorIntel = (function() {
    'use strict';

    // Module state
    let state = {
        currentTherapyArea: null,
        currentView: 'leaderboard',
        selectedCompany: null,
        highlightedCompany: null,
        sortColumn: 'rank',
        sortDirection: 'asc',
        data: null,
        charts: {},
        isLoading: false
    };

    // Color palette for companies (consistent across charts)
    const companyColors = [
        '#818cf8', '#a78bfa', '#60a5fa', '#22d3ee', '#34d399',
        '#fbbf24', '#f87171', '#f472b6', '#fb923c', '#60a5fa',
        '#818cf8', '#a78bfa', '#60a5fa', '#22d3ee', '#34d399',
        '#fbbf24', '#f87171', '#f472b6', '#fb923c', '#60a5fa'
    ];

    // Chart instances
    let marketShareChart = null;
    let positionMatrixChart = null;
    let growthTrendChart = null;
    let portfolioChart = null;
    let subsegmentChart = null;

    /**
     * Initialize the Competitor Intel module
     */
    function init() {
        console.log('[CompetitorIntel] Initializing module...');
        
        // Bind event listeners
        bindEvents();
        
        // Don't auto-load data - let the tab click handler trigger it
        // Data will be loaded when user clicks on Competitor Intel tab
        console.log('[CompetitorIntel] Module initialized, waiting for tab activation...');
    }

    /**
     * Bind DOM event listeners
     */
    function bindEvents() {
        // View navigation buttons
        document.querySelectorAll('.competitor-view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = e.currentTarget.dataset.view;
                switchView(view);
            });
        });

        // Filter changes - REMOVED: Global filters bar no longer exists
        // Period, Segment, and Highlight selectors have been removed from UI

        // Table sorting
        document.querySelectorAll('.leaderboard-table th[data-sort]').forEach(th => {
            th.addEventListener('click', (e) => {
                const column = e.currentTarget.dataset.sort;
                sortTable(column);
            });
        });

        // Deep dive close button
        const closeBtn = document.getElementById('closeDeepDive');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                closeDeepDive();
            });
        }
    }

    /**
     * Load competitor data for a therapy area
     */
    async function loadData(therapyArea) {
        if (state.isLoading) return;
        
        state.isLoading = true;
        state.currentTherapyArea = therapyArea;
        
        console.log(`[CompetitorIntel] Loading data for: ${therapyArea}`);
        showLoading();

        try {
            // Fetch from API
            const response = await fetch(`tables/competitor_intel?limit=1000`);
            let result = { data: [] };
            
            if (response.ok) {
                result = await response.json();
                // Filter by therapy area
                result.data = (result.data || []).filter(item => 
                    item.therapy_area && item.therapy_area.toLowerCase() === therapyArea.toLowerCase()
                );
            }

            if (result.data && result.data.length > 0) {
                // Parse the data structure
                state.data = parseCompetitorData(result.data);
                console.log('[CompetitorIntel] Data loaded:', state.data);
                renderDashboard();
            } else {
                // Try to load sample data
                console.log('[CompetitorIntel] No API data, loading sample data...');
                await loadSampleData(therapyArea);
            }
        } catch (error) {
            console.error('[CompetitorIntel] Error loading data:', error);
            await loadSampleData(therapyArea);
        } finally {
            state.isLoading = false;
        }
    }

    /**
     * Load sample data for demonstration
     */
    async function loadSampleData(therapyArea) {
        console.log(`[CompetitorIntel] Attempting to load sample data for: "${therapyArea}"`);
        
        // Check if sample data exists for this therapy area
        const sampleData = getSampleData(therapyArea);
        
        if (sampleData) {
            state.data = sampleData;
            console.log('[CompetitorIntel] Sample data loaded successfully:', {
                companies: sampleData.companies?.length || 0,
                subsegments: sampleData.subsegments?.length || 0,
                products: sampleData.products?.length || 0
            });
            renderDashboard();
        } else {
            console.log('[CompetitorIntel] No sample data available for this therapy area');
            showEmptyState();
        }
    }

    /**
     * Parse raw API data into structured format
     */
    function parseCompetitorData(rawData) {
        const parsed = {
            marketOverview: {},
            companies: [],
            products: [],
            subsegments: [],
            strategicMoves: [],
            insights: []
        };

        rawData.forEach(item => {
            const category = item.category || 'unknown';
            const data = typeof item.data === 'string' ? JSON.parse(item.data) : item.data;

            switch(category) {
                case 'market_overview':
                    parsed.marketOverview = data;
                    break;
                case 'companies':
                    parsed.companies = data;
                    break;
                case 'products':
                    parsed.products = data;
                    break;
                case 'subsegments':
                    parsed.subsegments = data;
                    break;
                case 'strategic_moves':
                    parsed.strategicMoves = data;
                    break;
                case 'insights':
                    parsed.insights = data;
                    break;
            }
        });

        return parsed;
    }

    /**
     * Get sample data for demonstration
     */
    function getSampleData(therapyArea) {
        // Return sample data for Cardiology
        if (therapyArea.toLowerCase().includes('cardio') || therapyArea.toLowerCase().includes('cardiac')) {
            return getCardiologySampleData();
        }
        return null;
    }

    /**
     * Sample data for Cardiology market
     */
    function getCardiologySampleData() {
        return {
            marketOverview: {
                totalMarketSize: 28450,
                totalMarketSizeUnit: 'Cr',
                yoyGrowth: 12.8,
                marketGrowthVsIPM: 4.2,
                chronicShare: 78.5,
                acuteShare: 21.5,
                topCompaniesCount: 15,
                period: 'MAT Nov 2025'
            },
            companies: [
                { rank: 1, name: 'USV Private Limited', code: 'USV', marketShare: 8.2, matValue: 2333, yoyGrowth: 14.5, shareChange: 45, classification: 'Leader', hq: 'Mumbai', cardiologyFocus: 42 },
                { rank: 2, name: 'Cipla Ltd', code: 'CIPLA', marketShare: 7.8, matValue: 2219, yoyGrowth: 11.2, shareChange: 22, classification: 'Leader', hq: 'Mumbai', cardiologyFocus: 28 },
                { rank: 3, name: 'Sun Pharmaceutical', code: 'SUNP', marketShare: 7.1, matValue: 2020, yoyGrowth: 9.8, shareChange: -15, classification: 'Leader', hq: 'Mumbai', cardiologyFocus: 22 },
                { rank: 4, name: 'Lupin Ltd', code: 'LUPIN', marketShare: 6.4, matValue: 1821, yoyGrowth: 15.8, shareChange: 68, classification: 'Challenger', hq: 'Mumbai', cardiologyFocus: 31 },
                { rank: 5, name: 'Torrent Pharma', code: 'TORNT', marketShare: 5.9, matValue: 1679, yoyGrowth: 18.2, shareChange: 95, classification: 'Challenger', hq: 'Ahmedabad', cardiologyFocus: 38 },
                { rank: 6, name: 'Mankind Pharma', code: 'MNKD', marketShare: 5.2, matValue: 1479, yoyGrowth: 22.4, shareChange: 142, classification: 'Fast Mover', hq: 'Delhi', cardiologyFocus: 18 },
                { rank: 7, name: 'Zydus Lifesciences', code: 'ZYDUS', marketShare: 4.8, matValue: 1366, yoyGrowth: 13.6, shareChange: 38, classification: 'Challenger', hq: 'Ahmedabad', cardiologyFocus: 24 },
                { rank: 8, name: 'Dr. Reddy\'s Labs', code: 'DRRD', marketShare: 4.5, matValue: 1280, yoyGrowth: 8.4, shareChange: -28, classification: 'Established', hq: 'Hyderabad', cardiologyFocus: 19 },
                { rank: 9, name: 'Alkem Laboratories', code: 'ALKEM', marketShare: 4.1, matValue: 1166, yoyGrowth: 16.9, shareChange: 72, classification: 'Challenger', hq: 'Mumbai', cardiologyFocus: 21 },
                { rank: 10, name: 'Glenmark Pharma', code: 'GLEN', marketShare: 3.8, matValue: 1081, yoyGrowth: 7.2, shareChange: -42, classification: 'Established', hq: 'Mumbai', cardiologyFocus: 26 },
                { rank: 11, name: 'Intas Pharma', code: 'INTAS', marketShare: 3.5, matValue: 996, yoyGrowth: 19.8, shareChange: 88, classification: 'Fast Mover', hq: 'Ahmedabad', cardiologyFocus: 29 },
                { rank: 12, name: 'Abbott India', code: 'ABOT', marketShare: 3.2, matValue: 910, yoyGrowth: 6.8, shareChange: -55, classification: 'Multinational', hq: 'Mumbai', cardiologyFocus: 15 },
                { rank: 13, name: 'Ipca Laboratories', code: 'IPCA', marketShare: 2.9, matValue: 825, yoyGrowth: 12.4, shareChange: 18, classification: 'Niche', hq: 'Mumbai', cardiologyFocus: 33 },
                { rank: 14, name: 'Ajanta Pharma', code: 'AJNT', marketShare: 2.6, matValue: 740, yoyGrowth: 21.5, shareChange: 105, classification: 'Fast Mover', hq: 'Mumbai', cardiologyFocus: 35 },
                { rank: 15, name: 'Macleods Pharma', code: 'MACLP', marketShare: 2.4, matValue: 683, yoyGrowth: 14.2, shareChange: 32, classification: 'Niche', hq: 'Mumbai', cardiologyFocus: 22 }
            ],
            subsegments: [
                { name: 'Anti-Hypertensives', marketSize: 9850, growth: 14.2, topCompany: 'USV Private Limited', topCompanyShare: 12.4 },
                { name: 'Lipid Modulators', marketSize: 6420, growth: 16.8, topCompany: 'Torrent Pharma', topCompanyShare: 11.8 },
                { name: 'Anti-Diabetics (Cardiac)', marketSize: 4890, growth: 18.5, topCompany: 'Mankind Pharma', topCompanyShare: 9.2 },
                { name: 'Anti-Platelet/Coagulants', marketSize: 3250, growth: 11.4, topCompany: 'Cipla Ltd', topCompanyShare: 14.6 },
                { name: 'Cardiac Glycosides', marketSize: 1840, growth: 5.2, topCompany: 'Sun Pharmaceutical', topCompanyShare: 18.2 },
                { name: 'Anti-Arrhythmics', marketSize: 1420, growth: 8.9, topCompany: 'Lupin Ltd', topCompanyShare: 15.4 },
                { name: 'Vasodilators', marketSize: 780, growth: 7.6, topCompany: 'Zydus Lifesciences', topCompanyShare: 13.8 }
            ],
            products: [
                { rank: 1, name: 'Telma', company: 'Glenmark Pharma', molecule: 'Telmisartan', segment: 'Anti-Hypertensives', revenue: 485, growth: 8.2 },
                { rank: 2, name: 'Aztor', company: 'USV Private Limited', molecule: 'Atorvastatin', segment: 'Lipid Modulators', revenue: 412, growth: 12.4 },
                { rank: 3, name: 'Telmikind', company: 'Mankind Pharma', molecule: 'Telmisartan', segment: 'Anti-Hypertensives', revenue: 389, growth: 24.6 },
                { rank: 4, name: 'Storvas', company: 'Sun Pharmaceutical', molecule: 'Atorvastatin', segment: 'Lipid Modulators', revenue: 356, growth: 6.8 },
                { rank: 5, name: 'Clopitab', company: 'Lupin Ltd', molecule: 'Clopidogrel', segment: 'Anti-Platelet', revenue: 328, growth: 15.2 },
                { rank: 6, name: 'Telmisartan-H', company: 'Cipla Ltd', molecule: 'Telmisartan+HCTZ', segment: 'Anti-Hypertensives', revenue: 312, growth: 11.8 },
                { rank: 7, name: 'Rosuvas', company: 'Torrent Pharma', molecule: 'Rosuvastatin', segment: 'Lipid Modulators', revenue: 298, growth: 19.4 },
                { rank: 8, name: 'Metolar', company: 'Cipla Ltd', molecule: 'Metoprolol', segment: 'Anti-Hypertensives', revenue: 276, growth: 7.2 },
                { rank: 9, name: 'Ecosprin', company: 'USV Private Limited', molecule: 'Aspirin', segment: 'Anti-Platelet', revenue: 264, growth: 4.8 },
                { rank: 10, name: 'Cardace', company: 'Sanofi India', molecule: 'Ramipril', segment: 'Anti-Hypertensives', revenue: 248, growth: -2.4 }
            ],
            strategicMoves: [
                { company: 'Mankind Pharma', type: 'Launch', date: 'Oct 2025', title: 'Launched Rosumankind Plus', description: 'New FDC combining Rosuvastatin + Aspirin for comprehensive cardiac care', impact: 'High' },
                { company: 'Torrent Pharma', type: 'Acquisition', date: 'Sep 2025', title: 'Acquired Curatio Healthcare cardiac portfolio', description: 'Strengthened presence in niche cardiac segments with 12 brands', impact: 'High' },
                { company: 'USV Private Limited', type: 'Partnership', date: 'Aug 2025', title: 'R&D collaboration with Korean biotech', description: 'Developing novel anti-hypertensive with improved patient compliance', impact: 'Medium' },
                { company: 'Lupin Ltd', type: 'Launch', date: 'Nov 2025', title: 'Expanded Clopidogrel range', description: 'Launched 3 new SKUs targeting Tier-2/3 markets', impact: 'Medium' },
                { company: 'Sun Pharmaceutical', type: 'Regulatory', date: 'Oct 2025', title: 'DCGI approval for novel statin', description: 'First-to-market approval for combination statin therapy', impact: 'High' }
            ],
            insights: [
                { type: 'key-takeaway', title: 'Chronic dominance accelerating', description: 'Chronic cardiac therapies now account for 78.5% of the market, up from 72% in 2023. This structural shift favors companies with strong chronic portfolios.', company: null },
                { type: 'key-takeaway', title: 'FDC combinations driving growth', description: 'Fixed Dose Combinations are growing at 2.3x the rate of single-molecule products, indicating physician preference for simplified regimens.', company: null },
                { type: 'opportunity', title: 'Tier-2/3 market expansion', description: 'Tier-2 and Tier-3 cities showing 24% higher growth than metros. Early movers in distribution can capture significant share.', company: 'Mankind Pharma' },
                { type: 'opportunity', title: 'Diabetes-cardiac convergence', description: 'Growing evidence linking diabetes management to cardiac outcomes creates opportunity for cross-therapy positioning.', company: null },
                { type: 'threat', title: 'Price erosion in statins', description: 'Atorvastatin prices have declined 18% YoY due to intense competition. Monitor margin pressure.', company: 'Sun Pharmaceutical' },
                { type: 'threat', title: 'MNC re-entry signals', description: 'Abbott and Sanofi showing renewed focus on cardiac segment with new launches planned for 2026.', company: 'Abbott India' }
            ],
            heatmapData: {
                companies: ['USV', 'Cipla', 'Sun Pharma', 'Lupin', 'Torrent', 'Mankind', 'Zydus', 'Dr. Reddy\'s'],
                segments: ['Anti-HTN', 'Lipid Mod', 'Anti-Diabetic', 'Anti-Platelet', 'Cardiac Glyc', 'Anti-Arrhyth'],
                values: [
                    [18.2, 14.5, 8.2, 12.4, 4.2, 6.8],
                    [12.4, 8.2, 6.4, 22.6, 8.4, 5.2],
                    [8.6, 16.8, 4.2, 6.8, 24.2, 12.4],
                    [14.2, 6.4, 8.8, 18.4, 2.4, 22.6],
                    [6.8, 22.4, 12.2, 4.2, 6.8, 8.4],
                    [22.4, 4.2, 28.6, 8.2, 2.2, 4.6],
                    [8.4, 12.8, 14.2, 6.4, 8.8, 10.2],
                    [6.2, 8.4, 6.8, 12.2, 18.4, 8.2]
                ]
            }
        };
    }

    /**
     * Render the complete dashboard
     */
    function renderDashboard() {
        console.log('[CompetitorIntel] renderDashboard called, state.data:', state.data ? 'exists' : 'null');
        
        if (!state.data) {
            console.log('[CompetitorIntel] No data, showing empty state');
            showEmptyState();
            return;
        }

        console.log('[CompetitorIntel] Hiding loading, showing dashboard');
        hideLoading();
        
        // Populate filter dropdowns
        populateFilters();
        
        // Render based on current view
        console.log(`[CompetitorIntel] Rendering view: ${state.currentView}`);
        switch(state.currentView) {
            case 'overview':
                renderOverview();
                break;
            case 'leaderboard':
                renderLeaderboard();
                break;
            case 'subsegments':
                renderSubsegments();
                break;
            case 'insights':
                renderStrategicInsights();
                break;
            default:
                renderLeaderboard();
        }
        
        console.log('[CompetitorIntel] Dashboard rendered successfully');
    }

    /**
     * Switch between dashboard views
     */
    function switchView(view) {
        state.currentView = view;
        
        // Update nav buttons
        document.querySelectorAll('.competitor-view-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === view);
        });

        // Hide all view containers
        document.querySelectorAll('.competitor-view-container').forEach(container => {
            container.style.display = 'none';
        });

        // Show selected view
        const viewContainer = document.getElementById(`competitorView_${view}`);
        if (viewContainer) {
            viewContainer.style.display = 'block';
        }

        // Close any open deep dive
        closeDeepDive();

        // Render the view
        renderDashboard();
    }

    /**
     * Populate filter dropdowns - DISABLED: Filters removed from UI
     */
    function populateFilters() {
        // Filter dropdowns have been removed from the UI
        // This function is kept for backward compatibility but does nothing
    }

    /**
     * Render Market Overview
     */
    function renderOverview() {
        const data = state.data;
        if (!data.marketOverview) return;

        const overview = data.marketOverview;

        // KPI cards removed from UI - no longer updating
        // updateKPICard calls commented out as KPI cards have been removed

        // Render market share donut chart
        renderMarketShareChart();
    }

    /**
     * Update a KPI card
     */
    function updateKPICard(elementId, value, subtitle, change, changeLabel) {
        const card = document.getElementById(elementId);
        if (!card) return;

        const valueEl = card.querySelector('.kpi-value');
        const subtitleEl = card.querySelector('.kpi-subtitle');
        const changeEl = card.querySelector('.kpi-change');

        if (valueEl) valueEl.textContent = value;
        if (subtitleEl) subtitleEl.textContent = subtitle;
        
        if (changeEl && change !== null && change !== undefined) {
            const isPositive = change > 0;
            changeEl.className = `kpi-change ${isPositive ? 'positive' : change < 0 ? 'negative' : 'neutral'}`;
            changeEl.innerHTML = `
                <i class="fas fa-arrow-${isPositive ? 'up' : 'down'}"></i>
                ${Math.abs(change).toFixed(1)}% ${changeLabel || ''}
            `;
        } else if (changeEl) {
            changeEl.style.display = 'none';
        }
    }

    /**
     * Render Leaderboard View
     */
    function renderLeaderboard() {
        const data = state.data;
        if (!data.companies) return;

        // Render KPIs
        renderOverview();

        // Render leaderboard table
        renderLeaderboardTable(data.companies);

        // Render market share chart
        renderMarketShareChart();

        // Render growth leaders/laggards
        renderGrowthBars(data.companies);

        // Render position matrix
        renderPositionMatrix(data.companies);
    }

    /**
     * Render the leaderboard table
     */
    function renderLeaderboardTable(companies) {
        const tbody = document.getElementById('leaderboardTableBody');
        if (!tbody) return;

        // Sort companies
        const sorted = [...companies].sort((a, b) => {
            let aVal = a[state.sortColumn];
            let bVal = b[state.sortColumn];
            
            if (typeof aVal === 'string') {
                aVal = aVal.toLowerCase();
                bVal = bVal.toLowerCase();
            }
            
            if (state.sortDirection === 'asc') {
                return aVal > bVal ? 1 : -1;
            } else {
                return aVal < bVal ? 1 : -1;
            }
        });

        tbody.innerHTML = sorted.map((company, index) => {
            const isHighlighted = state.highlightedCompany === company.code;
            const rankBadgeClass = company.rank === 1 ? 'gold' : company.rank === 2 ? 'silver' : company.rank === 3 ? 'bronze' : 'default';
            const growthClass = company.yoyGrowth > 0 ? 'positive' : company.yoyGrowth < 0 ? 'negative' : 'neutral';
            const shareChangeClass = company.shareChange > 0 ? 'positive' : 'negative';
            const shareBarWidth = Math.min(Math.abs(company.shareChange) / 2, 100);

            return `
                <tr class="${isHighlighted ? 'highlighted' : ''}" data-company="${company.code}">
                    <td>
                        <div class="rank-cell">
                            <span class="rank-badge ${rankBadgeClass}">${company.rank}</span>
                            ${company.shareChange !== 0 ? `
                                <span class="rank-change ${company.shareChange > 0 ? 'up' : 'down'}">
                                    <i class="fas fa-caret-${company.shareChange > 0 ? 'up' : 'down'}"></i>
                                </span>
                            ` : ''}
                        </div>
                    </td>
                    <td>
                        <div class="company-cell">
                            <div class="company-logo" style="background: ${getCompanyColor(index)}20; color: ${getCompanyColor(index)}">
                                ${company.code.substring(0, 2)}
                            </div>
                            <div class="company-info">
                                <span class="company-name">${company.name}</span>
                                <span class="company-code">${company.code}</span>
                            </div>
                        </div>
                    </td>
                    <td class="value-cell">${company.marketShare.toFixed(1)}%</td>
                    <td class="value-cell currency">${formatNumber(company.matValue)} Cr</td>
                    <td>
                        <span class="growth-cell ${growthClass}">
                            <i class="fas fa-arrow-${company.yoyGrowth > 0 ? 'up' : 'down'}"></i>
                            ${Math.abs(company.yoyGrowth).toFixed(1)}%
                        </span>
                    </td>
                    <td>
                        <div class="share-change-cell">
                            <span class="${shareChangeClass}">${company.shareChange > 0 ? '+' : ''}${company.shareChange} bps</span>
                            <div class="share-bar">
                                <div class="share-bar-fill ${shareChangeClass}" style="width: ${shareBarWidth}%"></div>
                            </div>
                        </div>
                    </td>
                    <td>
                        <button class="table-action-btn" onclick="CompetitorIntel.openDeepDive('${company.code}')">
                            <i class="fas fa-chart-line"></i> Details
                        </button>
                    </td>
                </tr>
            `;
        }).join('');

        // Update sort indicators
        document.querySelectorAll('.leaderboard-table th[data-sort]').forEach(th => {
            th.classList.toggle('sorted', th.dataset.sort === state.sortColumn);
            const icon = th.querySelector('.sort-icon');
            if (icon) {
                icon.className = `fas fa-sort${th.dataset.sort === state.sortColumn ? (state.sortDirection === 'asc' ? '-up' : '-down') : ''} sort-icon`;
            }
        });
    }

    /**
     * Render Market Share Donut Chart
     */
    function renderMarketShareChart() {
        const canvas = document.getElementById('competitorMarketShareChart');
        if (!canvas || !state.data.companies) return;

        const ctx = canvas.getContext('2d');
        
        // Destroy existing chart
        if (marketShareChart) {
            marketShareChart.destroy();
        }

        const topCompanies = state.data.companies.slice(0, 10);
        const othersShare = 100 - topCompanies.reduce((sum, c) => sum + c.marketShare, 0);

        const labels = [...topCompanies.map(c => c.code), 'Others'];
        const data = [...topCompanies.map(c => c.marketShare), othersShare];
        const colors = [...topCompanies.map((_, i) => getCompanyColor(i)), '#e5e7eb'];

        marketShareChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors,
                    borderWidth: 2,
                    borderColor: '#fff',
                    hoverOffset: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '60%',
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            usePointStyle: true,
                            padding: 12,
                            font: { size: 11 }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${context.raw.toFixed(1)}%`;
                            }
                        }
                    }
                },
                onClick: (e, elements) => {
                    if (elements.length > 0) {
                        const index = elements[0].index;
                        if (index < topCompanies.length) {
                            openDeepDive(topCompanies[index].code);
                        }
                    }
                }
            }
        });
    }

    /**
     * Render Growth Leaders/Laggards Bar Chart
     */
    function renderGrowthBars(companies) {
        const container = document.getElementById('growthBarsContainer');
        if (!container) return;

        // Sort by growth
        const sorted = [...companies].sort((a, b) => b.yoyGrowth - a.yoyGrowth);
        const leaders = sorted.slice(0, 5);
        const laggards = sorted.slice(-5).reverse();

        const maxGrowth = Math.max(...companies.map(c => Math.abs(c.yoyGrowth)));

        container.innerHTML = `
            <div class="growth-section">
                <h4 style="font-size: 12px; color: #22c55e; margin-bottom: 12px; font-weight: 600;">
                    <i class="fas fa-arrow-trend-up"></i> Top Gainers
                </h4>
                <div class="growth-bars-container">
                    ${leaders.map((company, i) => `
                        <div class="growth-bar-item">
                            <span class="growth-bar-label">${company.code}</span>
                            <div class="growth-bar-wrapper">
                                <div class="growth-bar-fill positive" style="width: ${(company.yoyGrowth / maxGrowth) * 100}%">
                                    <span class="growth-bar-value">+${company.yoyGrowth.toFixed(1)}%</span>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="growth-section" style="margin-top: 20px;">
                <h4 style="font-size: 12px; color: #ef4444; margin-bottom: 12px; font-weight: 600;">
                    <i class="fas fa-arrow-trend-down"></i> Slowest Growers
                </h4>
                <div class="growth-bars-container">
                    ${laggards.map((company, i) => `
                        <div class="growth-bar-item">
                            <span class="growth-bar-label">${company.code}</span>
                            <div class="growth-bar-wrapper">
                                <div class="growth-bar-fill ${company.yoyGrowth >= 0 ? 'positive' : 'negative'}" style="width: ${(Math.abs(company.yoyGrowth) / maxGrowth) * 100}%">
                                    <span class="growth-bar-value">${company.yoyGrowth >= 0 ? '+' : ''}${company.yoyGrowth.toFixed(1)}%</span>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    /**
     * Render Competitive Position Matrix (Bubble Chart)
     */
    function renderPositionMatrix(companies) {
        const canvas = document.getElementById('positionMatrixChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');

        if (positionMatrixChart) {
            positionMatrixChart.destroy();
        }

        const bubbleData = companies.map((company, i) => ({
            x: company.marketShare,
            y: company.yoyGrowth,
            r: Math.sqrt(company.matValue) / 5,
            company: company
        }));

        positionMatrixChart = new Chart(ctx, {
            type: 'bubble',
            data: {
                datasets: [{
                    data: bubbleData,
                    backgroundColor: companies.map((_, i) => `${getCompanyColor(i)}99`),
                    borderColor: companies.map((_, i) => getCompanyColor(i)),
                    borderWidth: 2,
                    hitRadius: 10, // Increase hover detection area
                    hoverRadius: 0, // Don't change bubble size on hover
                    hoverBorderWidth: 3 // Thicker border on hover for feedback
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Market Share (%)',
                            font: { size: 11, weight: '500' }
                        },
                        min: 0,
                        max: 10,
                        grid: { color: '#f3f4f6' }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'YoY Growth (%)',
                            font: { size: 11, weight: '500' }
                        },
                        min: 0,
                        max: 30,
                        grid: { color: '#f3f4f6' }
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        enabled: true,
                        mode: 'point', // More precise detection for bubbles
                        intersect: true, // Only show when directly over the element
                        position: 'nearest', // Position tooltip near the cursor
                        backgroundColor: 'rgba(0, 0, 0, 0.9)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        titleFont: {
                            size: 13,
                            weight: '600'
                        },
                        bodyFont: {
                            size: 12
                        },
                        padding: 12,
                        cornerRadius: 8,
                        displayColors: true,
                        boxWidth: 12,
                        boxHeight: 12,
                        boxPadding: 6,
                        callbacks: {
                            title: function(context) {
                                return context[0].raw.company.name;
                            },
                            label: function(context) {
                                const company = context.raw.company;
                                return [
                                    `Share: ${company.marketShare.toFixed(1)}%`,
                                    `Growth: ${company.yoyGrowth.toFixed(1)}%`,
                                    `Revenue: ₹${formatNumber(company.matValue)} Cr`
                                ];
                            },
                            labelColor: function(context) {
                                return {
                                    borderColor: context.element.options.borderColor,
                                    backgroundColor: context.element.options.backgroundColor
                                };
                            }
                        }
                    }
                },
                interaction: {
                    mode: 'point',
                    intersect: true
                },
                onClick: (e, elements) => {
                    if (elements.length > 0) {
                        const company = bubbleData[elements[0].index].company;
                        openDeepDive(company.code);
                    }
                }
            }
        });
    }

    /**
     * Render Sub-segment Analysis
     */
    function renderSubsegments() {
        if (!state.data.subsegments || !state.data.heatmapData) return;

        // Render segment tabs
        renderSubsegmentTabs();

        // Render heatmap
        renderHeatmap();

        // Render segment bar chart
        renderSubsegmentChart();
    }

    /**
     * Render subsegment tabs
     */
    function renderSubsegmentTabs() {
        const container = document.getElementById('subsegmentTabs');
        if (!container) return;

        container.innerHTML = state.data.subsegments.map((seg, i) => `
            <button class="subsegment-tab ${i === 0 ? 'active' : ''}" data-segment="${seg.name}">
                ${seg.name}
            </button>
        `).join('');

        // Bind click events
        container.querySelectorAll('.subsegment-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                container.querySelectorAll('.subsegment-tab').forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
                // Could filter data by segment here
            });
        });
    }

    /**
     * Render Heatmap
     */
    function renderHeatmap() {
        const container = document.getElementById('heatmapContainer');
        if (!container || !state.data.heatmapData) return;

        const hd = state.data.heatmapData;

        const getIntensity = (value) => {
            if (value >= 20) return 'very-high';
            if (value >= 15) return 'high';
            if (value >= 10) return 'medium';
            if (value >= 5) return 'low';
            if (value >= 0) return 'very-low';
            return 'negative';
        };

        container.innerHTML = `
            <div class="heatmap-container">
                <table class="heatmap-table">
                    <thead>
                        <tr>
                            <th>Company</th>
                            ${hd.segments.map(s => `<th>${s}</th>`).join('')}
                        </tr>
                    </thead>
                    <tbody>
                        ${hd.companies.map((company, i) => `
                            <tr>
                                <td class="company-header">${company}</td>
                                ${hd.values[i].map(val => `
                                    <td>
                                        <span class="heatmap-cell" data-intensity="${getIntensity(val)}">
                                            ${val.toFixed(1)}%
                                        </span>
                                    </td>
                                `).join('')}
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    /**
     * Render Subsegment Bar Chart
     */
    function renderSubsegmentChart() {
        const canvas = document.getElementById('subsegmentChart');
        if (!canvas || !state.data.subsegments) return;

        const ctx = canvas.getContext('2d');

        if (subsegmentChart) {
            subsegmentChart.destroy();
        }

        const segments = state.data.subsegments;

        subsegmentChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: segments.map(s => s.name),
                datasets: [{
                    label: 'Market Size (₹ Cr)',
                    data: segments.map(s => s.marketSize),
                    backgroundColor: '#4f46e5',
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                scales: {
                    x: {
                        grid: { color: '#f3f4f6' },
                        ticks: {
                            callback: val => `₹${formatNumber(val)}`
                        }
                    },
                    y: {
                        grid: { display: false }
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const seg = segments[context.dataIndex];
                                return [
                                    `Size: ₹${formatNumber(seg.marketSize)} Cr`,
                                    `Growth: ${seg.growth}%`,
                                    `Leader: ${seg.topCompany} (${seg.topCompanyShare}%)`
                                ];
                            }
                        }
                    }
                }
            }
        });
    }

    /**
     * Render Competitor Moves View
     */
    function renderStrategicInsights() {
        if (!state.data.insights) return;

        const container = document.getElementById('strategicInsightsGrid');
        if (!container) return;

        container.innerHTML = state.data.insights.map(insight => `
            <div class="insight-card ${insight.type}">
                <div class="insight-card-header">
                    <div class="insight-icon">
                        <i class="fas fa-${insight.type === 'threat' ? 'exclamation-triangle' : insight.type === 'opportunity' ? 'lightbulb' : 'check-circle'}"></i>
                    </div>
                    <span class="insight-title">${insight.title}</span>
                </div>
                <p class="insight-description">${insight.description}</p>
                ${insight.company ? `<span class="insight-company-tag"><i class="fas fa-building"></i> ${insight.company}</span>` : ''}
            </div>
        `).join('');

        // Also render strategic moves timeline
        renderStrategicMoves();
    }

    /**
     * Render Strategic Moves Timeline
     */
    function renderStrategicMoves() {
        const container = document.getElementById('strategicMovesTimeline');
        if (!container || !state.data.strategicMoves) return;

        container.innerHTML = state.data.strategicMoves.map(move => `
            <div class="strategic-move-item">
                <div class="move-icon ${move.type.toLowerCase()}">
                    <i class="fas fa-${move.type === 'Launch' ? 'rocket' : move.type === 'Acquisition' ? 'handshake' : move.type === 'Partnership' ? 'link' : 'file-alt'}"></i>
                </div>
                <div class="move-content">
                    <div class="move-header">
                        <span class="move-company">${move.company}</span>
                        <span class="move-date">${move.date}</span>
                    </div>
                    <h4 class="move-title">${move.title}</h4>
                    <p class="move-description">${move.description}</p>
                    <span class="move-impact ${move.impact.toLowerCase()}">${move.impact} Impact</span>
                </div>
            </div>
        `).join('');
    }

    /**
     * Open Company Deep Dive
     */
    function openDeepDive(companyCode) {
        const company = state.data.companies.find(c => c.code === companyCode);
        if (!company) return;

        state.selectedCompany = companyCode;

        // Update deep dive header
        const header = document.querySelector('.deep-dive-company-info');
        if (header) {
            header.innerHTML = `
                <div class="deep-dive-logo">${company.code.substring(0, 2)}</div>
                <div class="deep-dive-title">
                    <h3>${company.name}</h3>
                    <span>Rank #${company.rank} | ${company.classification} | ${company.hq}</span>
                </div>
            `;
        }

        // Update deep dive KPIs
        updateDeepDiveKPIs(company);

        // Render deep dive charts
        renderDeepDiveCharts(company);

        // Show deep dive panel
        const deepDive = document.getElementById('companyDeepDive');
        if (deepDive) {
            deepDive.classList.add('active');
        }

        // Hide main content
        document.querySelectorAll('.competitor-view-container').forEach(c => {
            c.style.display = 'none';
        });
    }

    /**
     * Update Deep Dive KPIs
     */
    function updateDeepDiveKPIs(company) {
        const kpiContainer = document.getElementById('deepDiveKPIs');
        if (!kpiContainer) return;

        kpiContainer.innerHTML = `
            <div class="deep-dive-kpi">
                <div class="deep-dive-kpi-label">Market Rank</div>
                <div class="deep-dive-kpi-value">#${company.rank}</div>
            </div>
            <div class="deep-dive-kpi">
                <div class="deep-dive-kpi-label">Market Share</div>
                <div class="deep-dive-kpi-value">${company.marketShare.toFixed(1)}%</div>
            </div>
            <div class="deep-dive-kpi">
                <div class="deep-dive-kpi-label">MAT Revenue</div>
                <div class="deep-dive-kpi-value">₹${formatNumber(company.matValue)} Cr</div>
            </div>
            <div class="deep-dive-kpi">
                <div class="deep-dive-kpi-label">YoY Growth</div>
                <div class="deep-dive-kpi-value ${company.yoyGrowth > 0 ? 'positive' : 'negative'}">${company.yoyGrowth > 0 ? '+' : ''}${company.yoyGrowth.toFixed(1)}%</div>
            </div>
            <div class="deep-dive-kpi">
                <div class="deep-dive-kpi-label">Cardiology Focus</div>
                <div class="deep-dive-kpi-value">${company.cardiologyFocus}%</div>
            </div>
        `;
    }

    /**
     * Render Deep Dive Charts
     */
    function renderDeepDiveCharts(company) {
        // Get products for this company
        const companyProducts = state.data.products.filter(p => 
            p.company.toLowerCase().includes(company.name.toLowerCase().split(' ')[0])
        );

        // Render top products chart
        renderTopProductsChart(companyProducts);

        // Render portfolio composition
        renderPortfolioChart(companyProducts);
    }

    /**
     * Render Top Products Chart
     */
    function renderTopProductsChart(products) {
        const canvas = document.getElementById('topProductsChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');

        if (growthTrendChart) {
            growthTrendChart.destroy();
        }

        const topProducts = products.slice(0, 5);

        growthTrendChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: topProducts.map(p => p.name),
                datasets: [{
                    label: 'Revenue (₹ Cr)',
                    data: topProducts.map(p => p.revenue),
                    backgroundColor: '#a78bfa',
                    borderRadius: 4,
                    barThickness: 20,
                    maxBarThickness: 20
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                scales: {
                    x: { grid: { color: '#f3f4f6' } },
                    y: { 
                        grid: { display: false },
                        ticks: { font: { size: 11 } }
                    }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });
    }

    /**
     * Render Portfolio Composition Chart
     */
    function renderPortfolioChart(products) {
        const canvas = document.getElementById('portfolioChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');

        if (portfolioChart) {
            portfolioChart.destroy();
        }

        // Group by segment
        const segments = {};
        products.forEach(p => {
            if (!segments[p.segment]) segments[p.segment] = 0;
            segments[p.segment] += p.revenue;
        });

        const labels = Object.keys(segments);
        const data = Object.values(segments);

        portfolioChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: labels.map((_, i) => getCompanyColor(i)),
                    borderWidth: 2,
                    borderColor: '#fff',
                    spacing: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '65%',
                radius: '75%',
                plugins: {
                    legend: {
                        position: 'right',
                        labels: { usePointStyle: true, font: { size: 10 }, padding: 8 }
                    }
                }
            }
        });
    }

    /**
     * Close Deep Dive Panel
     */
    function closeDeepDive() {
        state.selectedCompany = null;

        const deepDive = document.getElementById('companyDeepDive');
        if (deepDive) {
            deepDive.classList.remove('active');
        }

        // Show main content
        const viewContainer = document.getElementById(`competitorView_${state.currentView}`);
        if (viewContainer) {
            viewContainer.style.display = 'block';
        }
    }

    /**
     * Sort table by column
     */
    function sortTable(column) {
        if (state.sortColumn === column) {
            state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
            state.sortColumn = column;
            state.sortDirection = 'asc';
        }

        renderLeaderboardTable(state.data.companies);
    }

    /**
     * Set highlighted company
     */
    function setHighlightedCompany(companyCode) {
        state.highlightedCompany = companyCode || null;
        
        // Re-render table to show highlighting
        if (state.data && state.data.companies) {
            renderLeaderboardTable(state.data.companies);
        }

        // Update charts to highlight company
        // This could be enhanced to highlight in charts too
    }

    /**
     * Apply filters
     */
    function applyFilters() {
        // Re-render with current filters
        renderDashboard();
    }

    /**
     * Show loading state
     */
    function showLoading() {
        // Show loading overlay without destroying existing HTML structure
        const container = document.getElementById('competitorInfoContainer');
        if (container) {
            // Check if loading overlay already exists
            let loadingOverlay = container.querySelector('.competitor-loading-overlay');
            if (!loadingOverlay) {
                loadingOverlay = document.createElement('div');
                loadingOverlay.className = 'competitor-loading-overlay';
                loadingOverlay.innerHTML = `
                    <div class="competitor-loading">
                        <i class="fas fa-spinner fa-spin"></i>
                        <p>Loading competitor intelligence...</p>
                    </div>
                `;
                container.appendChild(loadingOverlay);
            }
            loadingOverlay.style.display = 'flex';
        }
    }

    /**
     * Hide loading state
     */
    function hideLoading() {
        const container = document.getElementById('competitorInfoContainer');
        if (container) {
            // Hide loading overlay
            const loadingOverlay = container.querySelector('.competitor-loading-overlay');
            if (loadingOverlay) {
                loadingOverlay.style.display = 'none';
            }
            
            // Hide empty state if exists
            const emptyState = container.querySelector('.competitor-empty');
            if (emptyState) {
                emptyState.style.display = 'none';
            }
            
            // Show dashboard container
            const dashboardContainer = container.querySelector('.competitor-intel-container');
            if (dashboardContainer) {
                dashboardContainer.style.display = 'flex';
            }
        }
    }

    /**
     * Show empty state
     */
    function showEmptyState() {
        hideLoading();
        
        const container = document.getElementById('competitorInfoContainer');
        if (container) {
            // Hide the dashboard structure
            const dashboardContainer = container.querySelector('.competitor-intel-container');
            if (dashboardContainer) {
                dashboardContainer.style.display = 'none';
            }
            
            // Check if empty state already exists
            let emptyState = container.querySelector('.competitor-empty');
            if (!emptyState) {
                emptyState = document.createElement('div');
                emptyState.className = 'competitor-empty';
                container.appendChild(emptyState);
            }
            
            emptyState.innerHTML = `
                <i class="fas fa-chart-pie"></i>
                <h4>No Competitor Data Available</h4>
                <p>Competitor intelligence data for <strong>${state.currentTherapyArea || 'this therapy area'}</strong> has not been uploaded yet.</p>
                <p style="margin-top: 12px; font-size: 12px; color: #9ca3af;">
                    Admins can upload competitor data via the Admin Dashboard.
                </p>
            `;
            emptyState.style.display = 'flex';
        }
    }

    /**
     * Get company color by index
     */
    function getCompanyColor(index) {
        return companyColors[index % companyColors.length];
    }

    /**
     * Format number with K/M/B suffix
     */
    function formatNumber(num) {
        if (num >= 1000000000) return (num / 1000000000).toFixed(1) + 'B';
        if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
        if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
        return num.toFixed(0);
    }

    /**
     * Handle therapy area change from main app
     */
    function onTherapyAreaChange(therapyArea) {
        console.log(`[CompetitorIntel] Therapy area changed to: ${therapyArea}`);
        loadData(therapyArea);
    }

    // Public API
    return {
        init: init,
        loadData: loadData,
        onTherapyAreaChange: onTherapyAreaChange,
        switchView: switchView,
        openDeepDive: openDeepDive,
        closeDeepDive: closeDeepDive,
        setHighlightedCompany: setHighlightedCompany
    };

})();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Only initialize if we're on a page with competitor intel container
    if (document.getElementById('competitorInfoContainer')) {
        CompetitorIntel.init();
    }
});
