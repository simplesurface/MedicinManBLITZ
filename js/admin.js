/**
 * Admin Dashboard Application Logic
 * Handles admin-specific functionality and data management
 */

// Require admin authentication
if (!AuthService.requireAdmin()) {
    // Will redirect automatically if not admin
}

const AdminApp = {
    currentSection: 'overview',
    
    /**
     * Initialize admin dashboard
     */
    async initialize() {
        // Load user info
        this.loadUserInfo();
        
        // Initialize navigation
        this.initializeNavigation();
        
        // Initialize user menu
        this.initializeUserMenu();
        
        // Load stats
        await this.loadStatistics();
        
        // Initialize sections
        this.initializeDataUpload();
        this.initializeTherapyAreas();
        this.initializeHCPLocations();
        this.initializeReports();
        this.initializeTags();
        this.initializeUsers();
        
        console.log('Admin dashboard initialized');
    },
    
    /**
     * Load current user info into header
     */
    loadUserInfo() {
        const user = AuthService.getCurrentUser();
        if (!user) return;
        
        document.getElementById('userName').textContent = user.full_name;
        document.getElementById('userRole').textContent = user.role === 'admin' ? 'Administrator' : 'User';
        document.getElementById('userAvatar').src = user.avatar_url;
    },
    
    /**
     * Initialize sidebar navigation
     */
    initializeNavigation() {
        const navItems = document.querySelectorAll('.nav-item[data-section]');
        
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.dataset.section;
                this.navigateToSection(section);
            });
        });
        
        // Quick action navigation
        const actionBtns = document.querySelectorAll('.action-btn[data-navigate]');
        actionBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const section = btn.dataset.navigate;
                this.navigateToSection(section);
            });
        });
    },
    
    /**
     * Navigate to a section
     */
    navigateToSection(sectionName) {
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`.nav-item[data-section="${sectionName}"]`)?.classList.add('active');
        
        // Update content
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(`${sectionName}-section`)?.classList.add('active');
        
        this.currentSection = sectionName;
    },
    
    /**
     * Initialize user menu dropdown
     */
    initializeUserMenu() {
        const userMenuBtn = document.getElementById('userMenuBtn');
        const userDropdown = document.getElementById('userDropdown');
        const logoutBtn = document.getElementById('logoutBtn');
        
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
    
    /**
     * Load dashboard statistics
     */
    async loadStatistics() {
        try {
            // Fetch therapy areas count
            const therapyResult = await API.getTherapyAreas();
            document.getElementById('therapyCount').textContent = therapyResult.data?.length || 0;
            
            // Fetch HCP locations count
            const hcpResult = await fetch('tables/hcp_locations?limit=1000');
            const hcpData = await hcpResult.json();
            document.getElementById('hcpCount').textContent = hcpData.total || 0;
            
            // Fetch reports count
            const reportsResult = await API.getReports();
            document.getElementById('reportCount').textContent = reportsResult.data?.length || 0;
            
            // Fetch users count
            const usersResult = await fetch('tables/users?limit=1000');
            const usersData = await usersResult.json();
            document.getElementById('userCount').textContent = usersData.data?.filter(u => u.is_active).length || 0;
            
            // Load News Engine stats
            await this.loadNewsEngineStats();
        } catch (error) {
            console.error('Error loading statistics:', error);
        }
    },
    
    /**
     * Load News Engine health statistics
     */
    async loadNewsEngineStats() {
        try {
            // Fetch news items (limit to recent items for performance)
            const newsResult = await fetch('tables/news_items?limit=500&sort=-published_at');
            const newsData = await newsResult.json();
            
            if (newsData && newsData.data) {
                const items = newsData.data;
                const now = new Date();
                const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                
                // Count published today
                const publishedToday = items.filter(item => {
                    if (item.status !== 'published') return false;
                    const publishedAt = new Date(item.published_at);
                    return publishedAt >= todayStart;
                }).length;
                
                // Count needs review
                const needsReview = items.filter(item => item.status === 'needs_review').length;
                
                document.getElementById('newsPublishedTodayCount').textContent = publishedToday;
                document.getElementById('newsNeedsReviewCount').textContent = needsReview;
            }
            
            // Fetch last ingestion run status
            const runsResult = await fetch('tables/news_ingestion_runs?limit=1&sort=-started_at');
            const runsData = await runsResult.json();
            
            if (runsData && runsData.data && runsData.data.length > 0) {
                const lastRun = runsData.data[0];
                const statusEl = document.getElementById('newsLastRunStatus');
                const timeEl = document.getElementById('newsLastRunTime');
                
                // Set status with color coding
                if (lastRun.status === 'completed') {
                    statusEl.textContent = '✓ Success';
                    statusEl.style.color = '#10b981';
                } else if (lastRun.status === 'failed') {
                    statusEl.textContent = '✗ Failed';
                    statusEl.style.color = '#ef4444';
                } else if (lastRun.status === 'running') {
                    statusEl.textContent = '⟳ Running';
                    statusEl.style.color = '#3b82f6';
                } else {
                    statusEl.textContent = lastRun.status || 'Unknown';
                }
                
                // Format time
                if (lastRun.started_at) {
                    const runTime = new Date(lastRun.started_at);
                    const timeDiff = now - runTime;
                    const hoursAgo = Math.floor(timeDiff / (1000 * 60 * 60));
                    
                    if (hoursAgo < 1) {
                        timeEl.textContent = 'Just now';
                    } else if (hoursAgo < 24) {
                        timeEl.textContent = `${hoursAgo}h ago`;
                    } else {
                        const daysAgo = Math.floor(hoursAgo / 24);
                        timeEl.textContent = `${daysAgo}d ago`;
                    }
                }
            } else {
                document.getElementById('newsLastRunStatus').textContent = 'No runs';
                document.getElementById('newsLastRunTime').textContent = '--';
            }
        } catch (error) {
            console.error('Error loading news engine stats:', error);
            // Gracefully handle missing tables
            document.getElementById('newsPublishedTodayCount').textContent = '0';
            document.getElementById('newsNeedsReviewCount').textContent = '0';
            document.getElementById('newsLastRunStatus').textContent = 'N/A';
            document.getElementById('newsLastRunTime').textContent = 'Table not found';
        }
    },
    
    /**
     * Initialize data upload functionality
     */
    initializeDataUpload() {
        const uploadZone = document.getElementById('uploadZone');
        const fileInput = document.getElementById('fileInput');
        const browseBtn = document.getElementById('browseBtn');
        
        if (!uploadZone || !fileInput) return;
        
        // Click to browse
        browseBtn?.addEventListener('click', () => {
            fileInput.click();
        });
        
        uploadZone.addEventListener('click', () => {
            fileInput.click();
        });
        
        // Drag and drop
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.style.borderColor = '#6fa8dc';
            uploadZone.style.background = '#f0f7fb';
        });
        
        uploadZone.addEventListener('dragleave', (e) => {
            e.preventDefault();
            uploadZone.style.borderColor = '#d1d5db';
            uploadZone.style.background = 'transparent';
        });
        
        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.style.borderColor = '#d1d5db';
            uploadZone.style.background = 'transparent';
            
            const files = e.dataTransfer.files;
            this.handleFileUpload(files);
        });
        
        fileInput.addEventListener('change', (e) => {
            const files = e.target.files;
            this.handleFileUpload(files);
        });
        
        // Upload tabs
        const uploadTabs = document.querySelectorAll('.upload-tab');
        uploadTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                uploadTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.currentUploadType = tab.dataset.uploadType || 'market-data';
                this.updateUploadInstructions(this.currentUploadType);
            });
        });
        
        // Initialize current upload type
        this.currentUploadType = 'market-data';
    },
    
    /**
     * Update upload instructions based on selected tab
     */
    updateUploadInstructions(type) {
        // Hide all instruction divs
        document.querySelectorAll('.upload-type-instructions').forEach(el => {
            el.style.display = 'none';
        });
        
        // Show relevant instructions
        const instructionsId = type.replace('-data', 'Data') + 'Instructions';
        const instructionsEl = document.getElementById(instructionsId);
        if (instructionsEl) {
            instructionsEl.style.display = 'block';
        }
    },
    
    /**
     * Handle file upload
     */
    async handleFileUpload(files) {
        if (files.length === 0) return;
        
        const uploadType = this.currentUploadType || 'market-data';
        console.log('Files selected:', files, 'Upload type:', uploadType);
        
        if (uploadType === 'market-data') {
            // Handle Market Data upload (JSON files)
            for (const file of files) {
                await this.handleMarketDataFile(file);
            }
        } else if (uploadType === 'hcp-data') {
            // Handle HCP Data upload (JSON files)
            for (const file of files) {
                await this.handleHCPDataFile(file);
            }
        } else if (uploadType === 'benchmark-data') {
            // Handle Benchmark Data upload (multiple JSON files)
            await this.handleBenchmarkDataFiles(files);
        } else if (uploadType === 'competitors-data') {
            // Handle Competitors Data upload (JSON files)
            alert(`Competitor data upload is ready!\n\nPlease note:\n- First run setup-competitors-table.html to create the database table\n- Data structure is flexible and can be customized\n- Full upload implementation coming soon\n\nFor now, you can use the Competitors tab in the frontend to see the placeholder.`);
        } else {
            // Other upload types - show not implemented message
            alert(`Upload functionality for ${uploadType} will be implemented soon.\n\nFor now, please use:\n- Market Data: JSON file upload (implemented)\n- HCP Data: JSON file upload (implemented)\n- Benchmark Data: Multi-file JSON upload (implemented)\n- Competitors: Setup available (run setup-competitors-table.html)\n- Other data types: Coming soon`);
        }
    },
    
    /**
     * Handle Market Data JSON file upload
     */
    async handleMarketDataFile(file) {
        if (!file.name.endsWith('.json') && !file.name.endsWith('.txt')) {
            alert('Market Data upload supports JSON files only.\n\nFile: ' + file.name);
            return;
        }
        
        try {
            // Show loading indicator in upload history
            const historyList = document.getElementById('uploadHistory');
            const loadingItem = document.createElement('div');
            loadingItem.className = 'history-item';
            loadingItem.id = 'current-upload-item';
            loadingItem.innerHTML = `
                <i class="fas fa-spinner fa-spin"></i>
                <div class="history-details">
                    <p><strong>${file.name}</strong></p>
                    <span>Validating...</span>
                </div>
                <span class="history-status">Processing</span>
            `;
            historyList.insertBefore(loadingItem, historyList.firstChild);
            
            // Read and parse file
            const text = await file.text();
            const jsonData = JSON.parse(text);
            
            console.log('JSON loaded:', jsonData.length, 'records');
            
            // Load existing therapy areas
            const therapyAreasResponse = await API.getTherapyAreas();
            const existingTherapyAreas = therapyAreasResponse.data || [];
            
            // Process data
            const result = await MarketDataProcessor.processMarketData(
                jsonData,
                null, // Auto-detect therapy area
                existingTherapyAreas
            );
            
            if (!result.success) {
                throw new Error(result.error || 'Processing failed');
            }
            
            // Store processed data for confirmation
            this.currentMarketDataUpload = {
                file: file,
                result: result,
                jsonData: jsonData
            };
            
            // Check for duplicates
            const therapyArea = result.summary.therapyAreas[0];
            const duplicateCheck = await MarketDataProcessor.checkDuplicates(result.records, therapyArea);
            
            // Show preview modal
            this.showMarketDataPreview(result, duplicateCheck);
            
            // Update history item
            loadingItem.innerHTML = `
                <i class="fas fa-eye"></i>
                <div class="history-details">
                    <p><strong>${file.name}</strong></p>
                    <span>Preview - awaiting confirmation</span>
                </div>
                <span class="history-status">Preview</span>
            `;
            
        } catch (error) {
            console.error('Error processing market data:', error);
            alert(`✗ Upload Failed!\n\nError: ${error.message}\n\nPlease check:\n1. File is valid JSON format\n2. Contains required fields: Year, Quarter, Therapy Area, Segment, INR Crores\n3. Therapy area exists in the system`);
            
            // Update history item to show error
            const loadingItem = document.getElementById('current-upload-item');
            if (loadingItem) {
                loadingItem.innerHTML = `
                    <i class="fas fa-exclamation-triangle"></i>
                    <div class="history-details">
                        <p><strong>${file.name}</strong></p>
                        <span>Error: ${error.message}</span>
                    </div>
                    <span class="history-status error">Failed</span>
                `;
                loadingItem.id = '';
            }
        }
    },
    
    /**
     * Handle HCP Data JSON file upload
     */
    async handleHCPDataFile(file) {
        if (!file.name.endsWith('.json') && !file.name.endsWith('.txt')) {
            alert('HCP Data upload supports JSON files only.\n\nFile: ' + file.name);
            return;
        }
        
        try {
            // Show loading indicator in upload history
            const historyList = document.getElementById('uploadHistory');
            const loadingItem = document.createElement('div');
            loadingItem.className = 'history-item';
            loadingItem.id = 'current-upload-item';
            loadingItem.innerHTML = `
                <i class="fas fa-spinner fa-spin"></i>
                <div class="history-details">
                    <p><strong>${file.name}</strong></p>
                    <span>Validating HCP data...</span>
                </div>
                <span class="history-status">Processing</span>
            `;
            historyList.insertBefore(loadingItem, historyList.firstChild);
            
            // Read and parse file
            const text = await file.text();
            const jsonData = JSON.parse(text);
            
            console.log('HCP JSON loaded:', jsonData.length, 'records');
            
            // Load existing therapy areas
            const therapyAreasResponse = await API.getTherapyAreas();
            const existingTherapyAreas = therapyAreasResponse.data || [];
            
            // Process HCP data using HCPDataProcessor
            const result = await HCPDataProcessor.processHCPData(
                jsonData,
                null, // Auto-detect therapy area from records
                existingTherapyAreas
            );
            
            if (!result.success) {
                throw new Error(result.error || 'Processing failed');
            }
            
            // Store processed data for confirmation
            this.currentHCPDataUpload = {
                file: file,
                result: result,
                jsonData: jsonData
            };
            
            // Check for duplicates
            const therapyAreaKey = result.records[0]?.therapy_area_key || 'Unknown';
            const duplicateCheck = await HCPDataProcessor.checkDuplicates(result.records, therapyAreaKey);
            
            // Show preview modal
            this.showHCPDataPreview(result, duplicateCheck);
            
            // Update history item
            loadingItem.innerHTML = `
                <i class="fas fa-eye"></i>
                <div class="history-details">
                    <p><strong>${file.name}</strong></p>
                    <span>Preview - awaiting confirmation</span>
                </div>
                <span class="history-status">Preview</span>
            `;
            
        } catch (error) {
            console.error('Error processing HCP data:', error);
            alert(`✗ Upload Failed!\n\nError: ${error.message}\n\nPlease check:\n1. File is valid JSON format\n2. Contains required fields: Hospital_Clinic_Name, City, State, Hospital_Type, Therapy_Area_Key\n3. Hospital_Type is one of: Clinic, Hospital, Medical College`);
            
            // Show error in history
            const loadingItem = document.getElementById('current-upload-item');
            if (loadingItem) {
                loadingItem.innerHTML = `
                    <i class="fas fa-exclamation-circle"></i>
                    <div class="history-details">
                        <p><strong>${file.name}</strong></p>
                        <span>Error: ${error.message}</span>
                    </div>
                    <span class="history-status error">Failed</span>
                `;
                loadingItem.id = '';
            }
        }
    },
    
    /**
     * Show HCP Data preview modal
     */
    showHCPDataPreview(result, duplicateCheck) {
        const { records, summary, warnings, validation } = result;
        
        // Create modal HTML
        const modalHTML = `
            <div class="upload-modal" id="hcpPreviewModal">
                <div class="modal-content large">
                    <div class="modal-header">
                        <h2><i class="fas fa-hospital"></i> HCP Data Upload Preview</h2>
                        <button class="modal-close" onclick="AdminApp.closePreviewModal()">&times;</button>
                    </div>
                    
                    <div class="modal-body">
                        <!-- Summary Statistics -->
                        <div class="preview-section">
                            <h3><i class="fas fa-chart-bar"></i> Upload Summary</h3>
                            <div class="stats-grid">
                                <div class="stat-card">
                                    <div class="stat-value">${summary.totalRecords}</div>
                                    <div class="stat-label">Total Facilities</div>
                                </div>
                                <div class="stat-card">
                                    <div class="stat-value">${summary.validCoordinates}</div>
                                    <div class="stat-label">With Coordinates</div>
                                </div>
                                <div class="stat-card">
                                    <div class="stat-value">${summary.totalHCPs}</div>
                                    <div class="stat-label">Total HCPs</div>
                                </div>
                                <div class="stat-card">
                                    <div class="stat-value">${summary.avgHCPsPerFacility}</div>
                                    <div class="stat-label">Avg HCPs/Facility</div>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Hospital Type Breakdown -->
                        <div class="preview-section">
                            <h3><i class="fas fa-building"></i> Hospital Type Breakdown</h3>
                            <div class="breakdown-list">
                                ${Object.entries(summary.byHospitalType).map(([type, count]) => `
                                    <div class="breakdown-item">
                                        <span class="breakdown-label">${type}</span>
                                        <span class="breakdown-value">${count} facilities</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        
                        <!-- Top Cities -->
                        <div class="preview-section">
                            <h3><i class="fas fa-map-marker-alt"></i> Top 10 Cities</h3>
                            <div class="breakdown-list">
                                ${summary.topCities.map(({ city, count }) => `
                                    <div class="breakdown-item">
                                        <span class="breakdown-label">${city}</span>
                                        <span class="breakdown-value">${count} facilities</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        
                        <!-- Data Quality -->
                        <div class="preview-section">
                            <h3><i class="fas fa-check-circle"></i> Data Quality</h3>
                            <div class="quality-grid">
                                <div class="quality-item ${summary.validCoordinates === summary.totalRecords ? 'good' : 'warning'}">
                                    <i class="fas fa-map-pin"></i>
                                    <span>${summary.validCoordinates}/${summary.totalRecords} with valid coordinates</span>
                                </div>
                                <div class="quality-item ${summary.withPhoneNumbers > 0 ? 'good' : 'warning'}">
                                    <i class="fas fa-phone"></i>
                                    <span>${summary.withPhoneNumbers}/${summary.totalRecords} with phone numbers</span>
                                </div>
                                <div class="quality-item ${summary.withEmail > 0 ? 'good' : 'info'}">
                                    <i class="fas fa-envelope"></i>
                                    <span>${summary.withEmail}/${summary.totalRecords} with email</span>
                                </div>
                                <div class="quality-item ${summary.withWebsite > 0 ? 'good' : 'info'}">
                                    <i class="fas fa-globe"></i>
                                    <span>${summary.withWebsite}/${summary.totalRecords} with website</span>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Warnings -->
                        ${warnings && warnings.length > 0 ? `
                            <div class="preview-section">
                                <h3><i class="fas fa-exclamation-triangle"></i> Warnings (${warnings.length})</h3>
                                <div class="warnings-list">
                                    ${warnings.slice(0, 10).map(warning => `
                                        <div class="warning-item">
                                            <i class="fas fa-exclamation-circle"></i>
                                            <span>${warning}</span>
                                        </div>
                                    `).join('')}
                                    ${warnings.length > 10 ? `
                                        <div class="warning-item">
                                            <i class="fas fa-ellipsis-h"></i>
                                            <span>... and ${warnings.length - 10} more warnings</span>
                                        </div>
                                    ` : ''}
                                </div>
                            </div>
                        ` : ''}
                        
                        <!-- Duplicate Check -->
                        ${duplicateCheck.hasDuplicates ? `
                            <div class="preview-section">
                                <h3><i class="fas fa-copy"></i> Duplicate Check</h3>
                                <div class="alert alert-warning">
                                    <i class="fas fa-info-circle"></i>
                                    <div>
                                        <strong>${duplicateCheck.duplicateCount} duplicate hospital names found</strong>
                                        <p style="margin: 8px 0 0 0; font-size: 14px;">These facilities already exist in the database. Uploading will create duplicate records with unique IDs.</p>
                                    </div>
                                </div>
                            </div>
                        ` : ''}
                    </div>
                    
                    <div class="modal-footer">
                        <button class="btn-secondary" onclick="AdminApp.closePreviewModal()">
                            <i class="fas fa-times"></i> Cancel
                        </button>
                        <button class="btn-primary" onclick="AdminApp.confirmHCPDataUpload()">
                            <i class="fas fa-check"></i> Confirm Upload (${records.length} records)
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // Add modal to page
        const existingModal = document.getElementById('hcpPreviewModal');
        if (existingModal) {
            existingModal.remove();
        }
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        // Show modal
        setTimeout(() => {
            document.getElementById('hcpPreviewModal').classList.add('show');
        }, 10);
    },
    
    /**
     * Confirm and upload HCP data
     */
    async confirmHCPDataUpload() {
        if (!this.currentHCPDataUpload) {
            console.error('No HCP data to upload');
            return;
        }
        
        const { result, file } = this.currentHCPDataUpload;
        const records = result.records;
        
        // Close modal
        this.closePreviewModal();
        
        // Show progress
        const historyList = document.getElementById('uploadHistory');
        const loadingItem = document.getElementById('current-upload-item') || document.createElement('div');
        loadingItem.className = 'history-item';
        loadingItem.id = 'current-upload-item';
        loadingItem.innerHTML = `
            <i class="fas fa-spinner fa-spin"></i>
            <div class="history-details">
                <p><strong>${file.name}</strong></p>
                <span>Uploading ${records.length} facilities...</span>
            </div>
            <span class="history-status">Uploading</span>
        `;
        
        if (!document.getElementById('current-upload-item')) {
            historyList.insertBefore(loadingItem, historyList.firstChild);
        }
        
        try {
            // Upload records using HCPDataProcessor
            const therapyAreaKey = records[0]?.therapy_area_key || 'Unknown';
            const uploadResult = await HCPDataProcessor.uploadRecords(records, therapyAreaKey);
            
            if (uploadResult.success) {
                // Success!
                loadingItem.innerHTML = `
                    <i class="fas fa-check-circle"></i>
                    <div class="history-details">
                        <p><strong>${file.name}</strong></p>
                        <span>${uploadResult.uploadedCount} facilities uploaded successfully</span>
                    </div>
                    <span class="history-status success">Success</span>
                `;
                loadingItem.id = '';
                
                alert(`✓ Upload Complete!\n\n${uploadResult.uploadedCount} HCP facilities uploaded successfully.\n\nYou can now view them in the HCP Database tab on the main dashboard.`);
            } else {
                throw new Error(uploadResult.error || `${uploadResult.failedCount} records failed to upload`);
            }
            
        } catch (error) {
            console.error('Error uploading HCP data:', error);
            
            loadingItem.innerHTML = `
                <i class="fas fa-exclamation-circle"></i>
                <div class="history-details">
                    <p><strong>${file.name}</strong></p>
                    <span>Upload failed: ${error.message}</span>
                </div>
                <span class="history-status error">Failed</span>
            `;
            loadingItem.id = '';
            
            alert(`✗ Upload Failed!\n\nError: ${error.message}\n\nPlease check the console for details and try again.`);
        } finally {
            this.currentHCPDataUpload = null;
        }
    },
    
    /**
     * Close HCP Data Preview Modal
     */
    closePreviewModal() {
        const modal = document.getElementById('hcpPreviewModal');
        if (modal) {
            modal.classList.remove('show');
            setTimeout(() => {
                modal.remove();
            }, 300); // Wait for fade-out animation
        }
        
        // Remove loading item
        const loadingItem = document.getElementById('current-upload-item');
        if (loadingItem) {
            loadingItem.remove();
        }
        
        // Clear stored data
        this.currentHCPDataUpload = null;
    },
    
    /**
     * Handle Benchmark Data JSON files upload (multiple files for one therapy area)
     */
    async handleBenchmarkDataFiles(files) {
        // Filter for JSON files only
        const jsonFiles = Array.from(files).filter(f => 
            f.name.endsWith('.json') || f.name.endsWith('.txt')
        );
        
        if (jsonFiles.length === 0) {
            alert('Benchmark upload requires JSON files.\n\nPlease select .json files containing benchmark data.');
            return;
        }
        
        if (jsonFiles.length > 10) {
            alert('Maximum 10 files can be uploaded at once.\n\nPlease select up to 10 JSON files.');
            return;
        }
        
        try {
            // Show loading indicator
            const historyList = document.getElementById('uploadHistory');
            const loadingItem = document.createElement('div');
            loadingItem.className = 'history-item';
            loadingItem.id = 'current-upload-item';
            loadingItem.innerHTML = `
                <i class="fas fa-spinner fa-spin"></i>
                <div class="history-details">
                    <p><strong>${jsonFiles.length} Benchmark Files</strong></p>
                    <span>Validating...</span>
                </div>
                <span class="history-status">Processing</span>
            `;
            historyList.insertBefore(loadingItem, historyList.firstChild);
            
            // Process all files
            console.log('Processing', jsonFiles.length, 'benchmark files');
            const result = await BenchmarkProcessor.processFiles(jsonFiles);
            
            if (!result.success) {
                const errorMsg = result.errors.join('\n• ');
                throw new Error(`Validation failed:\n• ${errorMsg}`);
            }
            
            // Store processed data for confirmation
            this.currentBenchmarkDataUpload = {
                files: jsonFiles,
                result: result
            };
            
            // Check for existing benchmarks
            const existing = await BenchmarkProcessor.getExistingBenchmarks(result.therapyArea);
            
            // Show preview modal
            this.showBenchmarkDataPreview(result, existing);
            
            // Update history item
            loadingItem.innerHTML = `
                <i class="fas fa-eye"></i>
                <div class="history-details">
                    <p><strong>${jsonFiles.length} Benchmark Files</strong></p>
                    <span>Preview - awaiting confirmation</span>
                </div>
                <span class="history-status">Preview</span>
            `;
            
        } catch (error) {
            console.error('Error processing benchmark data:', error);
            alert(`✗ Upload Failed!\n\nError: ${error.message}\n\nPlease check:\n1. Files are valid JSON format\n2. All files contain "Therapy Area" and "Topic" columns\n3. All files have the same therapy area\n4. Topics are valid (Market Overview, Field Force Productivity, etc.)\n5. Therapy area exists in the system`);
            
            // Update history item to show error
            const loadingItem = document.getElementById('current-upload-item');
            if (loadingItem) {
                loadingItem.innerHTML = `
                    <i class="fas fa-exclamation-triangle"></i>
                    <div class="history-details">
                        <p><strong>Benchmark Upload</strong></p>
                        <span>Error: ${error.message.substring(0, 50)}...</span>
                    </div>
                    <span class="history-status error">Failed</span>
                `;
                loadingItem.id = '';
            }
        }
    },
    
    /**
     * Show benchmark data preview modal
     */
    showBenchmarkDataPreview(result, existingRecords) {
        // Create modal HTML if it doesn't exist
        let modal = document.getElementById('benchmarkDataPreviewModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'benchmarkDataPreviewModal';
            modal.className = 'modal';
            modal.innerHTML = `
                <div class="modal-content" style="max-width: 800px;">
                    <div class="modal-header">
                        <h2><i class="fas fa-eye"></i> Benchmark Data Preview</h2>
                        <button class="modal-close" onclick="AdminApp.closeBenchmarkPreview()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div id="benchmarkPreviewContent"></div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn-secondary" onclick="AdminApp.closeBenchmarkPreview()">Cancel</button>
                        <button class="btn-primary" onclick="AdminApp.confirmBenchmarkUpload()">
                            <i class="fas fa-upload"></i> Confirm Upload
                        </button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        }
        
        // Build preview content
        const topicsList = Object.keys(result.recordsByTopic).map(topic => 
            `<li><strong>${topic}:</strong> ${result.recordsByTopic[topic]} records</li>`
        ).join('');
        
        const duplicateWarning = existingRecords.length > 0 
            ? `<div class="warning-box" style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 15px 0;">
                <strong>⚠️ Existing Data Found</strong><br>
                Found ${existingRecords.length} existing benchmark records for "${result.therapyArea}".<br>
                These will be <strong>deleted and replaced</strong> with the new data.
               </div>`
            : '<div class="success-box" style="background: #d4edda; border-left: 4px solid #28a745; padding: 15px; margin: 15px 0;">✓ No existing data - this will be a fresh upload</div>';
        
        const content = `
            <div class="preview-summary">
                <h3>Upload Summary</h3>
                <div class="summary-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 20px 0;">
                    <div class="summary-card" style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                        <div style="font-size: 24px; font-weight: bold; color: #3b82f6;">${result.files.length}</div>
                        <div style="color: #666; font-size: 13px;">Files Processed</div>
                    </div>
                    <div class="summary-card" style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                        <div style="font-size: 24px; font-weight: bold; color: #10b981;">${result.totalRecords}</div>
                        <div style="color: #666; font-size: 13px;">Total Records</div>
                    </div>
                </div>
                
                <div style="margin: 20px 0;">
                    <strong>Therapy Area:</strong> <span style="color: #3b82f6; font-weight: 600;">${result.therapyArea}</span>
                </div>
                
                <div style="margin: 20px 0;">
                    <strong>Topics Covered:</strong>
                    <ul style="margin-top: 10px; padding-left: 25px;">
                        ${topicsList}
                    </ul>
                </div>
                
                ${duplicateWarning}
                
                <div style="margin-top: 20px; padding: 15px; background: #e7f3ff; border-radius: 8px;">
                    <strong>What will happen:</strong>
                    <ol style="margin-top: 10px; padding-left: 20px;">
                        ${existingRecords.length > 0 ? '<li>Delete all existing benchmarks for this therapy area</li>' : ''}
                        <li>Upload ${result.totalRecords} new benchmark records</li>
                        <li>Data will be immediately available in the frontend dashboard</li>
                    </ol>
                </div>
            </div>
        `;
        
        document.getElementById('benchmarkPreviewContent').innerHTML = content;
        modal.style.display = 'flex';
    },
    
    /**
     * Close benchmark preview modal
     */
    closeBenchmarkPreview() {
        const modal = document.getElementById('benchmarkDataPreviewModal');
        if (modal) {
            modal.style.display = 'none';
        }
        
        // Remove loading item
        const loadingItem = document.getElementById('current-upload-item');
        if (loadingItem) {
            loadingItem.remove();
        }
        
        // Clear stored data
        this.currentBenchmarkDataUpload = null;
    },
    
    /**
     * Confirm and execute benchmark upload
     */
    async confirmBenchmarkUpload() {
        if (!this.currentBenchmarkDataUpload) {
            alert('No benchmark data to upload');
            return;
        }
        
        const modal = document.getElementById('benchmarkDataPreviewModal');
        const { result } = this.currentBenchmarkDataUpload;
        
        try {
            // Update modal to show progress
            document.getElementById('benchmarkPreviewContent').innerHTML = `
                <div style="text-align: center; padding: 40px;">
                    <i class="fas fa-spinner fa-spin" style="font-size: 48px; color: #3b82f6; margin-bottom: 20px;"></i>
                    <h3>Uploading Benchmark Data...</h3>
                    <p>Please wait while we process your upload</p>
                </div>
            `;
            
            // Delete existing benchmarks
            const existing = await BenchmarkProcessor.getExistingBenchmarks(result.therapyArea);
            if (existing.length > 0) {
                console.log('Deleting', existing.length, 'existing records');
                await BenchmarkProcessor.deleteExistingBenchmarks(result.therapyArea);
            }
            
            // Upload new data
            const uploadResult = await BenchmarkProcessor.uploadToDatabase(result);
            
            if (!uploadResult.success) {
                throw new Error(uploadResult.errors.join('\n'));
            }
            
            // Success!
            modal.style.display = 'none';
            
            // Update history
            const loadingItem = document.getElementById('current-upload-item');
            if (loadingItem) {
                loadingItem.innerHTML = `
                    <i class="fas fa-check-circle" style="color: #10b981;"></i>
                    <div class="history-details">
                        <p><strong>${result.files.length} Benchmark Files - ${result.therapyArea}</strong></p>
                        <span>${uploadResult.recordsUploaded} records uploaded • Just now</span>
                    </div>
                    <span class="history-status success">Success</span>
                `;
                loadingItem.id = '';
            }
            
            // Clear stored data
            this.currentBenchmarkDataUpload = null;
            
            // Show success message
            alert(`✓ Upload Successful!\n\n${uploadResult.recordsUploaded} benchmark records uploaded for "${result.therapyArea}".\n\nThe data is now available in the frontend dashboard.`);
            
        } catch (error) {
            console.error('Upload error:', error);
            modal.style.display = 'none';
            
            alert(`✗ Upload Failed!\n\nError: ${error.message}\n\nPlease try again or contact support.`);
            
            // Update history item
            const loadingItem = document.getElementById('current-upload-item');
            if (loadingItem) {
                loadingItem.innerHTML = `
                    <i class="fas fa-exclamation-triangle"></i>
                    <div class="history-details">
                        <p><strong>Benchmark Upload Failed</strong></p>
                        <span>Error: ${error.message.substring(0, 50)}...</span>
                    </div>
                    <span class="history-status error">Failed</span>
                `;
                loadingItem.id = '';
            }
        }
    },
    
    /**
     * Show market data preview modal
     */
    showMarketDataPreview(result, duplicateCheck) {
        const modal = document.getElementById('marketDataPreviewModal');
        const summary = result.summary;
        
        // Populate summary
        document.getElementById('previewTherapyArea').textContent = summary.therapyAreas[0];
        document.getElementById('previewTotalRecords').textContent = summary.totalRecords.toLocaleString();
        document.getElementById('previewDateRange').textContent = `${summary.dateRange.start} to ${summary.dateRange.end}`;
        document.getElementById('previewSegments').textContent = summary.segments;
        
        // Populate breakdown
        const breakdownTable = document.getElementById('previewBreakdownTable');
        breakdownTable.innerHTML = `
            <tr>
                <td style="padding: 10px;">Quarterly Records</td>
                <td style="padding: 10px; text-align: right; font-weight: 600;">${result.breakdown.quarterlyRecords}</td>
            </tr>
            <tr style="background: #fafafa;">
                <td style="padding: 10px;">Yearly Aggregates (calculated)</td>
                <td style="padding: 10px; text-align: right; font-weight: 600;">${result.breakdown.yearlyRecords}</td>
            </tr>
            <tr>
                <td style="padding: 10px;">Total Market Records (calculated)</td>
                <td style="padding: 10px; text-align: right; font-weight: 600;">${result.breakdown.totalMarketRecords}</td>
            </tr>
            <tr style="background: #e3f2fd;">
                <td style="padding: 10px;"><strong>Total Records to Upload</strong></td>
                <td style="padding: 10px; text-align: right; font-weight: 600;">${result.breakdown.totalRecords}</td>
            </tr>
        `;
        
        // Show warnings if any
        if (result.warnings && result.warnings.length > 0) {
            document.getElementById('uploadWarningsSection').style.display = 'block';
            document.getElementById('previewWarnings').innerHTML = result.warnings.map(w => 
                `<p style="margin: 5px 0;"><i class="fas fa-exclamation-triangle" style="color: #ff9800;"></i> ${w}</p>`
            ).join('');
        } else {
            document.getElementById('uploadWarningsSection').style.display = 'none';
        }
        
        // Show existing data warning if duplicates found
        if (duplicateCheck.hasDuplicates) {
            document.getElementById('existingDataSection').style.display = 'block';
            document.getElementById('existingDataMessage').innerHTML = `
                Found <strong>${duplicateCheck.existingCount}</strong> existing records for this therapy area.<br>
                <strong>${duplicateCheck.duplicateCount}</strong> of your new records will be duplicates.
            `;
        } else if (duplicateCheck.existingCount > 0) {
            document.getElementById('existingDataSection').style.display = 'block';
            document.getElementById('existingDataMessage').innerHTML = `
                Found <strong>${duplicateCheck.existingCount}</strong> existing records for this therapy area.<br>
                Your new data will be added (no duplicates detected).
            `;
        } else {
            document.getElementById('existingDataSection').style.display = 'none';
        }
        
        // Show segments
        const segmentsList = document.getElementById('previewSegmentsList');
        segmentsList.innerHTML = summary.segmentNames.map(seg => 
            `<span style="background: #e3f2fd; padding: 5px 12px; border-radius: 4px; font-size: 13px;">${seg}</span>`
        ).join('');
        
        // Show modal
        modal.style.display = 'flex';
    },
    
    /**
     * Close market data preview modal
     */
    closeMarketDataPreview() {
        document.getElementById('marketDataPreviewModal').style.display = 'none';
        
        // Remove the preview history item
        const previewItem = document.getElementById('current-upload-item');
        if (previewItem) {
            previewItem.remove();
        }
        
        // Clear stored data
        this.currentMarketDataUpload = null;
    },
    
    /**
     * Confirm and upload market data
     */
    async confirmMarketDataUpload() {
        if (!this.currentMarketDataUpload) return;
        
        const { file, result } = this.currentMarketDataUpload;
        const uploadMode = document.querySelector('input[name="uploadMode"]:checked')?.value || 'replace';
        const therapyArea = result.summary.therapyAreas[0];
        
        // Close preview modal
        document.getElementById('marketDataPreviewModal').style.display = 'none';
        
        // Show progress modal
        const progressModal = document.getElementById('marketDataProgressModal');
        progressModal.style.display = 'flex';
        document.getElementById('progressTitle').textContent = 'Uploading Market Data...';
        document.getElementById('progressMessage').textContent = `Processing ${result.records.length} records`;
        
        try {
            // Upload records with progress callback
            const uploadResult = await MarketDataProcessor.uploadRecords(
                result.records,
                uploadMode,
                therapyArea,
                (current, total, message) => {
                    const percentage = Math.round((current / total) * 100);
                    document.getElementById('progressBar').style.width = `${percentage}%`;
                    document.getElementById('progressStats').textContent = `${current} / ${total} records uploaded (${percentage}%)`;
                    document.getElementById('progressMessage').textContent = message;
                }
            );
            
            // Close progress modal
            progressModal.style.display = 'none';
            
            // Update history
            const historyList = document.getElementById('uploadHistory');
            const successItem = document.createElement('div');
            successItem.className = 'history-item';
            successItem.innerHTML = `
                <i class="fas fa-check-circle" style="color: #4caf50;"></i>
                <div class="history-details">
                    <p><strong>${file.name}</strong></p>
                    <span>${uploadResult.uploadedCount} records uploaded (${uploadMode} mode) • Just now</span>
                </div>
                <span class="history-status success">Success</span>
            `;
            historyList.insertBefore(successItem, historyList.firstChild);
            
            // Remove preview item if it exists
            const previewItem = document.getElementById('current-upload-item');
            if (previewItem) previewItem.remove();
            
            // Show success message
            alert(`✓ Market Data Uploaded Successfully!\n\nTherapy Area: ${therapyArea}\nRecords Uploaded: ${uploadResult.uploadedCount}\nMode: ${uploadMode}\n\nThe data is now available in the User Dashboard charts.`);
            
            // Clear stored data
            this.currentMarketDataUpload = null;
            
        } catch (error) {
            console.error('Error uploading market data:', error);
            progressModal.style.display = 'none';
            
            alert(`✗ Upload Failed!\n\nError: ${error.message}\n\nPlease try again or contact support.`);
            
            // Update history
            const historyList = document.getElementById('uploadHistory');
            const errorItem = document.createElement('div');
            errorItem.className = 'history-item';
            errorItem.innerHTML = `
                <i class="fas fa-exclamation-triangle" style="color: #f44336;"></i>
                <div class="history-details">
                    <p><strong>${file.name}</strong></p>
                    <span>Upload failed: ${error.message}</span>
                </div>
                <span class="history-status error">Failed</span>
            `;
            historyList.insertBefore(errorItem, historyList.firstChild);
            
            // Remove preview item
            const previewItem = document.getElementById('current-upload-item');
            if (previewItem) previewItem.remove();
        }
    },
    
    /**
     * Initialize therapy areas section
     */
    async initializeTherapyAreas() {
        const addBtn = document.getElementById('addTherapyBtn');
        
        if (addBtn) {
            addBtn.addEventListener('click', () => {
                this.showAddTherapyModal();
            });
        }
        
        await this.loadTherapyAreas();
    },
    
    /**
     * Load therapy areas into table
     */
    async loadTherapyAreas() {
        try {
            const result = await API.getTherapyAreas();
            const therapies = result.data || [];
            
            const tbody = document.getElementById('therapyTableBody');
            if (!tbody) return;
            
            tbody.innerHTML = therapies.map(therapy => `
                <tr>
                    <td><strong>${therapy.therapy_name}</strong></td>
                    <td>--</td>
                    <td>--</td>
                    <td class="table-actions">
                        <button class="btn-edit" onclick="AdminApp.editTherapy('${therapy.id}')">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn-delete" onclick="AdminApp.deleteTherapy('${therapy.id}')">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </td>
                </tr>
            `).join('');
        } catch (error) {
            console.error('Error loading therapy areas:', error);
        }
    },
    
    /**
     * Initialize HCP locations section
     */
    async initializeHCPLocations() {
        const addBtn = document.getElementById('addHcpBtn');
        
        if (addBtn) {
            addBtn.addEventListener('click', () => {
                this.showAddHCPModal();
            });
        }
        
        await this.loadHCPLocations();
    },
    
    /**
     * Load HCP locations into table
     */
    async loadHCPLocations() {
        try {
            const response = await fetch('tables/hcp_locations?limit=100');
            const result = await response.json();
            const locations = result.data || [];
            
            const tbody = document.getElementById('hcpTableBody');
            if (!tbody) return;
            
            tbody.innerHTML = locations.slice(0, 10).map(loc => `
                <tr>
                    <td><strong>${loc.facility_name}</strong></td>
                    <td>${loc.facility_type}</td>
                    <td>${loc.city}</td>
                    <td>${loc.state}</td>
                    <td>${loc.hcp_count}</td>
                    <td class="table-actions">
                        <button class="btn-edit" onclick="AdminApp.editHCP('${loc.id}')">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn-delete" onclick="AdminApp.deleteHCP('${loc.id}')">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </td>
                </tr>
            `).join('');
        } catch (error) {
            console.error('Error loading HCP locations:', error);
        }
    },
    
    /**
     * Initialize reports section
     */
    async initializeReports() {
        const addBtn = document.getElementById('addReportBtn');
        
        if (addBtn) {
            addBtn.addEventListener('click', () => {
                this.showAddReportModal();
            });
        }
        
        await this.loadReports();
    },
    
    /**
     * Load reports into table
     */
    async loadReports() {
        try {
            const result = await API.getReports();
            const reports = result.data || [];
            
            const tbody = document.getElementById('reportsTableBody');
            if (!tbody) return;
            
            if (reports.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center">No reports available. Click "Upload Report" to add one.</td></tr>';
                return;
            }
            
            // Load therapy areas and tags for each report
            const enrichedReports = await Promise.all(reports.map(async (report) => {
                try {
                    const therapyAreas = report.applies_to_all ? 
                        ['All Therapy Areas'] : 
                        await this.getReportTherapyAreaNames(report.id);
                    
                    const tags = await TagService.getReportTags(report.id);
                    
                    return { ...report, therapyAreas, tags };
                } catch (error) {
                    console.error(`Error enriching report ${report.id}:`, error);
                    return { ...report, therapyAreas: [], tags: [] };
                }
            }));
            
            tbody.innerHTML = enrichedReports.map(report => {
                const therapyAreasHtml = report.applies_to_all ?
                    '<span class="tag tag-primary">All Areas</span>' :
                    (report.therapyAreas && report.therapyAreas.length > 0 ?
                        report.therapyAreas.slice(0, 2).map(ta => `<span class="tag tag-therapy">${ta}</span>`).join('') +
                        (report.therapyAreas.length > 2 ? ` <span class="tag-count">+${report.therapyAreas.length - 2}</span>` : '') :
                        '<span class="text-muted">None</span>');
                
                const tagsHtml = report.tags && report.tags.length > 0 ?
                    report.tags.slice(0, 2).map(tag => `<span class="tag" style="background-color: ${tag.color || '#6b7280'}; color: white;">${tag.label}</span>`).join('') +
                    (report.tags.length > 2 ? ` <span class="tag-count">+${report.tags.length - 2}</span>` : '') :
                    '<span class="text-muted">None</span>';
                
                const statusBadge = report.status === 'published' ? 'badge-success' :
                                  report.status === 'draft' ? 'badge-warning' : 'badge-secondary';
                
                return `
                    <tr>
                        <td>
                            <strong>${report.title}</strong>
                            ${report.is_featured ? '<span class="badge badge-featured"><i class="fas fa-star"></i> Featured</span>' : ''}
                        </td>
                        <td>${therapyAreasHtml}</td>
                        <td>${tagsHtml}</td>
                        <td>${report.date_published ? new Date(report.date_published).toLocaleDateString() : 'N/A'}</td>
                        <td><span class="badge ${statusBadge}">${report.status || 'published'}</span></td>
                        <td class="table-actions">
                            <button class="btn-icon btn-edit" onclick="AdminApp.editReport('${report.id}')" title="Edit">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn-icon btn-delete" onclick="AdminApp.deleteReport('${report.id}')" title="Delete">
                                <i class="fas fa-trash"></i>
                            </button>
                        </td>
                    </tr>
                `;
            }).join('');
        } catch (error) {
            console.error('Error loading reports:', error);
            const tbody = document.getElementById('reportsTableBody');
            if (tbody) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center text-error">Error loading reports. Please refresh the page.</td></tr>';
            }
        }
    },
    
    async getReportTherapyAreaNames(reportId) {
        try {
            const therapyAreaIds = await TagService.getReportTherapyAreas(reportId);
            const allTherapyAreas = await API.getTherapyAreas();
            const therapyAreasData = allTherapyAreas.data || [];
            
            return therapyAreaIds.map(id => {
                const ta = therapyAreasData.find(t => t.id === id);
                return ta ? ta.therapy_name : 'Unknown';
            }).filter(name => name !== 'Unknown');
        } catch (error) {
            console.error('Error fetching therapy area names:', error);
            return [];
        }
    },
    
    /**
     * Initialize tag management section
     */
    async initializeTags() {
        const addBtn = document.getElementById('addTagBtn');
        
        if (addBtn) {
            addBtn.addEventListener('click', () => {
                this.showAddTagModal();
            });
        }
        
        // Tag category tabs
        const tagTabs = document.querySelectorAll('.tag-tab');
        tagTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tagTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                const category = tab.dataset.category;
                this.loadTagsForCategory(category);
            });
        });
        
        // Load initial category (report_type)
        await this.loadTagsForCategory('report_type');
    },
    
    /**
     * Load tags for a specific category
     */
    async loadTagsForCategory(category) {
        try {
            const tags = await TagService.getAllTags(category, false); // Include inactive for admin view
            const tagsList = document.getElementById('tagsList');
            
            if (!tagsList) return;
            
            if (tags.length === 0) {
                tagsList.innerHTML = `
                    <div class="tag-empty-state">
                        <i class="fas fa-tags"></i>
                        <h3>No tags found</h3>
                        <p>Click "Add Tag" to create your first ${TagService.getCategoryDisplayName(category)} tag</p>
                    </div>
                `;
                return;
            }
            
            tagsList.innerHTML = tags.map(tag => `
                <div class="tag-item ${!tag.is_active ? 'inactive' : ''}" data-tag-id="${tag.id}">
                    <div class="tag-drag-handle">
                        <i class="fas fa-grip-vertical"></i>
                    </div>
                    <div class="tag-color-indicator" style="background-color: ${tag.color || '#6b7280'}"></div>
                    ${tag.icon ? `
                        <div class="tag-icon-display">
                            <i class="${tag.icon}" style="color: ${tag.color || '#6b7280'}"></i>
                        </div>
                    ` : ''}
                    <div class="tag-details">
                        <div class="tag-label">${tag.label}</div>
                        <div class="tag-value">${tag.value}</div>
                        ${tag.description ? `<div class="tag-description">${tag.description}</div>` : ''}
                    </div>
                    <div class="tag-usage-count">
                        <i class="fas fa-file-alt"></i>
                        <span>Used in ${tag.usage_count || 0} reports</span>
                    </div>
                    <div class="tag-actions">
                        <button class="btn-edit-tag" onclick="AdminApp.editTag('${tag.id}')">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn-delete-tag" onclick="AdminApp.deleteTag('${tag.id}', ${tag.usage_count || 0})">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </div>
            `).join('');
        } catch (error) {
            console.error('Error loading tags:', error);
        }
    },
    
    /**
     * Show add tag modal
     */
    showAddTagModal() {
        const modal = document.getElementById('addTagModal');
        modal.classList.add('active');
        
        // Get current active category
        const activeTab = document.querySelector('.tag-tab.active');
        const category = activeTab ? activeTab.dataset.category : 'report_type';
        
        // Set category in form
        document.getElementById('tagCategory').value = category;
        
        // Setup form submit handler
        const form = document.getElementById('addTagForm');
        form.onsubmit = async (e) => {
            e.preventDefault();
            await this.handleTagCreate();
        };
    },
    
    async handleTagCreate() {
        try {
            const form = document.getElementById('addTagForm');
            const formData = new FormData(form);
            
            const tagData = {
                category: formData.get('category'),
                label: formData.get('label'),
                value: formData.get('value'),
                description: formData.get('description') || '',
                color: formData.get('color') || '#1976d2',
                icon: formData.get('icon') || '',
                display_order: parseInt(formData.get('display_order')) || 0
            };
            
            await TagService.createTag(tagData);
            
            this.showNotification('Tag created successfully!', 'success');
            this.closeModal('addTagModal');
            form.reset();
            
            // Reload tags for the category
            await this.loadTagsForCategory(tagData.category);
            
        } catch (error) {
            console.error('Error creating tag:', error);
            this.showNotification('Error creating tag. Please try again.', 'error');
        }
    },
    
    /**
     * Create new tag
     */
    async createTag(category, label, description, color, icon) {
        try {
            const value = TagService.generateSlug(label);
            
            // Get max display_order for category
            const existingTags = await TagService.getAllTags(category, false);
            const maxOrder = existingTags.reduce((max, tag) => Math.max(max, tag.display_order || 0), 0);
            
            await TagService.createTag({
                category,
                label,
                value,
                description,
                color,
                icon,
                display_order: maxOrder + 10
            });
            
            // Reload tags
            await this.loadTagsForCategory(category);
            
            alert('Tag created successfully!');
        } catch (error) {
            console.error('Error creating tag:', error);
            alert('Failed to create tag: ' + error.message);
        }
    },
    
    /**
     * Edit tag
     */
    async editTag(tagId) {
        try {
            const tag = await TagService.getTag(tagId);
            if (!tag) {
                this.showNotification('Tag not found', 'error');
                return;
            }
            
            // Open edit modal
            const modal = document.getElementById('editTagModal');
            modal.classList.add('active');
            
            // Populate form
            document.getElementById('editTagId').value = tag.id;
            document.getElementById('editTagCategory').value = tag.category;
            document.getElementById('editTagLabel').value = tag.label;
            document.getElementById('editTagValue').value = tag.value;
            document.getElementById('editTagDescription').value = tag.description || '';
            document.getElementById('editTagColor').value = tag.color || '#1976d2';
            document.getElementById('editTagIcon').value = tag.icon || '';
            document.getElementById('editTagDisplayOrder').value = tag.display_order || 0;
            document.getElementById('editTagActive').checked = tag.is_active !== false;
            document.getElementById('editTagUsageCount').textContent = 
                `Currently used in ${tag.usage_count || 0} report(s)`;
            
            // Setup form submit handler
            const form = document.getElementById('editTagForm');
            form.onsubmit = async (e) => {
                e.preventDefault();
                await this.handleTagEdit(tagId);
            };
            
        } catch (error) {
            console.error('Error loading tag:', error);
            this.showNotification('Error loading tag. Please try again.', 'error');
        }
    },
    
    async handleTagEdit(tagId) {
        try {
            const form = document.getElementById('editTagForm');
            const formData = new FormData(form);
            
            const updates = {
                label: formData.get('label'),
                value: formData.get('value'),
                description: formData.get('description') || '',
                color: formData.get('color'),
                icon: formData.get('icon') || '',
                display_order: parseInt(formData.get('display_order')) || 0,
                is_active: document.getElementById('editTagActive').checked
            };
            
            await TagService.updateTag(tagId, updates);
            
            this.showNotification('Tag updated successfully!', 'success');
            this.closeModal('editTagModal');
            
            // Reload tags
            const activeTab = document.querySelector('.tag-tab.active');
            const category = activeTab ? activeTab.dataset.category : 'report_type';
            await this.loadTagsForCategory(category);
            
        } catch (error) {
            console.error('Error updating tag:', error);
            this.showNotification('Error updating tag. Please try again.', 'error');
        }
    },
    
    /**
     * Delete tag
     */
    async deleteTag(tagId, usageCount) {
        try {
            if (usageCount > 0) {
                const confirm = window.confirm(
                    `This tag is used in ${usageCount} report(s). ` +
                    `Deleting will hide it from dropdowns but preserve existing associations. Continue?`
                );
                if (!confirm) return;
            } else {
                const confirm = window.confirm('Are you sure you want to delete this tag?');
                if (!confirm) return;
            }
            
            await TagService.deleteTag(tagId);
            
            // Reload tags
            const activeTab = document.querySelector('.tag-tab.active');
            const category = activeTab ? activeTab.dataset.category : 'report_type';
            await this.loadTagsForCategory(category);
            
            alert('Tag deleted successfully!');
        } catch (error) {
            console.error('Error deleting tag:', error);
            alert('Failed to delete tag: ' + error.message);
        }
    },
    
    /**
     * Initialize users section
     */
    async initializeUsers() {
        const addBtn = document.getElementById('addUserBtn');
        
        if (addBtn) {
            addBtn.addEventListener('click', () => {
                this.showAddUserModal();
            });
        }
        
        await this.loadUsers();
    },
    
    /**
     * Load users into table
     */
    async loadUsers() {
        try {
            const response = await fetch('tables/users?limit=100');
            const result = await response.json();
            const users = result.data || [];
            
            const tbody = document.getElementById('usersTableBody');
            if (!tbody) return;
            
            tbody.innerHTML = users.map(user => `
                <tr>
                    <td>
                        <div style="display: flex; align-items: center; gap: 12px;">
                            <img src="${user.avatar_url}" style="width: 32px; height: 32px; border-radius: 50%;">
                            <strong>${user.full_name}</strong>
                        </div>
                    </td>
                    <td>${user.email}</td>
                    <td><span style="text-transform: capitalize;">${user.role}</span></td>
                    <td>${user.department || 'N/A'}</td>
                    <td>${user.last_login ? new Date(user.last_login).toLocaleString() : 'Never'}</td>
                    <td>
                        <span class="status-badge ${user.is_active ? 'status-active' : 'status-inactive'}">
                            ${user.is_active ? 'Active' : 'Inactive'}
                        </span>
                    </td>
                    <td class="table-actions">
                        <button class="btn-edit" onclick="AdminApp.editUser('${user.id}')">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn-delete" onclick="AdminApp.deleteUser('${user.id}')">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </td>
                </tr>
            `).join('');
        } catch (error) {
            console.error('Error loading users:', error);
        }
    },
    
    // CRUD operation stubs (to be implemented with modals)
    showAddTherapyModal() {
        alert('Add Therapy Area modal - To be implemented');
    },
    
    editTherapy(id) {
        alert('Edit therapy area: ' + id);
    },
    
    deleteTherapy(id) {
        if (confirm('Are you sure you want to delete this therapy area?')) {
            alert('Delete therapy area: ' + id);
        }
    },
    
    showAddHCPModal() {
        alert('Add HCP Location modal - To be implemented');
    },
    
    editHCP(id) {
        alert('Edit HCP location: ' + id);
    },
    
    deleteHCP(id) {
        if (confirm('Are you sure you want to delete this HCP location?')) {
            alert('Delete HCP location: ' + id);
        }
    },
    
    async showAddReportModal() {
        const modal = document.getElementById('uploadReportModal');
        modal.classList.add('active');
        
        // Load therapy areas
        await this.loadTherapyAreasForModal('therapyAreasCheckboxes');
        
        // Load tags for all categories
        await this.loadTagsForSelects();
        
        // Setup form submit handler
        const form = document.getElementById('uploadReportForm');
        form.onsubmit = async (e) => {
            e.preventDefault();
            await this.handleReportUpload();
        };
        
        // Setup applies to all checkbox handler
        const appliesToAllCheckbox = document.getElementById('appliesToAll');
        const therapyAreasContainer = document.getElementById('therapyAreasContainer');
        appliesToAllCheckbox.addEventListener('change', (e) => {
            if (e.target.checked) {
                therapyAreasContainer.style.display = 'none';
            } else {
                therapyAreasContainer.style.display = 'block';
            }
        });
    },
    
    async loadTherapyAreasForModal(containerId) {
        try {
            const result = await API.getTherapyAreas();
            const therapyAreas = result.data || [];
            const container = document.getElementById(containerId);
            
            if (!container) return;
            
            if (therapyAreas.length === 0) {
                container.innerHTML = '<p class="text-muted">No therapy areas available</p>';
                return;
            }
            
            container.innerHTML = therapyAreas.map(ta => `
                <label class="checkbox-label">
                    <input type="checkbox" name="therapy_areas" value="${ta.id}" data-name="${ta.therapy_name}">
                    <span>${ta.therapy_name}</span>
                </label>
            `).join('');
        } catch (error) {
            console.error('Error loading therapy areas:', error);
        }
    },
    
    async loadTagsForSelects(prefix = '') {
        try {
            const tagsByCategory = await TagService.getTagsByCategory(true);
            
            const categories = ['report_type', 'category', 'audience', 'priority', 'content_type'];
            
            for (const category of categories) {
                const selectId = prefix ? `${prefix}${category.charAt(0).toUpperCase()}${category.slice(1).replace(/_./g, x => x[1].toUpperCase())}Tag` : `${category.replace(/_/g, '')}Tag`;
                const select = document.getElementById(selectId);
                
                if (select) {
                    const tags = tagsByCategory[category] || [];
                    select.innerHTML = `<option value="">-- Select ${TagService.getCategoryDisplayName(category)} --</option>` + 
                        tags.map(tag => `<option value="${tag.id}">${tag.label}</option>`).join('');
                }
            }
        } catch (error) {
            console.error('Error loading tags:', error);
        }
    },
    
    async handleReportUpload() {
        try {
            const form = document.getElementById('uploadReportForm');
            const formData = new FormData(form);
            
            // Build report object
            const reportData = {
                title: formData.get('title'),
                description: formData.get('description'),
                pdf_url: formData.get('pdf_url'),
                thumbnail_url: formData.get('thumbnail_url'),
                author: formData.get('author'),
                date_published: formData.get('date_published') ? new Date(formData.get('date_published')).toISOString() : new Date().toISOString(),
                version: formData.get('version') || '1.0',
                file_size: parseFloat(formData.get('file_size')) || 0,
                page_count: parseInt(formData.get('page_count')) || 0,
                status: formData.get('status') || 'published',
                applies_to_all: document.getElementById('appliesToAll').checked,
                display_order: parseInt(formData.get('display_order')) || 0,
                is_featured: document.getElementById('reportFeatured').checked,
                download_count: 0,
                view_count: 0,
                date_uploaded: new Date().toISOString(),
                uploaded_by: Auth.getCurrentUser()?.id || 'admin',
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };
            
            // Create report
            const response = await fetch('tables/reports', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(reportData)
            });
            
            const newReport = await response.json();
            
            // Get selected therapy areas
            if (!reportData.applies_to_all) {
                const therapyAreaCheckboxes = document.querySelectorAll('input[name="therapy_areas"]:checked');
                const therapyAreaIds = Array.from(therapyAreaCheckboxes).map(cb => cb.value);
                
                if (therapyAreaIds.length > 0) {
                    await TagService.setReportTherapyAreas(newReport.id, therapyAreaIds);
                }
            }
            
            // Get selected tags
            const tagIds = [];
            const tagSelects = ['reportTypeTag', 'categoryTag', 'audienceTag', 'priorityTag', 'contentTypeTag'];
            tagSelects.forEach(selectId => {
                const select = document.getElementById(selectId);
                if (select && select.value) {
                    tagIds.push(select.value);
                }
            });
            
            if (tagIds.length > 0) {
                await TagService.setReportTags(newReport.id, tagIds);
            }
            
            // Show success message
            this.showNotification('Report uploaded successfully!', 'success');
            
            // Close modal and reload reports
            this.closeModal('uploadReportModal');
            form.reset();
            await this.loadReports();
            
        } catch (error) {
            console.error('Error uploading report:', error);
            this.showNotification('Error uploading report. Please try again.', 'error');
        }
    },
    
    async editReport(id) {
        try {
            // Load report data
            const response = await fetch(`tables/reports/${id}`);
            const report = await response.json();
            
            // Load therapy areas for the report
            const therapyAreaIds = await TagService.getReportTherapyAreas(id);
            
            // Load tags for the report
            const tags = await TagService.getReportTags(id);
            
            // Open edit modal
            const modal = document.getElementById('editReportModal');
            modal.classList.add('active');
            
            // Populate form
            document.getElementById('editReportId').value = report.id;
            document.getElementById('editReportTitle').value = report.title || '';
            document.getElementById('editReportDescription').value = report.description || '';
            document.getElementById('editReportAuthor').value = report.author || '';
            document.getElementById('editReportDatePublished').value = report.date_published ? new Date(report.date_published).toISOString().split('T')[0] : '';
            document.getElementById('editReportVersion').value = report.version || '';
            document.getElementById('editReportPdfUrl').value = report.pdf_url || '';
            document.getElementById('editReportThumbnail').value = report.thumbnail_url || '';
            document.getElementById('editAppliesToAll').checked = report.applies_to_all || false;
            document.getElementById('editReportStatus').value = report.status || 'published';
            document.getElementById('editReportFeatured').checked = report.is_featured || false;
            
            // Load therapy areas
            await this.loadTherapyAreasForModal('editTherapyAreasCheckboxes');
            
            // Check selected therapy areas
            therapyAreaIds.forEach(taId => {
                const checkbox = document.querySelector(`#editTherapyAreasCheckboxes input[value="${taId}"]`);
                if (checkbox) checkbox.checked = true;
            });
            
            // Load tags
            await this.loadTagsForSelects('edit');
            
            // Select current tags
            tags.forEach(tag => {
                let selectId = '';
                if (tag.category === 'report_type') selectId = 'editReportTypeTag';
                else if (tag.category === 'category') selectId = 'editCategoryTag';
                else if (tag.category === 'audience') selectId = 'editAudienceTag';
                else if (tag.category === 'priority') selectId = 'editPriorityTag';
                else if (tag.category === 'content_type') selectId = 'editContentTypeTag';
                
                if (selectId) {
                    const select = document.getElementById(selectId);
                    if (select) select.value = tag.id;
                }
            });
            
            // Setup form handler
            const form = document.getElementById('editReportForm');
            form.onsubmit = async (e) => {
                e.preventDefault();
                await this.handleReportEdit(id);
            };
            
            // Setup applies to all handler
            const appliesToAllCheckbox = document.getElementById('editAppliesToAll');
            const therapyAreasContainer = document.getElementById('editTherapyAreasContainer');
            appliesToAllCheckbox.addEventListener('change', (e) => {
                if (e.target.checked) {
                    therapyAreasContainer.style.display = 'none';
                } else {
                    therapyAreasContainer.style.display = 'block';
                }
            });
            
            if (report.applies_to_all) {
                therapyAreasContainer.style.display = 'none';
            }
            
        } catch (error) {
            console.error('Error loading report for edit:', error);
            this.showNotification('Error loading report. Please try again.', 'error');
        }
    },
    
    async handleReportEdit(reportId) {
        try {
            const form = document.getElementById('editReportForm');
            const formData = new FormData(form);
            
            // Build update object
            const updates = {
                title: formData.get('title'),
                description: formData.get('description'),
                pdf_url: formData.get('pdf_url'),
                thumbnail_url: formData.get('thumbnail_url'),
                author: formData.get('author'),
                date_published: formData.get('date_published') ? new Date(formData.get('date_published')).toISOString() : null,
                version: formData.get('version'),
                status: formData.get('status'),
                applies_to_all: document.getElementById('editAppliesToAll').checked,
                is_featured: document.getElementById('editReportFeatured').checked,
                updated_at: new Date().toISOString()
            };
            
            // Update report
            await fetch(`tables/reports/${reportId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            });
            
            // Update therapy areas
            if (!updates.applies_to_all) {
                const therapyAreaCheckboxes = document.querySelectorAll('#editTherapyAreasCheckboxes input[name="therapy_areas"]:checked');
                const therapyAreaIds = Array.from(therapyAreaCheckboxes).map(cb => cb.value);
                await TagService.setReportTherapyAreas(reportId, therapyAreaIds);
            }
            
            // Update tags
            const tagIds = [];
            const tagSelects = ['editReportTypeTag', 'editCategoryTag', 'editAudienceTag', 'editPriorityTag'];
            tagSelects.forEach(selectId => {
                const select = document.getElementById(selectId);
                if (select && select.value) {
                    tagIds.push(select.value);
                }
            });
            await TagService.setReportTags(reportId, tagIds);
            
            this.showNotification('Report updated successfully!', 'success');
            this.closeModal('editReportModal');
            await this.loadReports();
            
        } catch (error) {
            console.error('Error updating report:', error);
            this.showNotification('Error updating report. Please try again.', 'error');
        }
    },
    
    async deleteReport(id) {
        if (!confirm('Are you sure you want to delete this report? This action cannot be undone.')) {
            return;
        }
        
        try {
            // Delete report
            await fetch(`tables/reports/${id}`, { method: 'DELETE' });
            
            // Delete associations
            const therapyAreasResponse = await fetch(`tables/report_therapy_areas?search=${id}&limit=100`);
            const therapyAreasData = await therapyAreasResponse.json();
            const associations = (therapyAreasData.data || []).filter(a => a.report_id === id);
            
            for (const assoc of associations) {
                await fetch(`tables/report_therapy_areas/${assoc.id}`, { method: 'DELETE' });
            }
            
            // Delete tag associations
            const tagsResponse = await fetch(`tables/report_tags?search=${id}&limit=100`);
            const tagsData = await tagsResponse.json();
            const tagAssociations = (tagsData.data || []).filter(a => a.report_id === id);
            
            for (const assoc of tagAssociations) {
                await fetch(`tables/report_tags/${assoc.id}`, { method: 'DELETE' });
            }
            
            this.showNotification('Report deleted successfully', 'success');
            await this.loadReports();
            
        } catch (error) {
            console.error('Error deleting report:', error);
            this.showNotification('Error deleting report. Please try again.', 'error');
        }
    },
    
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
        }
    },
    
    showNotification(message, type = 'info') {
        // Simple notification (can be enhanced with a toast library)
        alert(message);
    },
    
    showAddUserModal() {
        alert('Add User modal - To be implemented');
    },
    
    editUser(id) {
        alert('Edit user: ' + id);
    },
    
    deleteUser(id) {
        if (confirm('Are you sure you want to delete this user?')) {
            alert('Delete user: ' + id);
        }
    }
};

// Initialize admin app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    AdminApp.initialize();
});

// Export for use in HTML onclick handlers
window.AdminApp = AdminApp;
