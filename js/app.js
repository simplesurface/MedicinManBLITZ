// Feature flags
const FEATURE_NEWS_FEED = true;

// Main application logic
const App = {
    // Initialize the application
    async initialize() {
        // Require authentication
        if (!AuthService.requireAuth()) {
            return;
        }
        
        // Load user info into header
        this.loadUserInfo();
        
        // Initialize user menu
        this.initializeUserMenu();
        
        // Initialize app state
        await AppState.initialize();

        // Update UI with the current therapy area name
        if (AppState.currentTherapy) {
            // Logo replaced therapyTitle - no longer setting textContent
            const therapySearchInput = document.getElementById('therapySearch');
            therapySearchInput.value = AppState.currentTherapy;
            // Add has-value class to show black text when therapy is selected
            therapySearchInput.classList.add('has-value');
            // Update competitors tab placeholder
            const competitorsTherapyEl = document.getElementById('competitorsTherapyArea');
            if (competitorsTherapyEl) {
                competitorsTherapyEl.textContent = AppState.currentTherapy;
            }
        }

        // Initialize UI components
        this.initializeTherapySearch();
        this.initializeTabs();
        this.initializeSearches();
        this.initializeBenchmarkSubtabs();
        this.initializeMarketIntelSubtabs();
        this.initializeExpandButtons();
        
        // Initialize charts AFTER data is loaded
        console.log('Initializing charts with data...');
        ChartManager.initialize();
        console.log('Charts initialized');

        // Load Market Intel commentary
        this.loadMarketIntelCommentary();

        // Load initial content
        this.renderReportLibrary();
        this.renderBenchmarks();
        
        // Initialize HCP Database with map (lazy load when tab is active)
        const hcpTab = document.querySelector('[data-tab="hcp"]');
        hcpTab.addEventListener('click', () => {
            if (!MapManager.map) {
                setTimeout(() => {
                    this.initializeHCPDatabase();
                }, 100);
            }
        }, { once: true });

        // Initialize HCP Behavior module (lazy load when tab is active)
        const rxBehaviorTab = document.querySelector('[data-tab="rx-behavior"]');
        if (rxBehaviorTab) {
            rxBehaviorTab.addEventListener('click', () => {
                if (typeof RxBehavior !== 'undefined') {
                    setTimeout(() => {
                        // Check if module needs initialization or therapy area has changed
                        if (!RxBehavior.state.initialized) {
                            RxBehavior.initialize();
                        } else if (RxBehavior.state.currentTherapyArea !== AppState.currentTherapy) {
                            // Therapy area changed since last visit - reload
                            RxBehavior.onTherapyAreaChange(AppState.currentTherapy);
                        }
                    }, 100);
                }
            });
        }

        // Initialize Case Studies module (lazy load when tab is active)
        const caseStudiesTab = document.querySelector('[data-tab="case-studies"]');
        if (caseStudiesTab) {
            caseStudiesTab.addEventListener('click', () => {
                if (typeof CaseStudies !== 'undefined') {
                    setTimeout(() => {
                        CaseStudies.setTherapyArea(AppState.currentTherapy);
                    }, 100);
                }
            });
        }

        // Initialize Sourcing module (lazy load when tab is active - therapy-agnostic)
        const sourcingTab = document.querySelector('[data-tab="sourcing"]');
        if (sourcingTab) {
            sourcingTab.addEventListener('click', () => {
                if (typeof Sourcing !== 'undefined') {
                    setTimeout(() => {
                        if (!Sourcing.state.initialized) {
                            Sourcing.initialize();
                        }
                    }, 100);
                }
            });
        }

        // Initialize News Feed
        if (FEATURE_NEWS_FEED) {
            try {
                NewsFeed.initialize();
                // Load initial news for current therapy
                await NewsFeed.reloadForTherapy(AppState.currentTherapy);
            } catch (error) {
                console.warn('News feed initialization failed (non-fatal):', error);
            }
        }

        console.log('App initialized successfully');
    },
    
    /**
     * Load current user info into header
     */
    loadUserInfo() {
        const user = AuthService.getCurrentUser();
        if (!user) return;
        
        document.getElementById('userNameHeader').textContent = user.full_name;
        document.getElementById('userRoleHeader').textContent = user.role === 'admin' ? 'Administrator' : 'User';
        document.getElementById('userAvatarHeader').src = user.avatar_url;
        
        // Show admin dashboard link if admin
        if (user.role === 'admin') {
            document.getElementById('adminDashboardLink').style.display = 'flex';
        }
    },
    
    /**
     * Initialize user menu dropdown
     */
    initializeUserMenu() {
        const userMenuBtn = document.getElementById('userMenuBtnHeader');
        const userDropdown = document.getElementById('userDropdownHeader');
        const logoutBtn = document.getElementById('logoutBtnHeader');
        
        if (userMenuBtn) {
            userMenuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                userDropdown.classList.toggle('hidden');
            });
        }
        
        // Close dropdown when clicking outside
        document.addEventListener('click', () => {
            userDropdown.classList.add('hidden');
        });
        
        // Logout
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                AuthService.logout();
            });
        }
    },

    // Initialize therapy area search/dropdown
    initializeTherapySearch() {
        const searchInput = document.getElementById('therapySearch');
        const dropdown = document.getElementById('therapyDropdown');
        const dropdownIcon = document.querySelector('.dropdown-icon');

        // Populate dropdown with therapy areas
        this.populateTherapyDropdown();

        // Toggle dropdown on icon click
        dropdownIcon.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.classList.toggle('hidden');
        });

        // Filter dropdown on search input
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            this.filterTherapyDropdown(searchTerm);
            if (dropdown.classList.contains('hidden')) {
                dropdown.classList.remove('hidden');
            }
        });

        // Focus behavior
        searchInput.addEventListener('focus', () => {
            dropdown.classList.remove('hidden');
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!searchInput.contains(e.target) && !dropdown.contains(e.target)) {
                dropdown.classList.add('hidden');
            }
        });
    },

    // Populate therapy dropdown
    populateTherapyDropdown() {
        const dropdown = document.getElementById('therapyDropdown');
        dropdown.innerHTML = '';

        AppState.therapyAreas.forEach(therapy => {
            const option = document.createElement('div');
            option.className = 'therapy-option';
            option.textContent = therapy.therapy_name;
            option.dataset.therapy = therapy.therapy_name;
            
            option.addEventListener('click', () => {
                this.selectTherapy(therapy.therapy_name);
            });

            dropdown.appendChild(option);
        });
    },

    // Filter therapy dropdown
    filterTherapyDropdown(searchTerm) {
        const options = document.querySelectorAll('.therapy-option');
        
        options.forEach(option => {
            const therapyName = option.textContent.toLowerCase();
            if (therapyName.includes(searchTerm)) {
                option.style.display = 'block';
            } else {
                option.style.display = 'none';
            }
        });
    },

    // Select a therapy area
    async selectTherapy(therapyName) {
        // Update UI
        const therapySearchInput = document.getElementById('therapySearch');
        therapySearchInput.value = therapyName;
        // Add has-value class to show black text when therapy is selected
        therapySearchInput.classList.add('has-value');
        // Logo replaced therapyTitle - no longer setting textContent
        document.getElementById('therapyDropdown').classList.add('hidden');

        // Load data for selected therapy
        await AppState.loadTherapyData(therapyName);

        // Update all displays
        ChartManager.updateCharts();
        this.loadMarketIntelCommentary(); // Load commentary for Market Intel tab
        this.renderBenchmarks();
        this.renderReportLibrary(); // FIX: Refresh reports with filtered data
        this.updateCompetitorsTab(therapyName); // Update Competitors tab with current therapy
        
        // Update HCP Database filter and refresh results
        const therapyFilter = document.getElementById('therapyAreaFilter');
        if (therapyFilter) {
            // Pre-select the new therapy area in HCP filter
            therapyFilter.value = therapyName;
            // Refresh HCP results if on HCP tab
            if (MapManager.map) {
                await this.searchAndRenderHCP();
            }
        }
        
        // Reload news feed for new therapy area
        if (FEATURE_NEWS_FEED && typeof NewsFeed !== 'undefined') {
            try {
                await NewsFeed.reloadForTherapy(therapyName);
            } catch (error) {
                console.warn('News feed reload failed (non-fatal):', error);
            }
        }

        // Update HCP Behavior tab for new therapy area
        if (typeof RxBehavior !== 'undefined' && RxBehavior.state.initialized) {
            RxBehavior.onTherapyAreaChange(therapyName);
        }
        
        // Update Regional Insights for new therapy area
        if (typeof RegionalInsights !== 'undefined' && RegionalInsights.insightsData.length > 0) {
            RegionalInsights.refresh(therapyName);
        }
        
        // Update Competitor Intel for new therapy area
        if (typeof CompetitorIntel !== 'undefined') {
            CompetitorIntel.onTherapyAreaChange(therapyName);
        }
        
        // Update Case Studies for new therapy area
        if (typeof CaseStudies !== 'undefined') {
            CaseStudies.setTherapyArea(therapyName);
        }
    },

    // Initialize tab switching
    initializeTabs() {
        const tabButtons = document.querySelectorAll('.tab-btn');

        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                // Query tab elements inside click handler to handle dynamic DOM changes
                const allTabButtons = document.querySelectorAll('.tab-btn');
                const allTabContents = document.querySelectorAll('.tab-content');
                
                const tabName = button.dataset.tab;
                const targetTabId = button.dataset.target || `${tabName}Tab`;
                const targetTab = document.getElementById(targetTabId);

                // Null-safe check with logging
                if (!targetTab) {
                    console.warn('[tabs] targetTab not found', { 
                        tabName, 
                        targetTabId,
                        attemptedId: targetTabId,
                        button: button
                    });
                    return; // Prevent crash so app keeps functioning
                }

                // Remove active class from all tabs
                allTabButtons.forEach(btn => btn.classList.remove('active'));
                allTabContents.forEach(content => content.classList.remove('active'));

                // Add active class to selected tab
                button.classList.add('active');
                targetTab.classList.add('active');

                // Update app state
                AppState.currentTab = tabName;
                
                // If switching to Market Intel tab, update all charts after tab is visible
                if (tabName === 'market-intel') {
                    // Force a reflow to ensure tab is visible
                    void targetTab.offsetHeight;
                    
                    // Use requestAnimationFrame to ensure DOM is fully rendered
                    requestAnimationFrame(() => {
                        setTimeout(() => {
                            console.log('Switching to Market Intel tab, updating charts...');
                            const marketSizeCanvas = document.getElementById('marketSizeChart');
                            const marketShareCanvas = document.getElementById('marketShareChart');
                            console.log('Canvas elements found:', {
                                marketSize: !!marketSizeCanvas,
                                marketShare: !!marketShareCanvas,
                                marketSizeVisible: marketSizeCanvas ? marketSizeCanvas.offsetParent !== null : false,
                                marketShareVisible: marketShareCanvas ? marketShareCanvas.offsetParent !== null : false
                            });
                            ChartManager.updateCharts();
                            // NOTE: Removed news recalc hook here - layout is now fixed-height,
                            // so charts don't change sidebar height anymore
                        }, 150);
                    });
                }
            });
        });
    },

    // Initialize search functionalities
    initializeSearches() {
        // Initialize PDF viewer controls
        this.initializePDFViewer();
    },

    // Initialize PDF Viewer controls
    initializePDFViewer() {
        const backButton = document.getElementById('backToLibrary');
        const downloadButton = document.getElementById('downloadPdf');
        const printButton = document.getElementById('printPdf');
        const downloadErrorButton = document.getElementById('downloadErrorPdf');

        // Back to library
        backButton.addEventListener('click', () => {
            this.closePDFViewer();
        });

        // Download PDF
        downloadButton.addEventListener('click', () => {
            if (AppState.currentReport) {
                const link = document.createElement('a');
                link.href = AppState.currentReport.pdf_url;
                link.download = AppState.currentReport.title + '.pdf';
                link.click();
            }
        });

        // Print PDF
        printButton.addEventListener('click', () => {
            const iframe = document.getElementById('pdfFrame');
            if (iframe.contentWindow) {
                iframe.contentWindow.print();
            }
        });

        // Download from error screen
        downloadErrorButton.addEventListener('click', () => {
            if (AppState.currentReport) {
                const link = document.createElement('a');
                link.href = AppState.currentReport.pdf_url;
                link.download = AppState.currentReport.title + '.pdf';
                link.click();
            }
        });
    },

    // Render Report Library
    renderReportLibrary() {
        const reportGrid = document.getElementById('reportGrid');
        const reports = AppState.reportsData;

        if (reports.length === 0) {
            reportGrid.innerHTML = '<p class="placeholder-text">No reports available</p>';
            return;
        }

        let html = '';
        reports.forEach(report => {
            html += `
                <div class="report-card" data-report-id="${report.id}">
                    <img src="${report.thumbnail_url}" alt="${report.title}" class="report-thumbnail">
                    <div class="report-info">
                        <div class="report-title">${report.title}</div>
                        <div class="report-meta">
                            <span class="report-date">
                                <i class="fas fa-calendar"></i>
                                ${report.date_published}
                            </span>
                            <span class="report-category">${report.category}</span>
                        </div>
                    </div>
                </div>
            `;
        });

        reportGrid.innerHTML = html;

        // Add click handlers to report cards
        document.querySelectorAll('.report-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const reportId = card.dataset.reportId;
                const report = reports.find(r => r.id === reportId);
                if (report) {
                    this.openPDFViewer(report);
                }
            });
        });
    },

    // Open PDF Viewer
    openPDFViewer(report) {
        AppState.currentReport = report;

        // Hide library, show viewer
        document.getElementById('reportLibrary').style.display = 'none';
        document.getElementById('pdfViewer').classList.remove('hidden');

        // Set title
        document.getElementById('pdfTitle').textContent = report.title;

        // Show loader
        const loader = document.getElementById('pdfLoader');
        const frame = document.getElementById('pdfFrame');
        const error = document.getElementById('pdfError');

        loader.classList.remove('hidden');
        error.classList.add('hidden');
        frame.style.display = 'none';

        // Load PDF in iframe
        frame.src = report.pdf_url;

        // Handle load
        frame.onload = () => {
            setTimeout(() => {
                loader.classList.add('hidden');
                frame.style.display = 'block';
            }, 500);
        };

        // Handle error
        frame.onerror = () => {
            loader.classList.add('hidden');
            error.classList.remove('hidden');
        };

        // Fallback timeout
        setTimeout(() => {
            if (!loader.classList.contains('hidden')) {
                loader.classList.add('hidden');
                frame.style.display = 'block';
            }
        }, 3000);
    },

    // Close PDF Viewer
    closePDFViewer() {
        // Show library, hide viewer
        document.getElementById('reportLibrary').style.display = 'block';
        document.getElementById('pdfViewer').classList.add('hidden');

        // Clear iframe
        document.getElementById('pdfFrame').src = '';
        AppState.currentReport = null;
    },

    // Initialize Benchmark Sub-tabs
    initializeBenchmarkSubtabs() {
        const subtabButtons = document.querySelectorAll('.vertical-tab-btn');
        
        subtabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const subtabId = button.dataset.subtab;
                
                // Remove active class from all buttons
                subtabButtons.forEach(btn => btn.classList.remove('active'));
                
                // Add active class to clicked button
                button.classList.add('active');
                
                // Update state
                AppState.currentBenchmarkSubtab = subtabId;
                
                // Render the selected sub-tab content
                this.renderBenchmarkSubtab(subtabId);
            });
        });
        
        // Render initial sub-tab
        this.renderBenchmarkSubtab(AppState.currentBenchmarkSubtab);
    },

    // Render Benchmarks tab content (called from main tabs)
    renderBenchmarks() {
        // Render the current active sub-tab
        this.renderBenchmarkSubtab(AppState.currentBenchmarkSubtab);
    },

    // Render specific benchmark sub-tab
    renderBenchmarkSubtab(subtabId) {
        const container = document.getElementById('benchmarkTableContainer');
        const benchmarkData = AppState.getBenchmarkDataForSubtab(subtabId);

        if (!benchmarkData || !benchmarkData.records || benchmarkData.records.length === 0) {
            container.innerHTML = `
                <div class="benchmark-empty-state">
                    <i class="fas fa-table"></i>
                    <p>No data available for this category</p>
                    <p style="font-size: 14px; color: #666; margin-top: 10px;">Upload benchmark data from the Admin Dashboard</p>
                </div>
            `;
            return;
        }

        // Render dynamic table based on columns
        this.renderDynamicBenchmarkTable(benchmarkData);
    },
    
    // Render dynamic benchmark table with variable columns
    // Uses new structure: header (purple bar) + table-head (column headers) + table-body (rows scroll)
    renderDynamicBenchmarkTable(benchmarkData) {
        const container = document.getElementById('benchmarkTableContainer');
        const { records, columns, topic } = benchmarkData;
        
        // Build column header cells
        const headerCells = columns.map(col => `<th>${col}</th>`).join('');
        
        // Build table rows
        const bodyRows = records.map(record => {
            const cells = columns.map(col => {
                let value = record[col];
                
                // Format value based on type
                if (typeof value === 'number') {
                    // Check if it's a percentage (0-1 range) or large number
                    if (value >= 0 && value <= 1 && col.toLowerCase().includes('rate')) {
                        value = (value * 100).toFixed(1) + '%';
                    } else if (value > 100) {
                        value = value.toLocaleString('en-IN');
                    }
                }
                
                return `<td>${value !== null && value !== undefined ? value : 'N/A'}</td>`;
            }).join('');
            
            return `<tr>${cells}</tr>`;
        }).join('');
        
        // Build complete table with new structure:
        // - benchmark-table-header: purple title bar (fixed)
        // - benchmark-table-head: column headers (fixed)
        // - benchmark-table-body: data rows (scrolls)
        container.innerHTML = `
            <div class="benchmark-table-wrapper">
                <div class="benchmark-table-header">
                    <h3><i class="fas fa-chart-bar"></i> ${topic}</h3>
                    <span class="record-count">${records.length} records</span>
                </div>
                <div class="benchmark-table-head">
                    <table>
                        <thead>
                            <tr>${headerCells}</tr>
                        </thead>
                    </table>
                </div>
                <div class="benchmark-table-body">
                    <table>
                        <tbody>
                            ${bodyRows}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    // Render Sales Force Benchmarks with accordion sections
    renderSalesForceBenchmarks(sections) {
        const container = document.getElementById('benchmarkTableContainer');
        let html = '';

        sections.forEach((section, index) => {
            const sectionId = `section-${index}`;
            html += `
                <div class="benchmark-accordion-section">
                    <div class="accordion-header" onclick="App.toggleAccordion('${sectionId}')">
                        <h3>${section.section}</h3>
                        <i class="fas fa-chevron-down accordion-icon"></i>
                    </div>
                    <div id="${sectionId}" class="accordion-body">
                        ${this.generateSectionTable(section.section, section.data)}
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    },

    // Generate table for a specific section
    generateSectionTable(sectionTitle, data) {
        if (!data || data.length === 0) return '<p class="placeholder-text">No data available</p>';

        if (sectionTitle === 'Role Benchmarking') {
            return this.generateRoleBenchmarkingTable(data);
        } else if (sectionTitle === 'HCP Segmentation & Coverage Strategy') {
            return this.generateHCPSegmentationTable(data);
        }

        // Fallback to standard table
        return this.generateStandardTable(data);
    },

    // Generate Role Benchmarking table with gap visualizations
    generateRoleBenchmarkingTable(data) {
        let html = '<div class="benchmark-table"><table>';
        html += '<thead><tr>';
        html += '<th>Role</th><th>Coverage Target</th><th>HCP Count</th><th>Calls/Day</th>';
        html += '<th>Current (India)</th><th>Target (India)</th><th>Global Best Practice</th>';
        html += '</tr></thead><tbody>';

        data.forEach(row => {
            html += '<tr>';
            html += `<td><strong>${row.role}</strong></td>`;
            html += `<td>${row.coverage_target}</td>`;
            html += `<td>${row.hcp_count}</td>`;
            html += `<td>${row.calls_per_day}</td>`;
            html += `<td>${row.current_india}</td>`;
            html += `<td>${row.target_india}</td>`;
            html += `<td>${row.global_best_practice}</td>`;
            html += '</tr>';
        });

        html += '</tbody></table></div>';
        return html;
    },

    // Generate HCP Segmentation table with priority indicators
    generateHCPSegmentationTable(data) {
        let html = '<div class="benchmark-table"><table>';
        html += '<thead><tr>';
        html += '<th>Tier</th><th>Description</th><th>HCP Count</th>';
        html += '<th>Coverage Priority</th><th>Call Frequency</th>';
        html += '<th>Channel Mix</th><th>Revenue Contribution</th>';
        html += '</tr></thead><tbody>';

        data.forEach(row => {
            // Determine priority level
            const priority = parseInt(row.coverage_priority);
            let priorityClass = 'priority-minimal';
            if (priority >= 95) priorityClass = 'priority-high';
            else if (priority >= 80) priorityClass = 'priority-medium';
            else if (priority >= 60) priorityClass = 'priority-low';

            // Parse channel mix for badges
            const channels = row.channel_mix.split('+').map(c => c.trim());
            let channelHtml = '<div class="channel-mix">';
            channels.forEach(channel => {
                const channelClass = channel.toLowerCase().replace(/\s+/g, '-');
                channelHtml += `<span class="channel-badge channel-${channelClass}">${channel}</span>`;
            });
            channelHtml += '</div>';

            html += '<tr>';
            html += `<td><strong>${row.tier}</strong></td>`;
            html += `<td>${row.description}</td>`;
            html += `<td>${row.hcp_count}</td>`;
            html += `<td><span class="priority-indicator ${priorityClass}">${row.coverage_priority}</span></td>`;
            html += `<td>${row.call_frequency}</td>`;
            html += `<td>${channelHtml}</td>`;
            html += `<td>${row.revenue_contribution}</td>`;
            html += '</tr>';
        });

        html += '</tbody></table></div>';
        return html;
    },

    // Standard table rendering for other benchmark tabs
    renderStandardBenchmarkTable(tableData) {
        const container = document.getElementById('benchmarkTableContainer');
        const columns = Object.keys(tableData[0]);
        
        let html = '<div class="benchmark-table"><table>';
        html += '<thead><tr>';
        columns.forEach(col => {
            const headerText = col.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            html += `<th>${headerText}</th>`;
        });
        html += '</tr></thead><tbody>';
        
        tableData.forEach(row => {
            html += '<tr>';
            columns.forEach(col => {
                const value = row[col];
                let className = '';
                
                if (col.toLowerCase().includes('current') || col.toLowerCase().includes('value') || 
                    col.toLowerCase().includes('target') || col.toLowerCase().includes('rate')) {
                    className = 'numeric';
                }
                
                if (col.toLowerCase().includes('status')) {
                    className = 'status';
                    if (value && (value.toLowerCase().includes('above') || value.toLowerCase().includes('on track'))) {
                        className += ' positive';
                    } else if (value && value.toLowerCase().includes('below')) {
                        className += ' negative';
                    } else {
                        className += ' neutral';
                    }
                }
                
                html += `<td class="${className}">${value || '-'}</td>`;
            });
            html += '</tr>';
        });
        html += '</tbody></table></div>';
        container.innerHTML = html;
    },

    // Generate standard table (fallback)
    generateStandardTable(data) {
        const columns = Object.keys(data[0]);
        let html = '<div class="benchmark-table"><table><thead><tr>';
        columns.forEach(col => {
            const headerText = col.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            html += `<th>${headerText}</th>`;
        });
        html += '</tr></thead><tbody>';
        data.forEach(row => {
            html += '<tr>';
            columns.forEach(col => html += `<td>${row[col] || '-'}</td>`);
            html += '</tr>';
        });
        html += '</tbody></table></div>';
        return html;
    },

    // Toggle accordion section
    toggleAccordion(sectionId) {
        const section = document.getElementById(sectionId);
        const header = section.previousElementSibling;
        
        section.classList.toggle('collapsed');
        header.classList.toggle('collapsed');
    },

    // Update Competitors section with current therapy area (now in Market Intel tab)
    updateCompetitorsTab(therapyName) {
        // Update legacy therapy area label if it exists
        const competitorsTherapyEl = document.getElementById('competitorsTherapyArea');
        if (competitorsTherapyEl) {
            competitorsTherapyEl.textContent = therapyName;
        }
        
        // Update data range info
        const dataRangeEl = document.getElementById('competitorDataRange');
        if (dataRangeEl) {
            dataRangeEl.textContent = `Indian ${therapyName} Market Competitive Landscape`;
        }
    },

    // Initialize Market Intel sub-tabs (icon buttons)
    initializeMarketIntelSubtabs() {
        const subtabButtons = document.querySelectorAll('.intel-subtab-btn');
        const subtabContents = document.querySelectorAll('.intel-subtab-content');

        subtabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const targetSubtab = button.dataset.subtab;

                // Remove active class from all buttons and contents
                subtabButtons.forEach(btn => btn.classList.remove('active'));
                subtabContents.forEach(content => content.classList.remove('active'));

                // Add active class to clicked button
                button.classList.add('active');

                // Show corresponding content
                let targetId;
                switch(targetSubtab) {
                    case 'size-segments':
                        targetId = 'sizeSegmentsSubtab';
                        break;
                    case 'geo-share':
                        targetId = 'geoShareSubtab';
                        break;
                    case 'competitor-intel':
                        targetId = 'competitorIntelSubtab';
                        break;
                }

                const targetContent = document.getElementById(targetId);
                if (targetContent) {
                    targetContent.classList.add('active');
                }

                // Update charts after switching (with delay for visibility)
                setTimeout(() => {
                    if (targetSubtab === 'size-segments') {
                        // Update both charts for combined Size and Segments tab
                        ChartManager.updateCharts();
                    } else if (targetSubtab === 'geo-share') {
                        // Initialize Regional Insights if not already done
                        if (window.RegionalInsights && AppState.currentTherapy) {
                            RegionalInsights.initialize(AppState.currentTherapy);
                        }
                    } else if (targetSubtab === 'competitor-intel') {
                        // Initialize Competitor Intel with current therapy area
                        if (typeof CompetitorIntel !== 'undefined' && AppState.currentTherapy) {
                            CompetitorIntel.loadData(AppState.currentTherapy);
                        }
                    }
                }, 100);
            });
        });
    },

    // Initialize HCP Database with comprehensive search (UPDATED)
    async initializeHCPDatabase() {
        console.log('Initializing HCP Database...');
        
        // Initialize map
        if (!MapManager.map) {
            MapManager.initialize();
        }
        
        // Load therapy area keys for dropdown
        const therapyKeys = await API.getTherapyAreaKeys();
        this.populateTherapyAreaFilter(therapyKeys);
        
        // Load initial data
        await this.searchAndRenderHCP();
        
        // Attach event listeners
        this.attachHCPEventListeners();
    },
    
    // Populate therapy area filter dropdown
    populateTherapyAreaFilter(keys) {
        const filterDropdown = document.getElementById('therapyAreaFilter');
        if (!filterDropdown) return;
        
        // Keep "All Therapy Areas" option and add therapy area keys
        let html = '<option value="">All Therapy Areas</option>';
        keys.forEach(key => {
            html += `<option value="${key}">${key}</option>`;
        });
        filterDropdown.innerHTML = html;
        
        // Pre-select current therapy area from AppState
        const currentTherapy = AppState.currentTherapy;
        if (currentTherapy && keys.includes(currentTherapy)) {
            filterDropdown.value = currentTherapy;
        }
    },

    // Search and render HCP results (NEW COMPREHENSIVE VERSION)
    async searchAndRenderHCP() {
        const query = document.getElementById('hcpSearch').value.trim();
        const therapyAreaKey = document.getElementById('therapyAreaFilter').value;
        
        // Show loading state
        const hcpList = document.getElementById('hcpList');
        hcpList.innerHTML = '<div class="loading-state"><i class="fas fa-spinner fa-spin"></i> Loading...</div>';
        
        // Fetch results
        const result = await API.searchHCPDatabase(query, therapyAreaKey);
        const locations = result.data || [];
        
        // Store in AppState for access by other methods
        AppState.hcpLocations = locations;
        
        // Update results count
        document.getElementById('resultsNumber').textContent = locations.length;
        
        // Render location cards
        this.renderHCPCards(locations);
        
        // Update map markers
        MapManager.addMarkers(locations);
        
        // DO NOT auto-zoom - keep map focused on India
        // Users can manually zoom/pan to see markers or click "Reset View" button
        // Removed: MapManager.zoomToBounds(validLocations)
    },

    // Render HCP result cards (NEW COMPREHENSIVE VERSION)
    renderHCPCards(locations) {
        const listContainer = document.getElementById('hcpList');
        
        if (locations.length === 0) {
            listContainer.innerHTML = `
                <div class="empty-state" style="text-align: center; padding: 60px 20px; color: #999;">
                    <i class="fas fa-search" style="font-size: 48px; margin-bottom: 16px; opacity: 0.3;"></i>
                    <h3 style="font-size: 18px; color: #666; margin-bottom: 8px;">No facilities found</h3>
                    <p style="font-size: 14px;">Try adjusting your search criteria</p>
                </div>
            `;
            return;
        }
        
        listContainer.innerHTML = locations.map(loc => this.createHCPCardHTML(loc)).join('');
        
        // Attach card click handlers
        locations.forEach(loc => {
            const card = document.querySelector(`[data-location-id="${loc.id}"]`);
            if (card) {
                card.addEventListener('click', (e) => {
                    // Don't trigger if clicking on a button
                    if (!e.target.closest('button')) {
                        this.onLocationCardClick(loc.id);
                    }
                });
            }
        });
    },
    
    // Create HCP card HTML (MATCHES SCREENSHOT EXACTLY)
    createHCPCardHTML(location) {
        const {
            id,
            hospital_clinic_name,
            city_state,
            city,
            state,
            hospital_type,
            full_address,
            phone_numbers = [],
            email,
            website,
            therapy_areas = [],
            hcp_count,
            latitude,
            longitude
        } = location;
        
        // Hospital type icon mapping
        const typeIcons = {
            'Clinic': 'fa-user-md',
            'Hospital': 'fa-hospital',
            'Medical College': 'fa-graduation-cap'
        };
        const typeIcon = typeIcons[hospital_type] || 'fa-hospital';
        
        // Format city/state display
        const locationDisplay = city_state || `${city || ''}, ${state || ''}`;
        
        // First phone number
        const firstPhone = phone_numbers && phone_numbers.length > 0 ? phone_numbers[0] : null;
        const hasMorePhones = phone_numbers && phone_numbers.length > 1;
        
        // First 3 therapy areas
        const visibleTherapies = therapy_areas ? therapy_areas.slice(0, 3) : [];
        const hasMoreTherapies = therapy_areas && therapy_areas.length > 3;
        
        // Format website URL
        const websiteUrl = website ? (website.startsWith('http') ? website : `https://${website}`) : null;
        
        return `
            <div class="hcp-card" data-location-id="${id}">
                <!-- Card Header -->
                <div class="hcp-card-header">
                    <div class="title-container">
                        <div class="hcp-card-title">${hospital_clinic_name || 'Facility'}</div>
                        <div class="hcp-card-subtitle">
                            <i class="fas fa-map-marker-alt"></i>
                            ${locationDisplay}
                        </div>
                    </div>
                    ${hospital_type ? `<i class="fas ${typeIcon} hospital-type-icon"></i>` : ''}
                </div>
                
                <!-- Card Info -->
                <div class="hcp-card-info">
                    <!-- Phone -->
                    ${firstPhone ? `
                        <div class="info-row">
                            <i class="fas fa-phone"></i>
                            <span>${firstPhone}</span>
                            ${hasMorePhones ? `
                                <button class="phone-more-btn" onclick="event.stopPropagation(); App.showPhonePopover(event, '${id}')" title="${phone_numbers.length - 1} more phone number${phone_numbers.length - 1 === 1 ? '' : 's'}">
                                    <span>+${phone_numbers.length - 1}</span>
                                </button>
                            ` : ''}
                        </div>
                    ` : ''}
                    
                    <!-- Website -->
                    ${websiteUrl ? `
                        <div class="info-row">
                            <i class="fas fa-globe"></i>
                            <a href="${websiteUrl}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">
                                ${website}
                            </a>
                        </div>
                    ` : ''}
                    
                    <!-- Email -->
                    ${email ? `
                        <div class="info-row">
                            <i class="fas fa-envelope"></i>
                            <a href="mailto:${email}" onclick="event.stopPropagation()">
                                ${email}
                            </a>
                        </div>
                    ` : ''}
                </div>
                
                <!-- Therapy Area Pills -->
                ${therapy_areas && therapy_areas.length > 0 ? `
                    <div class="therapy-pills-row">
                        ${visibleTherapies.map(area => `<span class="therapy-pill">${area}</span>`).join('')}
                        ${hasMoreTherapies ? `
                            <button class="therapy-more-btn" onclick="event.stopPropagation(); App.showTherapyPopover(event, '${id}')" title="${therapy_areas.length - 3} more therapy area${therapy_areas.length - 3 === 1 ? '' : 's'}">
                                <span>+${therapy_areas.length - 3}</span>
                            </button>
                        ` : ''}
                    </div>
                ` : ''}
                
                <!-- Badges Row -->
                <div class="badges-row">
                    <!-- HCP Count Badge -->
                    ${hcp_count ? `
                        <div class="hcp-badge" onclick="event.stopPropagation(); App.showHCPDetailsPopover(event, '${id}')" title="Click to view ${hcp_count} healthcare providers">
                            <i class="fas fa-user-md"></i>
                            <span>${hcp_count} Healthcare ${hcp_count === 1 ? 'Provider' : 'Providers'}</span>
                        </div>
                    ` : ''}
                    
                    <!-- Facilities Badge -->
                    <div class="hcp-badge" onclick="event.stopPropagation(); App.showFacilitiesPopover(event, '${id}')" title="View facility infrastructure details">
                        <i class="fas fa-building"></i>
                        <span>Facility Details</span>
                    </div>
                </div>
                
                <!-- Full Address (de-emphasized since city/state shown above) -->
                ${full_address && full_address !== locationDisplay ? `
                    <div class="full-address-row">
                        <i class="fas fa-map-pin"></i>
                        <span style="flex: 1;">${full_address}</span>
                    </div>
                ` : ''}
                
                <!-- Missing Location Indicator -->
                ${!latitude || !longitude ? `
                    <div style="margin-top: 12px; padding: 8px; background: #fff3cd; border: 1px solid #ffc107; border-radius: 4px; font-size: 12px; color: #856404;">
                        <i class="fas fa-exclamation-triangle"></i> No map location available
                    </div>
                ` : ''}
            </div>
        `;
    },
    
    // Show popover for additional phones
    showPhonePopover(event, locationId) {
        const location = AppState.hcpLocations.find(loc => loc.id === locationId);
        if (!location || !location.phone_numbers) return;
        
        const phones = location.phone_numbers.slice(1); // Skip first phone
        
        const popoverHTML = `
            <div class="hcp-popover" id="phonePopover">
                <div class="popover-header">Additional Phone Numbers</div>
                <div class="popover-content">
                    ${phones.map((phone, i) => `
                        <div class="phone-list-item">
                            <strong>Phone ${i + 2}:</strong> ${phone}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        this.showPopover(event.target, popoverHTML);
    },
    
    // Show popover for additional therapy areas
    showTherapyPopover(event, locationId) {
        const location = AppState.hcpLocations.find(loc => loc.id === locationId);
        if (!location || !location.therapy_areas) return;
        
        const therapies = location.therapy_areas.slice(3); // Skip first 3
        
        const popoverHTML = `
            <div class="hcp-popover" id="therapyPopover">
                <div class="popover-header">Additional Therapy Areas</div>
                <div class="popover-content">
                    ${therapies.map(therapy => `
                        <div class="therapy-list-item">${therapy}</div>
                    `).join('')}
                </div>
            </div>
        `;
        
        this.showPopover(event.target, popoverHTML);
    },
    
    // Show popover for HCP details
    showHCPDetailsPopover(event, locationId) {
        // For now, show empty state (doctor details not in current dataset)
        const popoverHTML = `
            <div class="hcp-popover" id="hcpDetailsPopover">
                <div class="popover-header">HCP Details</div>
                <div class="popover-content">
                    <p style="color: #999; font-style: italic; padding: 12px;">
                        No HCP details available yet.
                    </p>
                </div>
            </div>
        `;
        
        this.showPopover(event.target, popoverHTML);
    },
    
    // Show popover for facilities
    showFacilitiesPopover(event, locationId) {
        const popoverHTML = `
            <div class="hcp-popover" id="facilitiesPopover">
                <div class="popover-header">Facilities</div>
                <div class="popover-content">
                    <p style="color: #999; font-style: italic; padding: 12px;">
                        Facilities data coming soon.
                    </p>
                </div>
            </div>
        `;
        
        this.showPopover(event.target, popoverHTML);
    },
    
    // Generic popover display
    showPopover(triggerElement, htmlContent) {
        // Remove any existing popover
        const existingPopover = document.querySelector('.hcp-popover');
        if (existingPopover) {
            existingPopover.remove();
        }
        
        // Create popover
        const popoverDiv = document.createElement('div');
        popoverDiv.innerHTML = htmlContent;
        const popover = popoverDiv.firstElementChild;
        
        // Position popover
        document.body.appendChild(popover);
        const rect = triggerElement.getBoundingClientRect();
        popover.style.position = 'fixed';
        popover.style.top = `${rect.bottom + 8}px`;
        popover.style.left = `${rect.left}px`;
        
        // Adjust if popover goes off-screen
        setTimeout(() => {
            const popoverRect = popover.getBoundingClientRect();
            if (popoverRect.right > window.innerWidth) {
                popover.style.left = `${window.innerWidth - popoverRect.width - 16}px`;
            }
            if (popoverRect.bottom > window.innerHeight) {
                popover.style.top = `${rect.top - popoverRect.height - 8}px`;
            }
        }, 10);
        
        // Close on click outside
        setTimeout(() => {
            document.addEventListener('click', function closePopover(e) {
                if (!popover.contains(e.target) && e.target !== triggerElement) {
                    popover.remove();
                    document.removeEventListener('click', closePopover);
                }
            });
        }, 100);
    },
    
    // Attach HCP event listeners
    attachHCPEventListeners() {
        // Search input (debounced)
        const searchInput = document.getElementById('hcpSearch');
        let searchTimeout;
        searchInput.addEventListener('input', () => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                this.searchAndRenderHCP();
            }, 300);
        });
        
        // Therapy area filter
        const therapyFilter = document.getElementById('therapyAreaFilter');
        therapyFilter.addEventListener('change', () => {
            this.searchAndRenderHCP();
        });
        
        // Clear search button
        const clearBtn = document.getElementById('clearHCPSearch');
        clearBtn.addEventListener('click', () => {
            searchInput.value = '';
            // Reset to current therapy area instead of "All Therapy Areas"
            const currentTherapy = AppState.currentTherapy;
            therapyFilter.value = currentTherapy || '';
            this.searchAndRenderHCP();
        });
        
        // Map controls
        const resetBtn = document.getElementById('resetMapView');
        const clusterBtn = document.getElementById('toggleClusters');
        
        resetBtn.addEventListener('click', () => {
            MapManager.resetView();
        });
        
        clusterBtn.addEventListener('click', () => {
            MapManager.toggleClustering();
            const toggleText = document.getElementById('clusterToggleText');
            toggleText.textContent = MapManager.clusteringEnabled ? 'Cluster: On' : 'Cluster: Off';
        });
    },
    
    // Handle location card click - zoom map to location
    onLocationCardClick(locationId) {
        const location = AppState.hcpLocations.find(loc => loc.id === locationId);
        if (location) {
            // Only zoom to map if location has coordinates
            if (location.latitude && location.longitude) {
                MapManager.zoomToLocation(location);
            }
            
            // Highlight selected card (always do this)
            document.querySelectorAll('.hcp-card').forEach(card => {
                card.classList.remove('selected');
            });
            const selectedCard = document.querySelector(`[data-location-id="${locationId}"]`);
            if (selectedCard) {
                selectedCard.classList.add('selected');
            }
        }
    },

    /**
     * Initialize expand/collapse buttons
     */
    initializeExpandButtons() {
        const mainLayout = document.querySelector('.main-layout');
        const expandMainContentBtn = document.getElementById('expandMainContent');
        const mainContentCard = document.getElementById('mainContentCard');

        let contentExpanded = false;

        // Main Content expand button
        if (expandMainContentBtn) {
            expandMainContentBtn.addEventListener('click', () => {
                // Notify ChartManager that layout transition is starting
                // This prevents chart recreation during the animation
                ChartManager.onExpandCollapseStart();
                
                if (contentExpanded) {
                    // Collapse
                    mainLayout.classList.remove('content-expanded');
                    expandMainContentBtn.classList.remove('expanded');
                    expandMainContentBtn.title = 'Expand';
                    contentExpanded = false;
                    
                    // Rx Behavior charts still use timeout (they have their own resize logic)
                    setTimeout(() => {
                        if (typeof RxBehavior !== 'undefined' && RxBehavior.state.initialized) {
                            RxBehavior.resizeCharts();
                        }
                    }, 350);
                } else {
                    // Expand
                    mainLayout.classList.add('content-expanded');
                    expandMainContentBtn.classList.add('expanded');
                    expandMainContentBtn.title = 'Collapse';
                    contentExpanded = true;
                    
                    // Rx Behavior charts still use timeout (they have their own resize logic)
                    setTimeout(() => {
                        if (typeof RxBehavior !== 'undefined' && RxBehavior.state.initialized) {
                            RxBehavior.resizeCharts();
                        }
                    }, 350);
                }
            });
        }
    },

    // Load Market Intel commentary
    async loadMarketIntelCommentary() {
        const therapyArea = AppState.currentTherapy;
        if (!therapyArea) return;

        try {
            // Fetch commentary for market size & growth
            const marketSizeResponse = await fetch(
                `tables/market_intel_commentary?search=${encodeURIComponent(therapyArea)}&limit=100`
            );
            const marketSizeData = await marketSizeResponse.json();
            
            // Filter and display market size commentary
            const marketSizeCommentary = marketSizeData.data.find(
                c => c.therapy_area === therapyArea && c.section === 'market_size_growth'
            );
            
            this.displayCommentary('marketSizeCommentary', 'marketSizeLastUpdated', marketSizeCommentary);
            
            // Filter and display market shares commentary
            const marketSharesCommentary = marketSizeData.data.find(
                c => c.therapy_area === therapyArea && c.section === 'market_shares'
            );
            
            this.displayCommentary('marketShareCommentary', 'marketShareLastUpdated', marketSharesCommentary);
        } catch (error) {
            console.error('Error loading Market Intel commentary:', error);
        }
    },

    // Display commentary in UI
    displayCommentary(commentaryId, lastUpdatedId, commentaryData) {
        const commentaryEl = document.getElementById(commentaryId);
        const lastUpdatedEl = document.getElementById(lastUpdatedId);
        
        if (!commentaryEl || !lastUpdatedEl) return;
        
        if (commentaryData && commentaryData.commentary) {
            commentaryEl.innerHTML = commentaryData.commentary;
            
            // Format last updated date
            const date = new Date(commentaryData.last_updated);
            const formattedDate = date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
            lastUpdatedEl.textContent = `Updated: ${formattedDate}`;
        } else {
            commentaryEl.innerHTML = '<p class="placeholder-text">No commentary available yet. Quarterly insights will appear here.</p>';
            lastUpdatedEl.textContent = '-';
        }
    }
};

// ===================================
// NEWS FEED MODULE
// ===================================
const NewsFeed = {
    // State
    items: [],
    filtered: [],
    displayLimit: 50, // Higher initial limit to fill tall viewports
    filters: {
        search: '',
        geo: 'all',
        contentType: 'all',
        importantOnly: false
    },
    
    // DOM references
    elements: {},
    
    // Debounce timer
    searchDebounceTimer: null,
    
    // Initialize the news feed
    initialize() {
        if (!FEATURE_NEWS_FEED) {
            console.log('News feed feature is disabled');
            this.showComingSoon();
            return;
        }
        
        // Cache DOM elements
        this.elements = {
            panel: document.getElementById('newsPanel'),
            lastUpdated: document.getElementById('newsLastUpdated'),
            refreshBtn: document.getElementById('newsRefreshBtn'),
            searchInput: document.getElementById('newsSearch'),
            typeSelect: document.getElementById('newsTypeSelect'),
            geoSelect: document.getElementById('newsGeo'),
            importantOnly: document.getElementById('newsImportantOnly'),
            viewport: document.getElementById('newsListViewport'),  // NEW: viewport container
            list: document.getElementById('newsList'),
            loadMore: document.getElementById('newsLoadMore')
        };
        
        // Check if all required elements exist
        const missingElements = Object.entries(this.elements)
            .filter(([key, el]) => !el)
            .map(([key]) => key);
            
        if (missingElements.length > 0) {
            console.warn('News feed: Missing DOM elements:', missingElements);
            this.showComingSoon();
            return;
        }
        
        // Bind events
        this.bindEvents();
        
        // Initialize ResizeObserver to dynamically adjust items when viewport changes
        this.initResizeObserver();
        
        console.log('News feed initialized');
    },
    
    // Show coming soon message
    showComingSoon() {
        const panel = document.getElementById('newsPanel');
        if (panel) {
            panel.innerHTML = `
                <div class="sidebar-header">
                    <h2>News & Updates</h2>
                </div>
                <div class="news-placeholder">
                    <div class="empty-state">
                        <i class="fas fa-newspaper fa-3x" style="color: #ccc; margin-bottom: 15px;"></i>
                        <h3 style="color: #666; font-size: 16px; font-weight: 500;">Coming Soon</h3>
                        <p style="color: #999; font-size: 13px; margin-top: 8px;">Latest news and updates will appear here</p>
                    </div>
                </div>
            `;
        }
    },
    
    // Bind UI events
    bindEvents() {
        // Refresh button
        this.elements.refreshBtn.addEventListener('click', () => {
            this.refresh();
        });
        
        // Search input (debounced)
        this.elements.searchInput.addEventListener('input', (e) => {
            clearTimeout(this.searchDebounceTimer);
            this.searchDebounceTimer = setTimeout(() => {
                this.filters.search = e.target.value.trim().toLowerCase();
                this.applyFiltersAndRender();
            }, 300);
        });
        
        // Content type dropdown
        this.elements.typeSelect.addEventListener('change', (e) => {
            this.filters.contentType = e.target.value;
            this.applyFiltersAndRender();
        });
        
        // Geo dropdown
        this.elements.geoSelect.addEventListener('change', (e) => {
            this.filters.geo = e.target.value;
            this.applyFiltersAndRender();
        });
        
        // Important only checkbox
        this.elements.importantOnly.addEventListener('change', (e) => {
            this.filters.importantOnly = e.target.checked;
            this.applyFiltersAndRender();
        });
        
        // Load more button
        this.elements.loadMore.addEventListener('click', () => {
            this.displayLimit += 20;
            this.render();
        });
    },
    
    // Reload news for a specific therapy area
    async reloadForTherapy(therapyArea) {
        try {
            this.showLoading();
            
            // Load news items from AppState
            await AppState.loadNewsItems(therapyArea);
            this.items = AppState.newsItems || [];
            
            // Reset filters
            this.resetFilters();
            
            // Apply filters and render
            this.applyFiltersAndRender();
            
            // Update last updated timestamp
            this.updateLastUpdated();
            
        } catch (error) {
            console.error('Error reloading news feed:', error);
            this.showError('Failed to load news items');
        }
    },
    
    // Refresh current therapy area news
    async refresh() {
        const btn = this.elements.refreshBtn;
        btn.classList.add('spinning');
        
        try {
            await this.reloadForTherapy(AppState.currentTherapy);
        } finally {
            btn.classList.remove('spinning');
        }
    },
    
    // Reset filters to defaults
    resetFilters() {
        this.filters = {
            search: '',
            geo: 'all',
            contentType: 'all',
            importantOnly: false
        };
        this.displayLimit = 50; // Higher limit to fill tall viewports
        
        // Reset UI
        if (this.elements.searchInput) this.elements.searchInput.value = '';
        if (this.elements.geoSelect) this.elements.geoSelect.value = 'all';
        if (this.elements.importantOnly) this.elements.importantOnly.checked = false;
        
        // Reset type dropdown
        if (this.elements.typeSelect) this.elements.typeSelect.value = 'all';
    },
    
    // Apply filters and render
    applyFiltersAndRender() {
        this.filtered = this.applyFilters();
        this.displayLimit = 50; // Reset to higher limit when filtering
        this.render();
        // After render, ensure we have enough items to fill viewport
        this.ensureNewsFillsSpace();
    },
    
    // Apply filters to items
    applyFilters() {
        let filtered = [...this.items];
        
        // Search filter (title, source, snippet)
        if (this.filters.search) {
            filtered = filtered.filter(item => {
                const title = (item.title || '').toLowerCase();
                const source = (item.source_name || '').toLowerCase();
                const snippet = (item.snippet || '').toLowerCase();
                return title.includes(this.filters.search) || 
                       source.includes(this.filters.search) || 
                       snippet.includes(this.filters.search);
            });
        }
        
        // Geo filter
        if (this.filters.geo !== 'all') {
            filtered = filtered.filter(item => {
                const geo = (item.geo_label || '').toLowerCase();
                return geo === this.filters.geo;
            });
        }
        
        // Content type filter
        if (this.filters.contentType !== 'all') {
            filtered = filtered.filter(item => {
                const type = (item.content_type || '').toLowerCase();
                return type === this.filters.contentType;
            });
        }
        
        // Important only filter
        if (this.filters.importantOnly) {
            filtered = filtered.filter(item => item.is_important === true);
        }
        
        return filtered;
    },
    
    // Render news list
    render() {
        // Use dynamic limit based on viewport height
        const dynamicLimit = this.getNewsLimit();
        // Use the higher of displayLimit or dynamicLimit to ensure we fill space
        const effectiveLimit = Math.max(this.displayLimit, dynamicLimit);
        
        const itemsToShow = this.filtered.slice(0, effectiveLimit);
        const hasMore = this.filtered.length > effectiveLimit;
        
        if (this.filtered.length === 0) {
            this.showEmpty();
            return;
        }
        
        // Render items
        const html = itemsToShow.map(item => this.renderItemRow(item)).join('');
        this.elements.list.innerHTML = html;
        
        // Show/hide load more button
        this.elements.loadMore.style.display = hasMore ? 'block' : 'none';
        
        // Add click handlers to items
        this.elements.list.querySelectorAll('.news-item').forEach((el, index) => {
            el.addEventListener('click', () => {
                const item = itemsToShow[index];
                if (item.canonical_url) {
                    window.open(item.canonical_url, '_blank', 'noopener,noreferrer');
                }
            });
        });
        
        // Update displayLimit to match what we're showing
        this.displayLimit = effectiveLimit;
        
        // After initial render, check if we need more items to fill viewport
        // Use requestAnimationFrame to ensure DOM has updated
        requestAnimationFrame(() => {
            this.ensureNewsFillsSpace();
        });
    },
    
    // Render a single news item row
    renderItemRow(item) {
        const title = this.escapeHtml(item.title || 'Untitled');
        const source = this.escapeHtml(item.source_name || this.extractDomain(item.canonical_url) || 'Unknown source');
        const time = this.formatRelativeTime(item.published_at);
        const geo = (item.geo_label || '').toLowerCase(); // Backend data retained for later use
        const contentType = this.escapeHtml(item.content_type || 'news'); // Backend data retained for later use
        const isImportant = item.is_important === true;
        const imageUrl = item.image_url || '';
        
        // Build image HTML if available
        const imageHtml = imageUrl ? `
            <div class="news-item-image">
                <img src="${this.escapeHtml(imageUrl)}" alt="" loading="lazy" onerror="this.parentElement.style.display='none'">
            </div>
        ` : '';
        
        return `
            <div class="news-item ${imageUrl ? 'has-image' : ''}">
                ${imageHtml}
                <div class="news-item-content">
                    <div class="news-item-header">
                        <h4 class="news-item-title">${title}</h4>
                        ${isImportant ? '<span class="news-item-important-badge"><i class="fas fa-star"></i></span>' : ''}
                    </div>
                    <div class="news-item-meta">
                        <span class="news-item-source">${source}</span>
                        <span class="news-item-time">${time}</span>
                    </div>
                </div>
            </div>
        `;
        
        // Pills hidden from frontend - backend data (geo, contentType) retained for later use
        // Uncomment below to restore pills:
        // <div class="news-item-pills">
        //     ${geo ? `<span class="news-item-pill geo-${geo}">${geo}</span>` : ''}
        //     <span class="news-item-pill content-type">${contentType}</span>
        // </div>
    },
    
    // Show loading state
    showLoading() {
        this.elements.list.innerHTML = `
            <div class="news-loading">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading news...</p>
            </div>
        `;
        this.elements.loadMore.style.display = 'none';
    },
    
    // Show empty state
    showEmpty() {
        this.elements.list.innerHTML = `
            <div class="news-empty-state">
                <i class="fas fa-newspaper"></i>
                <h3>No news items found</h3>
                <p>Try adjusting your filters or check back later</p>
            </div>
        `;
        this.elements.loadMore.style.display = 'none';
    },
    
    // Show error state
    showError(message) {
        this.elements.list.innerHTML = `
            <div class="news-empty-state">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Error loading news</h3>
                <p>${this.escapeHtml(message)}</p>
            </div>
        `;
        this.elements.loadMore.style.display = 'none';
    },
    
    // Update last updated timestamp
    updateLastUpdated() {
        if (AppState.newsLastLoadedAt) {
            const time = this.formatRelativeTime(AppState.newsLastLoadedAt);
            this.elements.lastUpdated.textContent = `Last updated: ${time}`;
        } else {
            this.elements.lastUpdated.textContent = 'Not loaded yet';
        }
    },
    
    // Format relative time (e.g., "3h ago", "2d ago")
    formatRelativeTime(timestamp) {
        if (!timestamp) return 'Unknown';
        
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        
        const seconds = Math.floor(diff / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        
        if (days > 30) {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        } else if (days > 0) {
            return `${days}d ago`;
        } else if (hours > 0) {
            return `${hours}h ago`;
        } else if (minutes > 0) {
            return `${minutes}m ago`;
        } else {
            return 'Just now';
        }
    },
    
    // Extract domain from URL
    extractDomain(url) {
        if (!url) return null;
        try {
            const urlObj = new URL(url);
            return urlObj.hostname.replace('www.', '');
        } catch {
            return null;
        }
    },
    
    // Escape HTML to prevent XSS
    escapeHtml(unsafe) {
        if (!unsafe) return '';
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    },
    
    // ResizeObserver instance (only for viewport, not mainContentCard)
    resizeObserver: null,
    
    // Flag to prevent recursive calls
    isAdjustingSpace: false,
    
    /**
     * Get the dynamic news limit based on viewport height
     * Replaces any static slice(0, N) with computed cap
     * @returns {number} Maximum number of news items to show
     */
    getNewsLimit() {
        const viewport = this.elements.viewport || document.getElementById('newsListViewport');
        if (!viewport) return 12; // Fallback minimum
        
        // Get a sample rendered card to measure actual height
        const sampleCard = viewport.querySelector('.news-item, .news-card');
        const cardH = sampleCard ? sampleCard.getBoundingClientRect().height : 120;
        
        const viewportH = viewport.getBoundingClientRect().height;
        
        // Add a small buffer so we never see a gap due to rounding / varying card heights
        const buffer = 2;
        
        // If cards have vertical margins/gap, include estimate (margin-bottom: 10px on .news-item)
        const estimatedGap = 12;
        
        const perCard = Math.max(1, cardH + estimatedGap);
        return Math.max(12, Math.ceil(viewportH / perCard) + buffer);
    },
    
    /**
     * Compute how many news items are needed to fill the viewport
     * @param {HTMLElement} viewportEl - The news list container
     * @param {HTMLElement} itemEl - A sample news item (optional)
     * @returns {number} Number of items needed
     */
    computeNeededCount(viewportEl, itemEl) {
        const viewportHeight = viewportEl ? viewportEl.clientHeight : 400;
        // Estimate item height: use actual item or fallback to ~100px (news item + margin)
        const itemHeight = itemEl ? itemEl.getBoundingClientRect().height + 10 : 100;
        // Add buffer of 3 items to ensure no gaps
        return Math.ceil(viewportHeight / itemHeight) + 3;
    },
    
    /**
     * Ensure enough news items are rendered to fill the visible space
     * Called after tab switches, when mainContentCard resizes, and on window resize
     */
    ensureNewsFillsSpace() {
        // Prevent recursive calls
        if (this.isAdjustingSpace) return;
        if (!this.elements.viewport && !this.elements.list) return;
        
        // Use viewport (new) or list (fallback) for measurement
        const viewport = this.elements.viewport || this.elements.list;
        const firstItem = viewport.querySelector('.news-item');
        
        const needed = this.getNewsLimit();
        
        // If we need more items and have more available, increase limit and re-render
        if (this.displayLimit < needed && this.filtered.length > this.displayLimit) {
            this.isAdjustingSpace = true;
            this.displayLimit = Math.min(needed, this.filtered.length);
            this.renderItemsOnly(); // Use non-recursive render
            this.isAdjustingSpace = false;
        }
    },
    
    /**
     * Render items without triggering ensureNewsFillsSpace (to prevent recursion)
     */
    renderItemsOnly() {
        const itemsToShow = this.filtered.slice(0, this.displayLimit);
        const hasMore = this.filtered.length > this.displayLimit;
        
        if (this.filtered.length === 0) {
            this.showEmpty();
            return;
        }
        
        // Render items
        const html = itemsToShow.map(item => this.renderItemRow(item)).join('');
        this.elements.list.innerHTML = html;
        
        // Show/hide load more button
        this.elements.loadMore.style.display = hasMore ? 'block' : 'none';
        
        // Add click handlers to items
        this.elements.list.querySelectorAll('.news-item').forEach((el, index) => {
            el.addEventListener('click', () => {
                const item = itemsToShow[index];
                if (item.canonical_url) {
                    window.open(item.canonical_url, '_blank', 'noopener,noreferrer');
                }
            });
        });
    },
    
    /**
     * Initialize ResizeObserver to watch for viewport size changes
     * Only observes #newsListViewport (not mainContentCard - layout is now fixed-height)
     */
    initResizeObserver() {
        // Observer for news viewport only
        if (!this.resizeObserver && (this.elements.viewport || this.elements.list)) {
            this.resizeObserver = new ResizeObserver((entries) => {
                // Debounce resize handling
                clearTimeout(this.resizeTimeout);
                this.resizeTimeout = setTimeout(() => {
                    this.ensureNewsFillsSpace();
                }, 100);
            });
            
            // Observe viewport (preferred) or list (fallback)
            const target = this.elements.viewport || this.elements.list;
            this.resizeObserver.observe(target);
        }
        
        // NOTE: Removed mainContentObserver - layout is now fixed-height,
        // so right column height changes don't affect sidebar anymore
        
        // Also listen to window resize
        window.addEventListener('resize', () => {
            clearTimeout(this.windowResizeTimeout);
            this.windowResizeTimeout = setTimeout(() => {
                this.ensureNewsFillsSpace();
            }, 100);
        });
    },
    
    /**
     * Clean up ResizeObserver
     */
    destroyResizeObserver() {
        if (this.resizeObserver) {
            this.resizeObserver.disconnect();
            this.resizeObserver = null;
        }
    }
};

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    App.initialize();
});
