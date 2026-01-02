// =============================================
// AI ASSISTANT MODULE
// Gemini LLM Integration for Chart Intelligence
// =============================================

const AIAssistant = {
    // State
    isOpen: false,
    currentChart: null,
    chartContext: null,
    conversationId: null,
    messages: [],
    isLoading: false,
    quotaRemaining: null,
    
    // Settings (loaded from localStorage)
    settings: {
        systemPrompt: '',
        preferredModel: 'gemini-1.5-flash',
        temperature: 0.7,
        maxTokens: 1024,
        webSearchEnabled: true,
        conversationHistory: true,
        showDataSummary: true,
        modelFallback: true
    },
    
    // Prompt templates
    templates: [],

    // DOM Elements (cached after init)
    elements: {
        overlay: null,
        modal: null,
        messagesContainer: null,
        inputField: null,
        sendButton: null,
        contextBanner: null,
        quotaDisplay: null
    },

    // =============================================
    // INITIALIZATION
    // =============================================

    init() {
        console.log('AI Assistant: Initializing...');
        
        // Load saved settings
        this.loadSettings();
        
        // Create modal HTML if not exists
        if (!document.getElementById('aiChatModal')) {
            this.createModalHTML();
        }

        // Cache DOM elements
        this.cacheElements();
        
        // Bind event listeners
        this.bindEvents();
        
        // Add AI buttons to charts
        this.addAIButtonsToCharts();

        console.log('AI Assistant: Initialized successfully');
    },
    
    // Load settings from localStorage
    loadSettings() {
        try {
            const savedSettings = localStorage.getItem('aiAssistantSettings');
            if (savedSettings) {
                const parsed = JSON.parse(savedSettings);
                this.settings = { ...this.settings, ...parsed };
                console.log('AI Assistant: Settings loaded', this.settings);
            }
            
            const savedTemplates = localStorage.getItem('aiPromptTemplates');
            if (savedTemplates) {
                this.templates = JSON.parse(savedTemplates);
                console.log('AI Assistant: Templates loaded', this.templates.length);
            }
        } catch (e) {
            console.warn('AI Assistant: Error loading settings', e);
        }
    },
    
    // Get the appropriate template for a chart
    getTemplateForChart(chartName) {
        // First try to find a template matching the chart name
        let template = this.templates.find(t => 
            t.isActive && t.name.toLowerCase().includes(chartName.toLowerCase())
        );
        
        // If not found, use the default template
        if (!template) {
            template = this.templates.find(t => t.isDefault && t.isActive);
        }
        
        return template;
    },

    createModalHTML() {
        const modalHTML = `
            <!-- AI Chat Overlay -->
            <div class="ai-chat-overlay" id="aiChatOverlay"></div>
            
            <!-- AI Chat Modal -->
            <div class="ai-chat-modal" id="aiChatModal">
                <!-- Header -->
                <div class="ai-chat-header">
                    <div class="ai-chat-header-left">
                        <div class="ai-chat-avatar">
                            <i class="fas fa-robot"></i>
                        </div>
                        <div class="ai-chat-title-group">
                            <h3>Chart Intelligence</h3>
                            <div class="ai-chat-status">
                                <span class="status-dot"></span>
                                <span>Powered by Gemini</span>
                            </div>
                        </div>
                    </div>
                    <button class="ai-chat-close" id="aiChatClose">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <!-- Chart Context Banner -->
                <div class="ai-chat-context" id="aiChatContext">
                    <div class="ai-context-icon">
                        <i class="fas fa-chart-line"></i>
                    </div>
                    <div class="ai-context-info">
                        <div class="ai-context-label">Analyzing</div>
                        <div class="ai-context-value" id="aiContextValue">Market Size and Growth</div>
                    </div>
                </div>
                
                <!-- Messages Container -->
                <div class="ai-chat-messages" id="aiChatMessages">
                    <!-- Welcome message will be inserted here -->
                </div>
                
                <!-- Input Area -->
                <div class="ai-chat-input-area">
                    <div class="ai-chat-input-wrapper">
                        <textarea 
                            class="ai-chat-input" 
                            id="aiChatInput" 
                            placeholder="Ask a question about this chart..."
                            rows="1"
                        ></textarea>
                        <button class="ai-chat-send" id="aiChatSend">
                            <i class="fas fa-paper-plane"></i>
                        </button>
                    </div>
                    <div class="ai-input-options">
                        <label class="ai-option-toggle">
                            <input type="checkbox" id="aiWebSearch">
                            <span>Include web search</span>
                        </label>
                        <span class="ai-quota-info" id="aiQuotaInfo"></span>
                    </div>
                </div>
            </div>
        `;

        // Append to body
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    },

    cacheElements() {
        this.elements = {
            overlay: document.getElementById('aiChatOverlay'),
            modal: document.getElementById('aiChatModal'),
            messagesContainer: document.getElementById('aiChatMessages'),
            inputField: document.getElementById('aiChatInput'),
            sendButton: document.getElementById('aiChatSend'),
            closeButton: document.getElementById('aiChatClose'),
            contextValue: document.getElementById('aiContextValue'),
            quotaDisplay: document.getElementById('aiQuotaInfo'),
            webSearchToggle: document.getElementById('aiWebSearch')
        };
    },

    bindEvents() {
        // Close button
        this.elements.closeButton?.addEventListener('click', () => this.close());
        
        // Overlay click to close
        this.elements.overlay?.addEventListener('click', () => this.close());
        
        // Send button
        this.elements.sendButton?.addEventListener('click', () => this.sendMessage());
        
        // Enter key to send (Shift+Enter for new line)
        this.elements.inputField?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Auto-resize textarea
        this.elements.inputField?.addEventListener('input', (e) => {
            e.target.style.height = 'auto';
            e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
        });

        // Escape key to close
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.close();
            }
        });
    },

    // =============================================
    // ADD AI BUTTONS TO CHARTS
    // =============================================

    addAIButtonsToCharts() {
        // Define charts that should have AI buttons
        // Note: Market Size and Market Shares are now combined in sizeSegmentsSubtab
        const chartConfigs = [
            {
                containerId: 'sizeSegmentsSubtab',
                chartName: 'Size and Segments',
                chartType: 'combined',
                getContext: () => this.getSizeSegmentsContext()
            }
            // Add more charts here as needed
        ];

        chartConfigs.forEach(config => {
            this.addAIButtonToChart(config);
        });
    },

    addAIButtonToChart(config) {
        const container = document.getElementById(config.containerId);
        if (!container) {
            console.warn(`AI Assistant: Container ${config.containerId} not found`);
            return;
        }

        // Find the chart area within the container
        const chartArea = container.querySelector('.chart-area');
        if (!chartArea) {
            console.warn(`AI Assistant: Chart area not found in ${config.containerId}`);
            return;
        }

        // Check if button already exists
        if (chartArea.querySelector('.ai-assistant-btn')) {
            return;
        }

        // Create AI button
        const button = document.createElement('button');
        button.className = 'ai-assistant-btn';
        button.innerHTML = `
            <i class="fas fa-robot"></i>
            <span class="ai-sparkle"></span>
        `;
        button.setAttribute('data-chart-name', config.chartName);
        button.setAttribute('data-chart-type', config.chartType);

        // Click handler
        button.addEventListener('click', () => {
            this.open(config.chartName, config.chartType, config.getContext());
        });

        // Append to chart area
        chartArea.style.position = 'relative';
        chartArea.appendChild(button);

        console.log(`AI Assistant: Button added to ${config.chartName}`);
    },

    // =============================================
    // CHART CONTEXT EXTRACTION
    // =============================================

    getMarketSizeContext() {
        const therapyArea = AppState?.currentTherapy || 'Unknown';
        const periodType = AppState?.currentMarketSizePeriodType || 'Quarter';
        
        // Get data from AppState if available
        let dataSummary = '';
        
        try {
            const periods = AppState?.getFilteredPeriods(therapyArea, periodType) || [];
            const subsegments = AppState?.getFilteredSubsegments(therapyArea, periodType) || [];
            const data = AppState?.getFilteredMarketData(therapyArea, periodType) || [];
            
            if (periods.length > 0 && data.length > 0) {
                // Calculate totals per period
                const periodTotals = {};
                data.forEach(item => {
                    if (!periodTotals[item.period]) {
                        periodTotals[item.period] = 0;
                    }
                    periodTotals[item.period] += item.market_size || 0;
                });

                // Get first and last period totals for growth
                const firstPeriod = periods[0];
                const lastPeriod = periods[periods.length - 1];
                const firstValue = periodTotals[firstPeriod] || 0;
                const lastValue = periodTotals[lastPeriod] || 0;
                const growth = firstValue > 0 ? ((lastValue - firstValue) / firstValue * 100).toFixed(1) : 0;

                dataSummary = `
                    Therapy Area: ${therapyArea}
                    Period Type: ${periodType}
                    Time Range: ${firstPeriod} to ${lastPeriod}
                    Number of Periods: ${periods.length}
                    Segments: ${subsegments.join(', ')}
                    Market Size (${firstPeriod}): ₹${(firstValue / 100).toFixed(1)} Cr
                    Market Size (${lastPeriod}): ₹${(lastValue / 100).toFixed(1)} Cr
                    Overall Growth: ${growth}%
                `;
            } else {
                dataSummary = `Therapy Area: ${therapyArea}, Period Type: ${periodType}. No detailed data available.`;
            }
        } catch (e) {
            console.error('Error extracting market size context:', e);
            dataSummary = `Therapy Area: ${therapyArea}, Period Type: ${periodType}. Error extracting data.`;
        }

        return {
            chartType: 'Line Chart',
            chartTitle: `Market Size and Growth - ${therapyArea}`,
            dataSummary: dataSummary.trim(),
            chartName: 'marketSize'
        };
    },

    getMarketShareContext() {
        const therapyArea = AppState?.currentTherapy || 'Unknown';
        const periodType = AppState?.currentMarketSharePeriodType || 'Quarter';
        const currentPeriod = AppState?.currentMarketSharePeriod || 'Latest';

        let dataSummary = '';
        
        try {
            const data = AppState?.getMarketShareData(therapyArea, periodType, currentPeriod) || [];
            
            if (data.length > 0) {
                const shares = data.map(item => `${item.segment}: ${item.market_share}%`).join(', ');
                dataSummary = `
                    Therapy Area: ${therapyArea}
                    Period: ${currentPeriod}
                    Market Shares: ${shares}
                `;
            } else {
                dataSummary = `Therapy Area: ${therapyArea}, Period: ${currentPeriod}. No detailed data available.`;
            }
        } catch (e) {
            console.error('Error extracting market share context:', e);
            dataSummary = `Therapy Area: ${therapyArea}. Error extracting data.`;
        }

        return {
            chartType: 'Doughnut Chart',
            chartTitle: `Market Shares - ${therapyArea}`,
            dataSummary: dataSummary.trim(),
            chartName: 'marketShare'
        };
    },

    getSizeSegmentsContext() {
        // Combined context for Size and Segments tab (both line chart and pie chart)
        const sizeContext = this.getMarketSizeContext();
        const shareContext = this.getMarketShareContext();
        
        const therapyArea = AppState?.currentTherapy || 'Unknown';
        
        return {
            chartType: 'Combined (Line + Pie Charts)',
            chartTitle: `Size and Segments - ${therapyArea}`,
            dataSummary: `
                === MARKET SIZE AND GROWTH ===
                ${sizeContext.dataSummary}
                
                === MARKET SEGMENTS ===
                ${shareContext.dataSummary}
            `.trim(),
            chartName: 'sizeSegments'
        };
    },

    // =============================================
    // MODAL OPEN/CLOSE
    // =============================================

    open(chartName, chartType, context) {
        console.log('AI Assistant: Opening for', chartName);
        
        this.currentChart = chartName;
        this.chartContext = context;
        this.conversationId = null; // New conversation
        this.messages = [];

        // Update context banner
        if (this.elements.contextValue) {
            this.elements.contextValue.textContent = chartName;
        }

        // Show welcome message
        this.showWelcomeMessage();

        // Show modal
        this.elements.overlay?.classList.add('active');
        this.elements.modal?.classList.add('active');
        this.isOpen = true;

        // Focus input
        setTimeout(() => {
            this.elements.inputField?.focus();
        }, 300);
    },

    close() {
        this.elements.overlay?.classList.remove('active');
        this.elements.modal?.classList.remove('active');
        this.isOpen = false;
    },

    // =============================================
    // MESSAGES
    // =============================================

    showWelcomeMessage() {
        const suggestions = this.getSuggestionsForChart(this.currentChart);
        
        const welcomeHTML = `
            <div class="ai-welcome-message">
                <div class="ai-welcome-icon">
                    <i class="fas fa-lightbulb"></i>
                </div>
                <h4>How can I help you?</h4>
                <p>Ask me anything about the ${this.currentChart} chart. Here are some suggestions:</p>
                <div class="ai-suggestions">
                    ${suggestions.map(s => `
                        <button class="ai-suggestion-btn" data-question="${s}">${s}</button>
                    `).join('')}
                </div>
            </div>
        `;

        this.elements.messagesContainer.innerHTML = welcomeHTML;

        // Bind suggestion clicks
        this.elements.messagesContainer.querySelectorAll('.ai-suggestion-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const question = btn.dataset.question;
                this.elements.inputField.value = question;
                this.sendMessage();
            });
        });
    },

    getSuggestionsForChart(chartName) {
        const suggestions = {
            'Market Size and Growth': [
                'What are the key trends in this data?',
                'Which segment is growing the fastest?',
                'What is the projected market size for next year?',
                'Summarize the market performance'
            ],
            'Market Shares': [
                'Which company has the largest market share?',
                'How has the competitive landscape changed?',
                'What factors drive market share shifts?',
                'Compare the top 3 competitors'
            ]
        };

        return suggestions[chartName] || [
            'What insights can you provide?',
            'Summarize the key points',
            'What trends do you see?',
            'What should I focus on?'
        ];
    },

    addMessage(role, content) {
        const message = {
            role,
            content,
            timestamp: new Date()
        };
        this.messages.push(message);

        const messageHTML = `
            <div class="ai-message ${role}">
                <div class="ai-message-avatar">
                    <i class="fas fa-${role === 'user' ? 'user' : 'robot'}"></i>
                </div>
                <div>
                    <div class="ai-message-content">${this.formatMessage(content)}</div>
                    <div class="ai-message-time">${this.formatTime(message.timestamp)}</div>
                </div>
            </div>
        `;

        // Remove welcome message if it exists
        const welcomeMsg = this.elements.messagesContainer.querySelector('.ai-welcome-message');
        if (welcomeMsg) {
            welcomeMsg.remove();
        }

        this.elements.messagesContainer.insertAdjacentHTML('beforeend', messageHTML);
        this.scrollToBottom();
    },

    showTypingIndicator() {
        const typingHTML = `
            <div class="ai-message assistant" id="aiTypingIndicator">
                <div class="ai-message-avatar">
                    <i class="fas fa-robot"></i>
                </div>
                <div class="ai-message-content">
                    <div class="ai-typing-indicator">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                </div>
            </div>
        `;

        this.elements.messagesContainer.insertAdjacentHTML('beforeend', typingHTML);
        this.scrollToBottom();
    },

    hideTypingIndicator() {
        const indicator = document.getElementById('aiTypingIndicator');
        if (indicator) {
            indicator.remove();
        }
    },

    showError(message) {
        const errorHTML = `
            <div class="ai-error-message">
                <i class="fas fa-exclamation-circle"></i>
                <span>${message}</span>
            </div>
        `;

        this.elements.messagesContainer.insertAdjacentHTML('beforeend', errorHTML);
        this.scrollToBottom();
    },

    formatMessage(content) {
        // Basic markdown-like formatting
        return content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`(.*?)`/g, '<code>$1</code>')
            .replace(/\n/g, '<br>');
    },

    formatTime(date) {
        return date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    },

    scrollToBottom() {
        if (this.elements.messagesContainer) {
            this.elements.messagesContainer.scrollTop = this.elements.messagesContainer.scrollHeight;
        }
    },

    updateQuotaDisplay(remaining) {
        this.quotaRemaining = remaining;
        
        if (this.elements.quotaDisplay && remaining !== null) {
            this.elements.quotaDisplay.textContent = `${remaining} questions left this month`;
            
            // Add warning classes
            this.elements.quotaDisplay.classList.remove('warning', 'danger');
            if (remaining <= 10) {
                this.elements.quotaDisplay.classList.add('danger');
            } else if (remaining <= 25) {
                this.elements.quotaDisplay.classList.add('warning');
            }
        }
    },

    // =============================================
    // SEND MESSAGE TO LLM
    // =============================================

    async sendMessage() {
        const message = this.elements.inputField?.value.trim();
        
        if (!message || this.isLoading) {
            return;
        }

        // Clear input
        this.elements.inputField.value = '';
        this.elements.inputField.style.height = 'auto';

        // Add user message
        this.addMessage('user', message);

        // Show loading state
        this.isLoading = true;
        this.elements.sendButton.disabled = true;
        this.showTypingIndicator();

        try {
            // Call LLM service
            const response = await this.callLLMService(message);
            
            // Hide typing indicator
            this.hideTypingIndicator();
            
            // Add assistant response
            this.addMessage('assistant', response.response);
            
            // Update conversation ID for follow-ups
            if (response.conversationId) {
                this.conversationId = response.conversationId;
            }
            
            // Update quota
            if (response.quotaRemaining !== undefined) {
                this.updateQuotaDisplay(response.quotaRemaining);
            }

        } catch (error) {
            console.error('AI Assistant Error:', error);
            this.hideTypingIndicator();
            this.showError(error.message || 'Failed to get response. Please try again.');
        } finally {
            this.isLoading = false;
            this.elements.sendButton.disabled = false;
        }
    },

    async callLLMService(message) {
        // Check if Supabase config is available
        if (typeof SUPABASE_CONFIG === 'undefined' || !SUPABASE_CONFIG.url || !SUPABASE_CONFIG.anonKey) {
            console.warn('AI Assistant: Supabase not configured, using demo mode');
            return this.getDemoResponse(message);
        }

        // Try to get auth token if SupabaseClient is available
        let token = null;
        if (typeof SupabaseClient !== 'undefined') {
            try {
                token = await SupabaseClient.getAuthToken();
            } catch (e) {
                console.warn('AI Assistant: Could not get auth token', e);
            }
        }
        
        // Use anon key if no auth token (anonymous mode)
        const authHeader = token ? `Bearer ${token}` : `Bearer ${SUPABASE_CONFIG.anonKey}`;

        // Get settings
        const enableWebSearch = this.elements.webSearchToggle?.checked || this.settings.webSearchEnabled;
        
        // Get template for this chart
        const template = this.getTemplateForChart(this.currentChart);
        
        // Build request with settings
        const requestBody = {
            message,
            conversationId: this.conversationId,
            chartContext: this.chartContext,
            enableWebSearch,
            // Include settings for the Edge Function
            settings: {
                systemPrompt: template?.systemPrompt || this.settings.systemPrompt,
                userPromptTemplate: template?.userPrompt,
                preferredModel: this.settings.preferredModel,
                temperature: this.settings.temperature,
                maxTokens: this.settings.maxTokens,
                modelFallback: this.settings.modelFallback
            }
        };
        
        console.log('AI Assistant: Calling Edge Function with settings...', {
            model: this.settings.preferredModel,
            temperature: this.settings.temperature,
            template: template?.name || 'default'
        });
        
        try {
            const response = await fetch(`${SUPABASE_CONFIG.url}/${SUPABASE_CONFIG.functions.llmChat}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': authHeader,
                    'apikey': SUPABASE_CONFIG.anonKey
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('AI Assistant: Edge Function error', response.status, errorText);
                
                // If auth error, try demo mode
                if (response.status === 401) {
                    console.warn('AI Assistant: Auth required, using demo mode');
                    return this.getDemoResponse(message);
                }
                
                let errorMessage = 'Failed to get response';
                try {
                    const errorData = JSON.parse(errorText);
                    errorMessage = errorData.error || errorMessage;
                } catch (e) {
                    errorMessage = errorText || errorMessage;
                }
                throw new Error(errorMessage);
            }

            return await response.json();
        } catch (error) {
            console.error('AI Assistant: Network error', error);
            
            // If network error, try demo mode
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                console.warn('AI Assistant: Network error, using demo mode');
                return this.getDemoResponse(message);
            }
            
            throw error;
        }
    },

    // Demo response for testing without backend
    getDemoResponse(message) {
        const responses = {
            default: `Based on the **${this.chartContext?.chartTitle || 'chart'}** data:

This is a demo response. To enable full AI capabilities:

1. Configure your Supabase credentials in \`js/supabase-config.js\`
2. Ensure your Gemini API key is set in Supabase secrets
3. Sign in to the application

**Key observations from the visible data:**
• The chart shows important market trends
• Multiple segments are represented
• Growth patterns can be identified

Would you like me to analyze a specific aspect of this data?`,
            
            trend: `**Trend Analysis for ${this.chartContext?.chartTitle || 'this chart'}:**

Based on the data summary provided:
${this.chartContext?.dataSummary || 'No specific data available'}

**Key Trends Identified:**
1. Overall market trajectory appears positive
2. Segment performance varies by category
3. Seasonal patterns may be present

*Note: This is a demo response. Connect to Gemini for detailed AI analysis.*`,

            summary: `**Executive Summary:**

The ${this.chartContext?.chartTitle || 'market'} shows dynamic growth patterns across multiple segments.

**Highlights:**
• Market size has shown consistent growth
• Leading segments continue to outperform
• Opportunities exist in emerging categories

*For detailed AI-powered insights, please configure the Supabase backend.*`
        };

        // Simple keyword matching for demo
        const lowerMessage = message.toLowerCase();
        let responseKey = 'default';
        
        if (lowerMessage.includes('trend')) {
            responseKey = 'trend';
        } else if (lowerMessage.includes('summary') || lowerMessage.includes('summarize')) {
            responseKey = 'summary';
        }

        return {
            response: responses[responseKey],
            conversationId: 'demo-' + Date.now(),
            quotaRemaining: 95
        };
    }
};

// =============================================
// INITIALIZE ON DOM READY
// =============================================

document.addEventListener('DOMContentLoaded', () => {
    // Wait a bit for other scripts to load
    setTimeout(() => {
        AIAssistant.init();
    }, 500);
});

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.AIAssistant = AIAssistant;
}
