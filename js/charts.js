// Chart management and rendering

const ChartManager = {
    marketSizeChart: null,
    marketShareChart: null,
    currentMarketSharePeriod: null,
    
    // Layout transition state
    isLayoutTransitioning: false,

    // Initialize both charts and toggle buttons
    initialize() {
        this.setupToggleButtons();
        this.createMarketSizeChart();
        this.setupMarketSharePeriodFilter();
        
        // Create the pie chart - no special sizing logic needed
        this.updateMarketShareChart();
        
        // Initialize the layout transition listener for expand/collapse
        this.initLayoutTransitionListener();
    },
    
    // ============================================================
    // Layout Transition Handling
    // ============================================================
    
    // Listen for grid-template-columns transition end on .main-layout
    // SIMPLIFIED: Just resize charts after transition, don't recreate them
    initLayoutTransitionListener() {
        const layout = document.querySelector('.main-layout');
        if (!layout) return;

        layout.addEventListener('transitionend', (e) => {
            if (e.target !== layout) return;
            if (e.propertyName !== 'grid-template-columns') return;

            this.isLayoutTransitioning = false;

            // Wait 2 frames so layout is final, then resize charts
            requestAnimationFrame(() => requestAnimationFrame(() => {
                this.resizeExistingCharts();
                if (this.marketSizeChart) this.marketSizeChart.update('none');
                if (this.marketShareChart) this.marketShareChart.update('none');
            }));
        });
    },
    
    // Called when expand/collapse is triggered (before transition starts)
    // SIMPLIFIED: Only resize charts, don't recreate them
    onExpandCollapseStart() {
        this.isLayoutTransitioning = true;
        
        // Fallback if transitionend doesn't fire
        setTimeout(() => {
            if (this.isLayoutTransitioning) {
                this.isLayoutTransitioning = false;
                this.resizeExistingCharts();
                if (this.marketSizeChart) this.marketSizeChart.update('none');
                if (this.marketShareChart) this.marketShareChart.update('none');
            }
        }, 360);
    },

    // Setup toggle buttons for both charts
    setupToggleButtons() {
        const toggleButtons = document.querySelectorAll('.toggle-btn');
        
        toggleButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = e.target.dataset.view; // 'quarter' or 'year'
                const chart = e.target.dataset.chart; // 'marketSize', 'marketShare', or 'combined'
                
                // Update active state for this group
                const siblingButtons = e.target.parentElement.querySelectorAll('.toggle-btn');
                siblingButtons.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                
                // Update state and refresh appropriate chart(s)
                if (chart === 'marketSize') {
                    AppState.currentMarketSizePeriodType = view === 'year' ? 'Year' : 'Quarter';
                    this.createMarketSizeChart();
                } else if (chart === 'marketShare') {
                    AppState.currentMarketSharePeriodType = view === 'year' ? 'Year' : 'Quarter';
                    this.setupMarketSharePeriodFilter();
                    this.updateMarketShareChart();
                } else if (chart === 'combined') {
                    // For combined Size and Segments tab, update both charts together
                    const periodType = view === 'year' ? 'Year' : 'Quarter';
                    AppState.currentMarketSizePeriodType = periodType;
                    AppState.currentMarketSharePeriodType = periodType;
                    this.createMarketSizeChart();
                    this.setupMarketSharePeriodFilter();
                    this.updateMarketShareChart();
                }
            });
        });
    },

    // Create Market Size and Growth Chart (Line Chart)
    createMarketSizeChart() {
        const ctx = document.getElementById('marketSizeChart');
        if (!ctx) {
            console.warn('Market Size Chart canvas not found');
            return;
        }

        // Guard against rebuild during transitions
        if (this.isLayoutTransitioning) return;

        // Chart re-entry guard: check if chart exists but references a different canvas
        if (this.marketSizeChart && this.marketSizeChart.canvas !== ctx) {
            console.log('Market Size Chart canvas has changed, destroying old chart instance');
            this.marketSizeChart.destroy();
            this.marketSizeChart = null;
        }

        // Destroy existing chart first to clean up properly
        if (this.marketSizeChart) {
            this.marketSizeChart.destroy();
            this.marketSizeChart = null;
        }

        // Check if canvas is visible (offsetParent will be null if element or ancestors are hidden)
        if (ctx.offsetParent === null) {
            console.log('Market Size Chart canvas is not visible, skipping chart creation');
            return;
        }

        // Get the parent container to check dimensions
        const container = ctx.parentElement;
        const containerWidth = container ? container.clientWidth : 0;
        const containerHeight = container ? container.clientHeight : 0;
        
        console.log('Market Size Chart - Container dimensions:', {
            width: containerWidth,
            height: containerHeight,
            canvasWidth: ctx.clientWidth,
            canvasHeight: ctx.clientHeight
        });

        // Check if container has valid dimensions (Chart.js needs space to render)
        if (containerWidth === 0 || containerHeight === 0) {
            console.warn('Market Size Chart container has zero dimensions, retrying in 100ms...');
            setTimeout(() => this.createMarketSizeChart(), 100);
            return;
        }

        // Check if content is expanded (Market Intel tab in full width mode)
        const mainLayout = document.querySelector('.main-layout');
        const isExpanded = mainLayout ? mainLayout.classList.contains('content-expanded') : false;
        
        console.log('Creating Market Size Chart - isExpanded:', isExpanded);

        // Get period type (Quarterly or Yearly)
        const periodType = AppState.currentMarketSizePeriodType || 'Quarter';
        const therapyArea = AppState.currentTherapy;
        
        // Get filtered data (last 5 years only)
        const subsegmentsData = AppState.getFilteredMarketData(therapyArea, periodType);
        const periods = AppState.getFilteredPeriods(therapyArea, periodType);
        const subsegments = AppState.getFilteredSubsegments(therapyArea, periodType);
        
        console.log('createMarketSizeChart called:', {
            therapyArea,
            periodType,
            subsegmentsCount: subsegmentsData.length,
            periodsCount: periods.length,
            segmentsCount: subsegments.length
        });
        
        // Update range display
        const rangeEl = document.getElementById('marketSizeRange');
        if (rangeEl && periods.length > 0) {
            const periodLabel = periodType === 'Year' ? 'Showing years' : 'Showing quarters';
            rangeEl.textContent = `${periodLabel}: ${periods[0]} to ${periods[periods.length - 1]}`;
        } else if (rangeEl) {
            rangeEl.textContent = 'No data available - Import data first';
        }

        // Handle no data case
        if (subsegments.length === 0 || periods.length === 0) {
            console.warn('No market size data available for', therapyArea);
            console.warn('Please import data using import-cardiac-data.html or Admin Dashboard');
            return;
        }

        // Prepare datasets for each segment
        const datasets = subsegments.map((segment, index) => {
            const data = periods.map(period => {
                const item = subsegmentsData.find(
                    d => d.segment === segment && d.period === period
                );
                return item ? item.market_size : null;
            });

            // Color palette
            const colors = [
                '#6fa8dc',
                '#93c47d',
                '#e06666',
                '#f6b26b',
                '#9370db',
                '#20b2aa',
                '#ffa07a'
            ];

            return {
                label: segment,
                data: data,
                borderColor: colors[index % colors.length],
                backgroundColor: colors[index % colors.length] + '20',
                borderWidth: 2,
                tension: 0.3,
                fill: false,
                pointRadius: periodType === 'Year' ? 5 : 3,
                pointHoverRadius: periodType === 'Year' ? 7 : 5
            };
        });

        // Add total market size line (use "Total Market" segment if it exists)
        const totalData = periods.map(period => {
            // First, try to find the "Total Market" segment
            const totalMarketItem = subsegmentsData.find(
                d => d.period === period && d.segment === 'Total Market'
            );
            
            if (totalMarketItem) {
                return totalMarketItem.market_size;
            }
            
            // Fallback: sum all segments for this period
            const periodData = subsegmentsData.filter(
                d => d.period === period && d.segment !== 'Total Market'
            );
            return periodData.reduce((sum, item) => sum + parseFloat(item.market_size || 0), 0);
        });

        datasets.push({
            label: 'Total Market',
            data: totalData,
            borderColor: '#333',
            backgroundColor: 'rgba(51, 51, 51, 0.1)',
            borderWidth: 3,
            tension: 0.3,
            fill: false,
            pointRadius: periodType === 'Year' ? 6 : 4,
            pointHoverRadius: periodType === 'Year' ? 8 : 6,
            borderDash: [5, 5]
        });

        this.marketSizeChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: periods,
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                plugins: {
                    legend: {
                        display: false  // Disable built-in legend, we'll create custom HTML legend
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        padding: 12,
                        titleFont: {
                            size: 13
                        },
                        bodyFont: {
                            size: 12
                        },
                        callbacks: {
                            label: function(context) {
                                let label = context.dataset.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                label += '₹' + context.parsed.y.toLocaleString('en-IN') + ' Cr';
                                return label;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: periodType === 'Year' ? 'Year' : 'Quarter',
                            font: {
                                size: 11
                            }
                        },
                        ticks: {
                            font: {
                                size: 10
                            }
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Market Size (INR Crores)',
                            font: {
                                size: 11
                            }
                        },
                        ticks: {
                            font: {
                                size: 10
                            },
                            callback: function(value) {
                                return '₹' + value.toLocaleString('en-IN');
                            }
                        }
                    }
                }
            }
        });

        // Generate custom HTML legend
        this.generateCustomLegend();
    },

    // Generate custom HTML legend with clickable boxes
    generateCustomLegend() {
        const legendContainer = document.getElementById('marketSizeChartLegend');
        if (!legendContainer || !this.marketSizeChart) return;

        legendContainer.innerHTML = '';
        const datasets = this.marketSizeChart.data.datasets;

        datasets.forEach((dataset, index) => {
            const legendItem = document.createElement('div');
            legendItem.className = 'legend-item';
            legendItem.dataset.index = index;

            const legendBox = document.createElement('div');
            legendBox.className = 'legend-box';
            legendBox.style.backgroundColor = dataset.borderColor;

            const legendLabel = document.createElement('span');
            legendLabel.className = 'legend-label';
            legendLabel.textContent = dataset.label;

            legendItem.appendChild(legendBox);
            legendItem.appendChild(legendLabel);

            // Click handler for filtering
            legendItem.addEventListener('click', () => {
                this.toggleDataset(index);
            });

            legendContainer.appendChild(legendItem);
        });
    },

    // Toggle dataset visibility and rescale y-axis
    toggleDataset(datasetIndex) {
        if (!this.marketSizeChart) return;

        const meta = this.marketSizeChart.getDatasetMeta(datasetIndex);
        
        // Toggle visibility
        meta.hidden = meta.hidden === null ? !this.marketSizeChart.data.datasets[datasetIndex].hidden : null;

        // Update legend box visual
        const legendContainer = document.getElementById('marketSizeChartLegend');
        if (legendContainer) {
            const legendItem = legendContainer.querySelector(`[data-index="${datasetIndex}"]`);
            if (legendItem) {
                const legendBox = legendItem.querySelector('.legend-box');
                if (meta.hidden) {
                    legendBox.classList.add('filtered');
                } else {
                    legendBox.classList.remove('filtered');
                }
            }
        }

        // Recalculate y-axis scale based on visible datasets
        let minValue = Infinity;
        let maxValue = -Infinity;

        this.marketSizeChart.data.datasets.forEach((dataset, i) => {
            const datasetMeta = this.marketSizeChart.getDatasetMeta(i);
            if (!datasetMeta.hidden) {
                dataset.data.forEach(value => {
                    if (value !== null && value !== undefined) {
                        minValue = Math.min(minValue, value);
                        maxValue = Math.max(maxValue, value);
                    }
                });
            }
        });

        // If all datasets are hidden, reset to default
        if (minValue === Infinity || maxValue === -Infinity) {
            this.marketSizeChart.options.scales.y.min = undefined;
            this.marketSizeChart.options.scales.y.max = undefined;
        } else {
            // Add padding to the scale (10% on each side)
            const padding = (maxValue - minValue) * 0.1;
            this.marketSizeChart.options.scales.y.min = Math.max(0, minValue - padding);
            this.marketSizeChart.options.scales.y.max = maxValue + padding;
        }

        // Update chart with new scale
        this.marketSizeChart.update();
    },

    // Setup market share period filter dropdown
    setupMarketSharePeriodFilter() {
        const periodSelect = document.getElementById('marketSharePeriod');
        if (!periodSelect) return;
        
        const periodType = AppState.currentMarketSharePeriodType || 'Quarter';
        const therapyArea = AppState.currentTherapy;
        
        console.log('setupMarketSharePeriodFilter called:', { periodType, therapyArea });
        
        // Get filtered periods (last 5 years only)
        const periods = AppState.getFilteredMarketSharesPeriods(therapyArea, periodType);
        console.log('Filtered periods for market shares:', periods);
        
        // Update range display
        const rangeEl = document.getElementById('marketShareRange');
        if (rangeEl && periods.length > 0) {
            const periodLabel = periodType === 'Year' ? 'Available years' : 'Available quarters';
            rangeEl.textContent = `${periodLabel}: ${periods[0]} to ${periods[periods.length - 1]}`;
        } else if (rangeEl) {
            rangeEl.textContent = 'No data available';
        }
        
        // Set current period to latest
        this.currentMarketSharePeriod = periods.length > 0 ? periods[periods.length - 1] : null;
        
        // Clear and populate dropdown
        periodSelect.innerHTML = '';
        
        if (periods.length === 0) {
            const option = document.createElement('option');
            option.value = '';
            option.textContent = 'No data';
            periodSelect.appendChild(option);
            periodSelect.disabled = true;
            return;
        }
        
        periodSelect.disabled = false;
        periods.forEach(period => {
            const option = document.createElement('option');
            option.value = period;
            option.textContent = period;
            if (period === this.currentMarketSharePeriod) {
                option.selected = true;
            }
            periodSelect.appendChild(option);
        });

        // Add event listener (remove old ones first)
        const newSelect = periodSelect.cloneNode(true);
        periodSelect.parentNode.replaceChild(newSelect, periodSelect);
        
        // CRITICAL: Set the value AFTER cloning to ensure it's properly selected
        newSelect.value = this.currentMarketSharePeriod;
        
        newSelect.addEventListener('change', (e) => {
            this.currentMarketSharePeriod = e.target.value;
            console.log('Dropdown changed to:', e.target.value);
            this.updateMarketShareChart();
        });
        
        // Force update the chart after dropdown is populated
        console.log('Market share filter setup complete, current period:', this.currentMarketSharePeriod);
    },

    // Create/Update Market Share Chart (Pie Chart)
    // SIMPLIFIED: No more golden radius system - let Chart.js handle responsive sizing
    updateMarketShareChart() {
        const ctx = document.getElementById('marketShareChart');
        if (!ctx) {
            console.warn('Market Share Chart canvas not found');
            return;
        }

        // Guard against resize during transitions
        if (this.isLayoutTransitioning) return;

        const pieContainer = document.querySelector('#sizeSegmentsSubtab .pie-chart-area .pie-chart-container');
        if (pieContainer) {
            pieContainer.style.height = '';
            pieContainer.style.minHeight = '';
            pieContainer.style.paddingTop = '';
            pieContainer.style.paddingBottom = '';
        }

        // Destroy existing chart
        if (this.marketShareChart) {
            this.marketShareChart.destroy();
            this.marketShareChart = null;
        }

        // Check if canvas is visible
        if (ctx.offsetParent === null) {
            console.log('Market Share Chart canvas is not visible, skipping chart creation');
            return;
        }

        console.log('Creating Market Shares Chart');

        const periodType = AppState.currentMarketSharePeriodType || 'Quarter';
        const period = this.currentMarketSharePeriod;
        const currentTherapy = AppState.currentTherapy;
        
        console.log('Updating Market Share Chart for period:', period, 'type:', periodType);
        
        if (!period) {
            console.warn('No period selected for market shares');
            return;
        }
        
        // Get market shares for the selected period
        const shareData = AppState.getMarketSharesForPeriod(period, periodType);
        console.log('Retrieved', shareData.length, 'segments for pie chart');
        
        // Prepare data
        const labels = shareData.map(item => item.segment);
        const shares = shareData.map(item => parseFloat(item.market_share));

        // Generate colors
        const colors = [
            '#6fa8dc',
            '#93c47d',
            '#e06666',
            '#f6b26b',
            '#9370db',
            '#20b2aa',
            '#ffa07a'
        ];

        // Handle no data case
        if (labels.length === 0) {
            console.warn('No market share data for period:', period);
            return;
        }

        // 3) Build chart config
        const config = {
            type: 'pie',
            data: {
                labels: labels,
                datasets: [{
                    data: shares,
                    backgroundColor: colors,
                    borderColor: '#fff',
                    borderWidth: 2,
                    radius: '75%'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: false,              // Important: avoid transient geometry
                responsiveAnimationDuration: 0,
                layout: {
                    padding: 10
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        padding: 10,
                        titleFont: { size: 12 },
                        bodyFont: { size: 11 },
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.parsed;
                                return `${label}: ${value.toFixed(1)}%`;
                            }
                        }
                    }
                }
            }
        };

        // Create the chart - let Chart.js handle sizing naturally
        this.marketShareChart = new Chart(ctx, config);

        // Generate custom HTML legend for pie chart
        this.generateMarketShareLegend();
    },

    // Generate custom HTML legend for Market Segments pie chart
    generateMarketShareLegend() {
        const legendContainer = document.getElementById('marketShareChartLegend');
        if (!legendContainer || !this.marketShareChart) return;

        legendContainer.innerHTML = '';
        const data = this.marketShareChart.data;
        
        if (!data.labels.length || !data.datasets.length) return;

        data.labels.forEach((label, index) => {
            const value = data.datasets[0].data[index];
            const color = data.datasets[0].backgroundColor[index];

            const legendItem = document.createElement('div');
            legendItem.className = 'legend-item';

            const legendBox = document.createElement('div');
            legendBox.className = 'legend-box';
            legendBox.style.backgroundColor = color;

            const legendLabel = document.createElement('span');
            legendLabel.className = 'legend-label';
            legendLabel.textContent = `${label} (${value.toFixed(1)}%)`;

            legendItem.appendChild(legendBox);
            legendItem.appendChild(legendLabel);

            legendContainer.appendChild(legendItem);
        });
    },

    // Update all charts (called when therapy area changes)
    updateCharts() {
        this.createMarketSizeChart();
        this.setupMarketSharePeriodFilter();
        this.updateMarketShareChart();
    },

    // Resize existing charts without destroying them (safe during animation)
    resizeExistingCharts() {
        if (this.marketSizeChart) this.marketSizeChart.resize();
        if (this.marketShareChart) this.marketShareChart.resize();
    },
    
    // NOTE: The duplicate onExpandCollapseStart at line ~720 has been removed.
    // The main implementation is at line ~98 above.
};
