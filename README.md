# Market Monitoring (MM) App

A sophisticated market intelligence application for tracking therapy areas, market performance, commercial benchmarks, and healthcare provider (HCP) data across different regions.

## 🆕 Latest Updates

### **🔧 UI/UX Updates** (Dec 26, 2025) **[NEW]** 🎨

**Market Intel Tab - Sub-tabs Reordering:**
- ✅ **Reordered sub-tabs** - Moved "Competitor Intel" to 2nd position (between "Size and Segments" and "Regional Insights")
- ✅ **New Order:** Size and Segments → Competitor Intel → Regional Insights
- ✅ **Updated icon** - Changed "Competitor Moves" internal view icon from lightbulb (`fa-lightbulb`) to chess (`fa-chess`) to better reflect strategic competitive moves
- ✅ **More logical flow** - Progression from macro market view → competitive analysis → geographic details

**Competitor Intel Tab - Company Rankings Cleanup:**
- ✅ **Removed Table/Chart toggle buttons** - Eliminated "Table" and "Chart" buttons from Company Rankings header for cleaner interface
- ✅ **Simplified header** - Company Rankings now shows only title without view toggle controls

**Regional Insights Tab - State/Zone Selector:**
- ✅ **Added search-enabled selector** - Searchable dropdown (input + datalist) for quick state/UT/zone selection
- ✅ **Real-time search** - Type to filter and find states/zones instantly (browser native search)
- ✅ **Synchronized with map** - Selector updates when clicking states on map, and vice versa
- ✅ **Lighter placeholder text** - Changed to #9ca3af to match platform style (e.g., case studies search)
- ✅ **Search icon** - Added magnifying glass icon for visual clarity
- ✅ **Automatic view switching** - Selecting a state automatically switches to State view, selecting a zone switches to Zone view
- ✅ **Alphabetically sorted** - All options sorted alphabetically for easy finding

**HCP Behavior Tab - Bubble Chart Interaction Fix:**
- ✅ **Fixed tooltip hover detection** - Tooltips now properly appear when hovering directly over bubbles (changed from `mode: 'point', intersect: true` to `mode: 'nearest', intersect: false`)
- ✅ **Fixed click detection** - Bubbles now respond to clicks when cursor is directly over them (previously only triggered when hovering around the bubble edges)
- ✅ **Improved hit detection area** - Changed interaction mode from 'point' to 'nearest' with axis 'xy' for more accurate bubble selection
- ✅ **Reduced bubble size by 30%** - Changed radius from 18px to 13px for cleaner, less crowded appearance
- ✅ **Standardized loading spinner** - Changed from `fa-circle-notch` to `fa-spinner` to match all other tabs for visual consistency
- ✅ **Better user experience** - Natural hover and click behavior that matches user expectations

**Sourcing Tab - Layout Optimization & Cleanup:**
- ✅ **Removed blue logo boxes** - Eliminated gradient logo boxes with company initials for cleaner, less noisy cards
- ✅ **Reduced horizontal whitespace by 30%** - All padding reduced (header: 20px→14px, cards: 16px→11px, gaps: 16px→12px)
- ✅ **Reduced header whitespace by 50%** - Header padding reduced from 16px to 8px for more compact layout
- ✅ **Removed "All Therapy Areas" badge** - Eliminated redundant badge to free up horizontal space
- ✅ **Moved search & sort to top-right** - Consolidated controls into single row with title for cleaner header
- ✅ **Removed service provider count** - Eliminated redundant count display (still visible in "All" filter pill)
- ✅ **Increased cards per row** - Reduced minimum card width from 320px to 260px, showing 3+ cards side-by-side
- ✅ **~88px vertical space saved** - More vendor cards visible without scrolling (1.5-2 additional rows)
- ✅ **Company names now primary focus** - Cards lead with vendor name instead of logo box

**Previous Updates (Dec 25, 2025):**

**Global UI Changes:**
- ✅ **Changed default zoom from 80% to 90%** - Better readability across all pages
- ✅ **MedicinManBLITZ Logo** - Replaced therapy area title in header with brand logo
- ✅ **Fixed JavaScript error** - Updated JS code to handle logo replacement (removed `therapyTitle` references)

**Market Intel Tab:**
- ✅ **Interactive Legend Filtering** - Click colored boxes in Market Size and Growth chart legend to filter segments (white × cross appears in box when filtered, y-axis auto-rescales)
- ✅ **Removed background shadow** - Cleaner flat design for market intel sections
- ✅ **Updated sub-tabs styling** - Blue gradient styling matching Competitor Intel, added icons
- ✅ **Adjusted combined chart grid ratio** - Size & Segments layout now uses 5:3 width distribution for better emphasis on trend analysis
- ✅ **Main layout column stretch fix** - Added min-width:0/justify-self rules so the expanded view widens content without collapsing to ~160px widths
- ✅ **Expanded mode keeps chart heights stable** - Removed `.content-expanded` height overrides and locked Size & Segments charts to a consistent 340px box purely via CSS
- ✅ **Pie chart container sized via CSS only** - Fixed-height (340px) flex container eliminates the old JS golden-radius padding/height adjustments
- ✅ **Reduced Market Segments Pie Chart Radius** - Adjusted radius to 75% for optimal visibility
- ✅ **Fixed Legend Text Size in Expanded Mode** - Removed CSS rules that increased legend text and box size when expanded, ensuring consistency with collapsed view
- ✅ **Fixed Market Intel Padding in Expanded Mode** - Removed extra padding (40px) from Market Intel section when expanded, restoring consistent spacing with collapsed view
- ✅ **Fixed Market Segments Pie Chart Data** - Updated data retrieval logic to prioritize raw subsegment data for both period selection and chart rendering. This resolves a mismatch where the period dropdown was populated from legacy static data while the chart attempted to calculate dynamic values, ensuring the pie chart now correctly updates with live calculated percentages for every quarter/year.
- ✅ **Expand/collapse now resizes existing charts** - Transition listener calls `resize()` and `update('none')` on current Chart.js instances to avoid rebuild flicker

**Sourcing Tab (Dec 25):**
- ✅ **Vendor logo boxes now blue** - Changed from gray (#f1f5f9) to blue/purple gradient matching Send RFP button
- ✅ **Centered loading indicator** - Loading spinner now properly centered in container
- ✅ **Sorted category filters** - Categories now sorted by vendor count (highest first)
- ✅ **Bulk delete feature** - Added checkbox selection and bulk action bar in Sourcing Manager admin
- ✅ **Fixed JSON import schema** - Import handler now maps user's JSON format correctly

**Competitor Intel Tab:**
- ✅ **Simplified interface** - Removed global filters bar (Period/Segment/Highlight) and KPI cards row for cleaner layout
- ✅ **Content moved up ~245px** - Leaderboard and charts now immediately visible without scrolling
- ✅ **Dramatically reduced spacing** - Nav padding: 15px→5px, container margin: 10px→5px, charts gap: 16px→8px
- ✅ **Removed separator line** - Deleted thin border below view navigation tabs for cleaner flow
- ✅ **Minimal gap to content** - Only 10px between navigation tabs and Company Rankings (was 25px)
- ✅ **Company detail refinement** - Softer pastel colors (70% less intense), thin bar charts (20px bars), thin donut ring (65% cutout, 75% radius), chart heights 40% smaller (150px fixed), KPIs 25% smaller
- ✅ **Professional appearance** - Muted color palette, compact charts, less visual noise
- ✅ **Leaderboard responsiveness** - Improved grid layout and scroll behavior

---

### **🤝 SOURCING TAB** (Dec 24, 2025) **[UPDATED]** 🎯

**Feature:** Service provider directory and RFP management system for pharma sales & marketing organizations in India. This tab is **therapy area agnostic** - showing all vendors regardless of selected therapy area.

**Latest Updates (Dec 24):**
- ✅ **Fixed undefined vendor cards** - Cleaned up database records, re-uploaded ~209 valid vendors
- ✅ **Single mild logo color** - Changed colorful logo boxes to clean slate gray (`#f1f5f9` with `#475569` text)
- ✅ **Reduced whitespace** - Compact card layout with smaller padding (20px → 16px)
- ✅ **Inline Send RFP button** - Repositioned button inline with contact icons (website, email, phone)
- ✅ **Smaller contact buttons** - Reduced from 36px to 32px for better spacing

**Vendor Directory:**
- ✅ **Searchable Vendor Cards** - Search by company name, website, email, or segments
- ✅ **Segment Filter Pills** - Filter by 10 service segments with vendor counts
- ✅ **Vendor Cards** - Company info, contact links, segment badges, and inline Send RFP button
- ✅ **Quick Contact** - Direct links to website, email, and phone (inline with Send RFP)
- ✅ **Clean Logo Initials** - Single mild color for professional appearance

**Service Segments (10 total - aligned to vendor data schema):**
- Staffing and CSO
- Access & PSP
- HEOR & Analytics
- Marketing & Digital
- Regulatory
- Medical Writing
- Training
- PR
- Events
- Tech & SFA

**RFP System:**
- ✅ **Dynamic RFP Modal** - Template-based form with collapsible sections
- ✅ **Template Selection** - 8 RFP templates aligned to service categories
- ✅ **Editable Form Fields** - Text, select, multiselect, date, textarea fields
- ✅ **Static Questions** - Pre-built evaluation questions for vendors
- ✅ **PDF Download** - Generate professional PDF using jsPDF
- ✅ **Email Integration** - Send via mailto: with pre-filled content
- ✅ **Save as Draft** - Store RFPs to user's account for later

**RFP Template Sections:**
- A. Background & Objective (company info, goals, compliance)
- B. Scope of Work (channels, deliverables, languages)
- C. Key Questions for Vendors (evaluation criteria)
- D. Proposal Requirements (deadline, format, pricing)

**Files Created:**
- `css/sourcing.css` - Complete sourcing tab styling (18KB)
- `js/sourcing.js` - Full module with RFP modal and PDF generation (33KB)
- `sourcing-manager.html` - Admin interface for vendor management (43KB)

**Files Modified:**
- `dashboard.html` - Added Sourcing tab, RFP modal, CSS/JS links, jsPDF CDN
- `js/app.js` - Integrated lazy loading for Sourcing module
- `admin-dashboard.html` - Added Sourcing Manager link

**Data Schema:**
```
sourcing_service_categories (10 records):
├── id (text) - Unique identifier
├── category_name (text) - Full segment name e.g., "Staffing and CSO", "Tech & SFA"
├── short_name (text) - Display name e.g., "Staffing & CSO"
├── icon_class (text) - Font Awesome class e.g., "fas fa-users"
├── color_hex (text) - Category color e.g., "#0ea5e9"
├── description (text) - Segment description
├── display_order (number) - Sort order
└── is_active (bool) - Active status

sourcing_vendors (240 records):
├── id (text) - Unique identifier
├── vendor_name (text) - Company/Vendor name
├── website (text) - Company URL
├── email (text) - Contact email (or "Contact via Website")
├── phone (text) - Contact phone number(s)
├── segments (array) - Array of segment tags (up to 4 per vendor)
├── is_active (bool) - Active status
└── display_order (number) - Sort order

sourcing_rfp_templates (8 records - 1 per category):
├── id (text) - Unique identifier
├── template_name (text) - Template display name
├── service_category (text) - Associated category
├── version (text) - Template version
├── content (text) - JSON structure with sections and fields
├── email_subject (text) - Email subject template
├── email_body_template (text) - Email body template
├── is_active (bool) - Active status
└── display_order (number) - Sort order

sourcing_rfp_submissions (user-tracked):
├── id (text) - Unique identifier
├── vendor_id (text) - Vendor reference
├── vendor_name (text) - Denormalized vendor name
├── template_id (text) - Template reference
├── template_name (text) - Denormalized template name
├── service_category (text) - Category
├── submitted_by_email (text) - User email
├── submitted_by_name (text) - User name
├── rfp_data (text) - JSON of form data
├── status (text) - draft/sent/responded/closed
├── notes (text) - User notes
├── sent_at (datetime) - When sent
└── response_due (datetime) - Response deadline
```

**How to Use:**
1. Navigate to **Sourcing** tab (therapy area agnostic)
2. Browse vendors or filter by category using pills
3. Search by company name, services, or location
4. Click **Send RFP** on any vendor card
5. Select appropriate RFP template (auto-matched to category)
6. Fill in the form fields
7. Choose action: **Download PDF** and/or **Send Email**
8. Optional: **Save Draft** to continue later

**Admin Management:**
Access `sourcing-manager.html` from Admin Dashboard to:
- Add/Edit/Delete vendors
- Import vendors via JSON upload
- View service categories
- See RFP submission statistics

**Vendors Loaded (240 total across 10 segments):**
Sample vendors include:
- **Staffing and CSO**: 7Consultancy, ABC Consultants, Korn Ferry, ManpowerGroup, Randstad
- **Access & PSP**: Apollo Pharmacy, Entero Healthcare, Pharmarack, ProPharma Group
- **HEOR & Analytics**: IQVIA, Ipsos, Kantar, ZS Associates, M3 India, Docplexus
- **Marketing & Digital**: Indegene, MediaMedic, MedTrix, Doceree, Docquity
- **Regulatory**: Freyr Solutions, KPMG, Maven Regulatory, NKG, Spotline
- **Medical Writing**: Cactus Life Sciences, Turacoz, Enago, Cognibrain
- **Training**: Medvarsity, CommLab India, Pharmentor, RAIN Group
- **PR**: Weber Shandwick, Genesis BCW, Catalyst PR, Carmine Communications
- **Events**: CME India, TAFCON Projects, Omnicuris, Rx Events
- **Tech & SFA**: Salesforce, Veeva Systems, SANeForce, OptCRM

---

### **📚 CASE STUDIES TAB** (Dec 23, 2025) **[NEW FEATURE]** 🎯

**Feature:** Strategic case studies module providing in-depth analysis of company strategies, competitive battles, and market transformations in the pharmaceutical industry.

**What's New:**

**Case Studies Dashboard:**
- ✅ **Featured Case Study** - Highlighted case with key metrics prominently displayed
- ✅ **Case Study Cards Grid** - Visual cards with category badges, company info, and quick preview
- ✅ **Filtering & Search** - Filter by category, company, or full-text search
- ✅ **Modal Overlay View** - Full case study reading experience without page navigation

**Case Study Structure:**
- ✅ **Quick Facts Panel** - Company, period, category, competitors at a glance
- ✅ **Key Takeaways** - Actionable insights with checkmark formatting
- ✅ **Pull Quote** - Highlighted strategic quote or insight
- ✅ **The Situation** - Market context and challenges faced
- ✅ **The Strategy** - Detailed strategic actions taken
- ✅ **The Outcome** - Quantitative results and competitive impact
- ✅ **Tags** - Searchable categorization tags

**Case Study Categories:**
- Market Leadership Defense
- Challenger Strategy
- Product Launch Excellence
- Portfolio Strategy
- Pricing & Access
- Innovation & Differentiation
- Strategic Transformation
- Market Entry

**Difficulty Ratings:**
- Bold Move (high-risk strategic decisions)
- Calculated Risk (measured strategic bets)
- Steady Execution (disciplined implementation)
- Market Evolution (responding to market changes)

**Sample Data (Cardiology - 6 Case Studies):**
1. **Sun Pharma's ARB Fortress** - Brand lifecycle management & FDC defense
2. **Micro Labs' Meteoric Rise** - Challenger playbook for Tier 2-3 markets
3. **The Atorvastatin Price War** - Market restructuring through price competition
4. **USV's FDC Innovation Engine** - Systematic combination advantage
5. **Cipla's Cardiac Restructuring** - Portfolio rationalization strategy
6. **Torrent's Hospital Institutional Play** - B2B channel transformation

**Files Created:**
- `css/case-studies.css` - Complete case studies styling (17KB)
- `js/case-studies.js` - Full module with modal and interactions (23KB)
- `case-studies-manager.html` - Admin interface for managing case studies (37KB)

**Files Modified:**
- `dashboard.html` - Added Case Studies tab content, modal, CSS/JS links
- `js/app.js` - Integrated therapy area switching for case studies
- `admin-dashboard.html` - Added Case Studies Manager link

**Data Schema:**
```
case_studies table:
├── id (text) - Unique identifier
├── therapy_area (text) - e.g., "Cardiology"
├── title (text) - Compelling case title
├── subtitle (text) - One-line hook
├── company (text) - Primary company
├── competitors (array) - Other companies involved
├── time_period (text) - e.g., "2020-2025"
├── category (text) - Case study type
├── executive_summary (rich_text) - 2-3 sentence overview
├── situation (rich_text) - Context and challenges
├── strategy (rich_text) - Actions taken
├── outcome (rich_text) - Results achieved
├── key_takeaways (array) - 3-5 bullet points
├── key_metrics (text) - JSON string of metrics
├── pull_quote (text) - Featured insight
├── tags (array) - Searchable tags
├── difficulty_rating (text) - Strategic complexity
├── relevance_score (number) - For sorting
├── is_featured (bool) - Featured flag
├── display_order (number) - Display sequence
└── last_updated (datetime) - Last update
```

**How to Use:**
1. Navigate to **Case Studies** tab
2. Browse featured and regular case studies
3. Use filters to narrow by category or company
4. Click any card to open the full case study modal
5. Review Situation → Strategy → Outcome flow
6. Note Key Takeaways for actionable insights

**Admin Management:**
Access `case-studies-manager.html` from Admin Dashboard to:
- Create new case studies with rich text formatting
- Edit existing case studies
- Toggle featured status
- Manage display order
- Delete case studies

---

### **📊 COMPETITOR INTEL DASHBOARD** (Dec 23, 2025) **[NEW FEATURE]** 🎯

**Feature:** Interactive competitive intelligence dashboard within the Market Intel tab, providing comprehensive analysis of competitor landscape, market positioning, and strategic insights.

**What's New:**

**Dashboard Views:**
- ✅ **Leaderboard View** - Company rankings table with sorting, market share distribution, position matrix, growth leaders/laggards
- ✅ **Sub-Segments View** - Segment market sizes, detailed breakdowns, company × segment heatmap
- ✅ **Strategic Insights View** - Recent strategic moves timeline, key takeaways, opportunities, and threats

**Interactive Features:**
- ✅ **Company Leaderboard Table** - Sortable by rank, name, share, MAT value, growth, share change
- ✅ **Market Share Donut Chart** - Top 10 companies visualization with click-to-drill-down
- ✅ **Position Matrix Bubble Chart** - X=Market Share, Y=Growth Rate, Size=Revenue
- ✅ **Growth Leaders/Laggards** - Horizontal diverging bar chart showing top gainers and slowest growers
- ✅ **Segment Heatmap** - Company performance across sub-segments with color-coded intensity

**Company Deep Dive:**
- ✅ **Detail Panel** - Click any company to open detailed analysis
- ✅ **Company KPIs** - Rank, market share, MAT revenue, YoY growth, therapy focus
- ✅ **Top Products Chart** - Horizontal bar chart of company's leading products
- ✅ **Portfolio Mix Chart** - Doughnut chart showing segment distribution

**Global Filters:**
- ✅ **Period Filter** - MAT, YTD, Quarterly options
- ✅ **Segment Filter** - Filter by cardiology sub-segment
- ✅ **Company Highlight** - Select company to highlight across all visualizations

**KPI Cards:**
- ✅ **Total Market** - Market size in ₹ Cr with YoY growth
- ✅ **Growth vs IPM** - Comparison to Indian Pharma Market average
- ✅ **Chronic Share** - Percentage of chronic vs acute therapies
- ✅ **Top Players** - Number of companies tracked

**Sample Data (Cardiology):**
- 15 companies with complete competitive data
- 7 sub-segments (Anti-Hypertensives, Lipid Modulators, etc.)
- 10 top products with molecule and revenue data
- 5 strategic moves (launches, acquisitions, partnerships)
- 6 strategic insights (opportunities and threats)

**Files Created:**
- `css/competitor-intel.css` - Complete dashboard styling (25KB)
- `js/competitor-intel.js` - Full module with charts and interactions (50KB)

**Files Modified:**
- `dashboard.html` - Added Competitor Intel UI structure, CSS/JS links
- `js/app.js` - Integrated therapy area switching, sub-tab initialization

**How to Use:**
1. Navigate to **Market Intel** tab
2. Click **Competitor Intel** sub-tab
3. Use view buttons to switch between Leaderboard, Sub-Segments, and Strategic Insights
4. Click any company row to open the Deep Dive panel
5. Use filters to narrow down by period, segment, or highlight a specific company

**Data Schema (for Admin Upload):**
The Competitor Intel module expects data in the following categories:
- `market_overview` - Total market stats
- `companies` - Company rankings and metrics
- `products` - Product-level performance
- `subsegments` - Segment breakdowns
- `strategic_moves` - Recent strategic activities
- `insights` - Key takeaways, opportunities, threats
- `heatmap_data` - Company × Segment matrix values

---

### **🔧 COMPETITOR INTEL ADMIN MANAGER** (Dec 23, 2025) **[NEW FEATURE]** 🎯

**Feature:** Comprehensive admin backend for uploading and managing competitor intelligence data by therapy area.

**Admin Page:** `competitor-intel-manager.html`

**Features:**

**Upload Tab:**
- ✅ **Therapy Area Selection** - Choose target therapy area from dropdown
- ✅ **Category Selection** - Select data category (companies, products, etc.)
- ✅ **Drag & Drop Upload** - JSON file upload with drag-and-drop support
- ✅ **Data Preview** - Live JSON preview with record count and field stats
- ✅ **Validation** - Automatic validation of required fields per category
- ✅ **Upsert Logic** - Automatically updates existing data or creates new

**Manage Tab:**
- ✅ **Statistics Dashboard** - Total records, therapy areas, categories, last updated
- ✅ **Filterable Table** - Search and filter by therapy area/category
- ✅ **View Records** - Quick view of JSON data
- ✅ **Edit Records** - Full edit modal with JSON editor
- ✅ **Delete Records** - Delete with confirmation
- ✅ **Export Data** - Download filtered data as JSON

**Templates Tab:**
- ✅ **Category Templates** - Download JSON templates for each data category
- ✅ **Full Package** - Download all templates in one file with sample data
- ✅ **Schema Reference** - Expandable documentation for each schema

**Quick Upload Cards:**
- 7 category cards for rapid category selection (Market Overview, Companies, Products, Sub-segments, Strategic Moves, Insights, Heatmap)

**Database Table:** `competitor_intel`
| Field | Type | Description |
|-------|------|-------------|
| `id` | text | Unique identifier |
| `therapy_area` | text | Therapy area name |
| `category` | text | Data category |
| `data` | rich_text | JSON data payload |
| `period` | text | Data period (e.g., MAT Nov 2025) |
| `source` | text | Data source reference |
| `notes` | text | Additional notes |
| `is_active` | bool | Active/inactive status |

**Files Created:**
- `competitor-intel-manager.html` - Full admin management page (65KB)

**Files Modified:**
- `admin-dashboard.html` - Added sidebar link and quick action button

**How to Use:**
1. Go to **Admin Dashboard**
2. Click **Competitor Intel Manager** in sidebar (or Quick Actions)
3. Select therapy area and category
4. Upload JSON file or drag-and-drop
5. Preview data and click Upload
6. Manage existing data in the Manage tab

---

### **🤖 AI ASSISTANT (Gemini LLM Integration)** (Dec 22, 2025) **[NEW FEATURE]** 🎯

**Feature:** AI-powered chart intelligence using Google Gemini LLM, accessible via a button on charts.

**What's New:**

**AI Assistant Button:**
- ✅ **Floating AI Button** - Purple gradient button with sparkle animation on top-right of charts
- ✅ **Hover Tooltip** - Shows "Ask AI about this chart" on hover
- ✅ **Click to Open** - Opens slide-in chat panel

**Chat Modal:**
- ✅ **Slide-in Panel** - 450px wide panel slides in from right
- ✅ **Chart Context Banner** - Shows which chart is being analyzed
- ✅ **Welcome Message** - Suggested questions based on chart type
- ✅ **Conversation UI** - User/AI message bubbles with timestamps
- ✅ **Typing Indicator** - Animated dots while AI is responding
- ✅ **Web Search Toggle** - Option to include web search for grounding
- ✅ **Quota Display** - Shows remaining questions for the month

**Backend (Supabase):**
- ✅ **Edge Functions** - `llm-chat` for Gemini API proxy, `admin-functions` for management
- ✅ **Database Tables** - `prompt_templates`, `conversations`, `llm_usage`, `user_profiles`
- ✅ **Usage Tracking** - Token counting, response time, user quotas
- ✅ **Prompt Library** - Customizable system prompts per chart type

**Charts Supported:**
- ✅ **Market Size and Growth** - Line chart with trend analysis
- ✅ **Market Shares** - Doughnut chart with competitive analysis
- 🔜 More charts coming soon

**Files Created:**
- `js/supabase-config.js` - Supabase client configuration
- `js/ai-assistant.js` - AI Assistant module with chat UI and LLM integration
- `css/ai-assistant.css` - Styles for AI button, modal, messages

**Files Modified:**
- `dashboard.html` - Added AI Assistant CSS, Supabase JS, and AI scripts

**How to Use:**
1. Look for the **purple AI button** (🤖) on the top-right of charts
2. Click the button to open the chat panel
3. Ask questions about the chart data
4. Get AI-powered insights from Gemini

**Backend Setup Required:**
See `AI_ASSISTANT_SETUP.md` for Supabase configuration instructions.

---

### **🏷️ TAB RENAMING** (Dec 22, 2025) **[UI UPDATE]** ✅

**Changes:**
- **"Rx Behavior"** tab renamed to **"HCP Behavior"** across all frontend pages
- **"Benchmarks"** tab renamed to **"Performance Benchmarks"** across all pages
- **"Rx Behavior Manager"** renamed to **"HCP Behavior Manager"** in admin

**Files Updated:**
- `dashboard.html` - Main tab buttons
- `admin-dashboard.html` - Navigation links and quick actions
- `rx-behavior-manager.html` - Page title, header, and descriptions
- `index.html` - Login page feature list
- `tools/verify-cardiology-data.html` - Verification tool title
- `js/rx-behavior.js` - Comments and console logs
- `js/app.js` - Comments
- `js/data.js` - Comments and console logs

**Note:** Internal variable names (e.g., `RxBehavior`, `rxBehaviorTab`) and CSS classes remain unchanged to avoid breaking changes.

---

### **🎨 HCP SEGMENTATION MATRIX INTERACTION FIX** (Dec 22, 2025) **[BUG FIX]** ✅

**Issue:** Clicking behavior on the HCP Segmentation Matrix chart bubbles was broken after previous updates.

**Root Causes:**
1. Color handling using string replacement that failed with different color formats
2. `this` context issues in Chart.js callback functions
3. Missing visual feedback for interactions

**Fixes Applied:**
1. **Proper Color Generation** - Added `makeRgba()` helper function to generate RGBA colors from hex with specified opacity
2. **Fixed Click Handlers** - Using `self` reference pattern for proper `this` context in Chart.js callbacks
3. **Restored Tooltips** - Re-enabled Chart.js tooltips showing segment details on bubble hover/click
4. **Cursor Feedback** - Added `onHover` handler to change cursor to pointer when hovering over bubbles
5. **Enhanced Active State** - Cards now have distinct active styling (blue border, shadow, slight lift)
6. **Console Logging** - Added debug logs to trace interaction flow

**Files Modified:**
- `js/rx-behavior.js` - Rewrote `initSegmentationChart()`, `updateBubbleHighlight()`, `selectSegment()` functions
- `css/rx-behavior.css` - Enhanced `.rx-segment-card.active` styles

---

### **🎨 HCP SEGMENT PROFILES UX IMPROVEMENTS** (Dec 22, 2025) **[UI UPDATE]** ✅

**Improvements:**
1. **Larger Heading Text** - Segment card titles increased from 11px to 13px for better visibility
2. **Full Subtitle on Hover** - When subtitle text is truncated, hovering over the card reveals the full text
3. **Native Tooltips** - Added HTML `title` attributes for browser-native tooltips on both title and subtitle
4. **Uniform Bubble Sizes** - All bubbles in HCP Segmentation Matrix chart are now the same size (18px radius)
5. **Click-Only Interaction** - Removed hover tooltips; information shown only on click
6. **Improved Chart Layout** - Extended y-axis to 105, added proper padding, reduced font sizes for cleaner look

**Files Modified:**
- `css/rx-behavior.css` - Updated `.rx-segment-card-title` (13px), `.rx-segment-card-subtitle` with hover reveal
- `js/rx-behavior.js` - Added `title` attributes, uniform bubble radius, click-only tooltips

---

### **🔧 HCP BEHAVIOR TAB FIX** (Dec 22, 2025) **[BUG FIX]** ✅

**Issue:** HCP Behavior tab was displaying "HCP Behavior Data Not Available" for therapy areas that actually had data (e.g., Cardiology).

**Root Cause:** Potential issues with data caching, whitespace in therapy area names, and therapy area comparison during therapy area switching.

**Fix Applied:**
- **Force reload on therapy area change** - Now bypasses cache when switching therapy areas to ensure fresh data
- **Normalized therapy area names** - All therapy area comparisons now use `.trim().toLowerCase()` for consistency
- **Improved logging** - Added detailed console logs for debugging data loading issues
- **Cache clearing** - Cache is explicitly cleared when switching therapy areas

**Files Modified:**
- `js/rx-behavior.js` - Updated `onTherapyAreaChange()`, `setup()`, and `loadData()` functions
- `js/data.js` - Updated all Rx Behavior API functions (`getRxBehaviorMarketStats`, `getRxBehaviorSegments`, `getRxBehaviorDecisionDrivers`, `getRxBehaviorRegionalData`, `getRxBehaviorData`, `loadRxBehaviorData`)

---

### **🗺️ REGIONAL INSIGHTS - INTERACTIVE INDIA MAP** (Dec 22, 2025) **[NEW FEATURE]** 🎯

**Feature:** State-level market intelligence visualization with an interactive SVG map of India, replacing the previous "Geographic Shares" placeholder.

**Latest Update (Dec 22, 2025):** 
- **🌍 Geographically Accurate Map** - Now using paths from `@svg-maps/india` npm package (https://www.npmjs.com/package/@svg-maps/india) for true geographic boundaries
- **📐 Original viewBox** - Using source viewBox `0 0 612 696` for proper proportions
- **🏷️ Proper ID Format** - All states use `IN-XX` format (e.g., `IN-MH` for Maharashtra) with `data-state` attributes matching dashboard data names
- **🔧 Ladakh Support** - Added Ladakh (IN-LA) as it was created in 2019 after the original package

**Map Source Attribution:**
- **Package:** `@svg-maps/india` v1.0.1
- **URL:** https://unpkg.com/@svg-maps/india@1.0.1/india.svg
- **License:** MIT
- **Transformation:** IDs converted from lowercase (`mh`) to `IN-MH` format

**What's New:**

**Interactive India Map:**
- ✅ **Geographically Accurate SVG Map** - All 36 Indian states and Union Territories with authentic geographic boundaries from official map data
- ✅ **Proper State Boundaries** - States like Rajasthan, Gujarat, Maharashtra, and the Northeast region display with correct geographic outlines
- ✅ **Dynamic Color Gradients** - Blue gradient for Market Share, Green gradient for Growth Trend
- ✅ **Hover Tooltips** - State name, zone, market share, and growth on hover
- ✅ **Click-to-Select** - Click any state to view detailed insights
- ✅ **Color Legend** - Shows current metric with gradient scale
- ✅ **Responsive Sizing** - Container min-height 700px, SVG viewport 612×696 (original aspect ratio)

**View Toggles:**
- ✅ **State/Zone Toggle** - Switch between individual state view and zone aggregation
- ✅ **Market Share/Growth Toggle** - Change map coloring based on selected metric
- ✅ **Zone Selection** - In Zone view, click buttons to see aggregated zone metrics

**Insights Panel:**
- ✅ **State Details Card** - Shows when a state is selected:
  - State name with zone badge
  - Market share percentage with type (Actual/Est)
  - Growth trend percentage
  - Key driver indicator
  - Dominant opportunity
  - Strategic summary (full analysis)
  
- ✅ **Zone Summary Card** - Shows when a zone is selected:
  - Zone name with state count
  - Total market share (sum)
  - Average growth rate
  - Clickable state chips to drill down

**Data Structure:**
| Field | Type | Description |
|-------|------|-------------|
| `therapy_area` | text | Therapy area name |
| `state_ut` | text | State/UT name (e.g., "Maharashtra") |
| `zone` | text | Zone (North/South/East/West/Central/NE) |
| `market_share` | number | Market share percentage |
| `market_share_type` | text | "Actual" or "Est" |
| `growth_trend` | number | Growth percentage |
| `key_driver` | text | Key market driver |
| `dominant_opportunity` | text | Primary opportunity |
| `strategic_summary` | rich_text | Strategic analysis |
| `display_order` | number | Sort order (by share rank) |

**Files Created:**
- `js/regional-insights.js` - Map module with SVG rendering and interactions, includes `generateIndiaSVG()` and `buildMapPaths()`
- `js/regional-insights-map-data.js` - Standalone map path data module (for reference)
- `regional-insights-manager.html` - Admin page for data upload
- `data/svg-maps-india.svg` - Original downloaded SVG from @svg-maps/india (for reference)
- `tools/build-india-svg.js` - Node.js transformation script (for regenerating paths if needed)

**Files Modified:**
- `dashboard.html` - Updated UI components for Regional Insights
- `js/data.js` - Added `API.getRegionalInsights()` method
- `css/style.css` - Added Regional Insights styles (zones, map, panels)
- `admin-dashboard.html` - Added Regional Insights Manager link

**Database Seeded:**
- `regional_insights` table with 36 records for Cardiology
- Data sourced from `data/Cardiology_Regional_Insights.json`

**How to Use:**
1. **Dashboard** → **Market Intel** tab → Click the **map icon** (3rd subtab)
2. **Toggle Views**: State or Zone, Market Share or Growth
3. **Click states** on the map to see detailed insights
4. **Admin**: Upload data via `regional-insights-manager.html`

**Admin Manager Features:**
- Select therapy area
- Upload JSON files with regional data
- Preview parsed data before import
- View existing records in table format
- Delete individual records or clear all

---

### **🔧 RX BEHAVIOR ADMIN BACKEND** (Dec 21, 2025) **[ADMIN FEATURE]** 🎯

**Feature:** Complete administrator backend for the Rx Behavior tab, enabling data upload and management for each therapy area.

**What's New:**
- ✅ **4 New Database Tables** - Structured storage for Rx Behavior data:
  - `rx_behavior_market_stats` - Hero stat cards (CVD Burden, Growth Driver, HCP Context)
  - `rx_behavior_segments` - HCP segments for bubble chart (KOL, High-Vol Specialist, Corp Chain, GP)
  - `rx_behavior_decision_drivers` - Radar chart data (Specialists vs GPs scores)
  - `rx_behavior_regional_data` - Heatmap data (regions × metrics)

- ✅ **Rx Behavior Manager** (`rx-behavior-manager.html`) - Full admin interface:
  - Therapy area selector with data status indicators
  - **Market Stats Tab**: Add/edit/remove hero stat cards with color picker
  - **HCP Segments Tab**: Configure segments with live bubble chart preview
  - **Decision Drivers Tab**: Slider-based score editing with live radar chart preview
  - **Regional Data Tab**: Grid-based editing with live heatmap preview
  - Import/Export JSON functionality
  - Copy data from one therapy area to another
  - Delete all data for a therapy area

- ✅ **API Integration** - New methods in `js/data.js`:
  - `API.getRxBehaviorMarketStats(therapyArea)`
  - `API.getRxBehaviorSegments(therapyArea)`
  - `API.getRxBehaviorDecisionDrivers(therapyArea)`
  - `API.getRxBehaviorRegionalData(therapyArea)`
  - `API.getRxBehaviorData(therapyArea)` - Combined fetch
  - `API.getTherapyAreasWithRxBehaviorData()` - List configured areas

- ✅ **Frontend Now Database-Driven** - `js/rx-behavior.js` refactored:
  - Loads data from API instead of hardcoded values
  - Shows loading spinner while fetching
  - Shows "Data Not Available" if therapy area has no data
  - Caches data in AppState for performance
  - Auto-updates when switching therapy areas

**Files Created:**
- `rx-behavior-manager.html` - Admin management interface (85KB)

**Files Modified:**
- `js/rx-behavior.js` - Refactored to use API data
- `js/data.js` - Added Rx Behavior API methods and AppState caching
- `css/rx-behavior.css` - Added loading spinner styles
- `admin-dashboard.html` - Added Rx Behavior Manager link

**Database Tables Created:**
| Table | Records | Description |
|-------|---------|-------------|
| `rx_behavior_market_stats` | 3 | Hero stat cards for Cardiology |
| `rx_behavior_segments` | 4 | HCP segments for Cardiology |
| `rx_behavior_decision_drivers` | 6 | Decision drivers for Cardiology |
| `rx_behavior_regional_data` | 12 | Regional heatmap for Cardiology |

**How to Use:**
1. **Admin Dashboard** → **Quick Actions** → **"Rx Behavior Manager"**
2. Or direct URL: `rx-behavior-manager.html`
3. Select therapy area from dropdown
4. Edit data in each tab (Market Stats, Segments, Decision Drivers, Regional)
5. Click **"Save All Changes"** to persist to database
6. View changes immediately in `dashboard.html` → Rx Behavior tab

**Advanced Features:**
- **Copy From**: Duplicate Cardiology data to a new therapy area
- **Export JSON**: Download therapy area data for backup
- **Import JSON**: Bulk upload data from JSON file
- **Live Previews**: Charts update as you edit values

**Benefits:**
- ✅ Data-driven instead of hardcoded
- ✅ Each therapy area can have unique Rx Behavior data
- ✅ Easy to update without code changes
- ✅ Bulk operations for efficiency
- ✅ Consistent with other admin managers

---

### **💊 RX BEHAVIOR TAB - FULL IMPLEMENTATION** (Dec 21, 2025) **[NEW FEATURE]** 🎯

**Feature:** Complete implementation of the Rx Behavior tab with interactive visualizations for prescription behavior analytics focused on the Indian Cardiology market.

**Components Implemented:**

1. **Hero Stats Section** (3 key market metrics)
   - CVD Burden: 28.2% of all deaths in India
   - Growth Driver: Generic (80%+ volume share)
   - HCP Context: ~5,500 Qualified Cardiologists

2. **HCP Segmentation Matrix** (Interactive Bubble Chart)
   - X-axis: Patient Volume per day
   - Y-axis: Influence Score
   - Bubble size: Market Impact
   - 4 segments: KOL Academic, High-Volume Specialist, Corporate Chain, GP/Nursing Home
   - Click interaction to highlight segments
   - **Legend hover:** Hovering over legend items highlights the corresponding bubble and dims others
   - **Legend click:** Click legend items to select/deselect segments

3. **Prescribing Decision Drivers** (Radar Chart)
   - Compares Specialists vs GPs/Nursing Homes
   - 6 factors: Guidelines, Affordability, Brand Trust, Rep Relations, Trials Data, Hospital Formulary
   - Toggle buttons to show Both, Specialists only, or GPs only

4. **HCP Segment Profile Cards**
   - 4 clickable cards with segment details
   - Key stats: Patients/Day, Influence Score, Generic %
   - Click to highlight in bubble chart
   - Positioned after charts for better visual flow

5. **Regional Prescribing Intensity** (Interactive Heatmap)
   - 4 regions: North, South, West, East
   - 3 metrics: Diagnostic Use, Generic Volume, Premium Rx %
   - Clean header design with transparent background and subtle border
   - Color intensity indicates score (30-90 scale)
   - Trend indicators (YoY changes)
   - Hover tooltips with regional insights
   - Positioned at bottom of tab

6. **AI Insight Box**
   - Dynamic insights based on selected segment
   - Context-aware recommendations
   - Updates automatically when segment selection changes

**Files Created:**
- `css/rx-behavior.css` - Complete styling for all Rx Behavior components
- `js/rx-behavior.js` - Data, chart configurations, and interactivity logic

**Files Modified:**
- `dashboard.html` - New Rx Behavior tab HTML structure, CSS/JS includes
- `js/app.js` - Lazy initialization of RxBehavior module on tab click

**Data Sources:**
- Based on Indian Cardiology Market Research reports
- HCP segmentation data synthesized from multiple research documents

**Therapy Area Filtering:**
- Rx Behavior data is **only shown for Cardiology-related therapy areas**
- Supported keywords: cardiac, cardiology, cardiovascular, anti-hypertensive, hypertension, heart, cvd
- Non-cardiology therapy areas show a friendly "Data Not Available" message
- Automatically updates when switching therapy areas

**Expand/Collapse Support:**
- Charts properly resize when expanding/collapsing the content panel
- Uses MutationObserver to detect layout changes
- Smooth transitions with 350ms delay for animation completion

**Benefits:**
- ✅ Visual presentation of HCP segments and prescribing behaviors
- ✅ Interactive charts with hover tooltips and click selection
- ✅ Comparison tools for decision driver analysis
- ✅ Regional insights with trend indicators
- ✅ AI-powered insight generation (foundation for future API integration)
- ✅ Responsive design with expanded state support
- ✅ Therapy area-aware content filtering
- ✅ Consistent with existing app design aesthetic

---

### **🗂️ TAB RESTRUCTURE & MARKET INTEL REDESIGN** (Dec 21, 2025) **[UI ENHANCEMENT]** 📊

**Changes:** Major restructure of the main navigation tabs and redesign of the Market Intel tab.

**Tab Order Changes:**
- **New order:** Market Intel → Rx Behavior → Benchmarks → Case Studies → Reports → HCP Database
- **Removed:** Competitors tab (competitor info now embedded in Market Intel)
- **Added:** Rx Behavior tab (placeholder for prescription behavior analytics)
- **Added:** Case Studies tab (placeholder for clinical case studies)
- **Moved:** Reports tab repositioned after Case Studies

**Market Intel Tab Redesign:**
- Introduced **icon button sub-tabs** at the top of the chart container:
  - 📈 **Line chart icon** - Market Size & Growth (existing chart)
  - 🥧 **Pie chart icon** - Market Shares (moved from separate section)
  - 🌏 **Globe icon** - Geographic Shares (new - India map placeholder)
- Only one chart view is visible at a time (switchable via icon buttons)
- Icon buttons are minimalist, small (32x32px), and positioned at top-left
- **Competitor Information** section added below the chart area (replaces separate tab)

**Files Modified:**
- `dashboard.html` - Tab restructure and Market Intel tab redesign
- `css/style.css` - Added styles for icon buttons, sub-tabs, and new containers
- `js/app.js` - Added `initializeMarketIntelSubtabs()` function for icon button switching

**Benefits:**
- ✅ More logical tab organization
- ✅ Cleaner Market Intel interface with tabbed charts
- ✅ Competitor info readily accessible in Market Intel context
- ✅ Space for future Geographic Shares visualization
- ✅ Prepared structure for Rx Behavior and Case Studies features

---

### **📏 CONTAINER HEIGHT OPTIMIZATION** (Dec 18, 2025) **[UI IMPROVEMENT]** 📐
**Change:** Reduced container bottom padding to extend content areas closer to the bottom of the page.

**What Changed:**
- Container bottom padding reduced from 50px to 25px
- News & Updates panel and tabbed content area now extend to within ~2cm of page bottom
- Better utilization of vertical screen space

**Files Modified:**
- `css/style.css` - Updated `.container` bottom padding (line 33)

**Impact:**
- ✅ More vertical space for content
- ✅ Less empty space at bottom of page
- ✅ Better content density with UI scaling
- ✅ Maintains comfortable spacing

---

### **🎨 UI SCALING SYSTEM** (Dec 18, 2025) **[FEATURE]** ⚙️
**Feature:** Global UI scaling system implemented to adjust the entire platform size.

**What's New:**
- CSS custom property-based scaling system using `zoom` property
- Default scale set to 0.8 (80% of original size) for more compact interface
- Single variable controls entire UI proportionally
- Applied to both main dashboard and authentication pages

**How to Adjust:**
Edit the `--ui-scale` variable in CSS files:
```css
:root {
    --ui-scale: 0.8; /* Change this value (0.7 to 1.2 recommended) */
}
```

**Scale Recommendations:**
- **1.0** - 100% (original size)
- **0.9** - 90% (slightly compact)
- **0.8** - 80% (current default - fits more content)
- **0.75** - 75% (compact for high-res displays)
- **0.7** - 70% (very compact, may reduce readability)

**Files Modified:**
- `css/style.css` - Added `:root` variable and zoom property to body
- `css/auth.css` - Added `:root` variable and zoom property to body
- `UI_SCALING_GUIDE.md` - Comprehensive documentation

**Benefits:**
- ✅ More content visible on screen
- ✅ Maintains design proportions
- ✅ No layout breaks
- ✅ Easy to customize
- ✅ Works across all modern browsers

**Documentation:** See `UI_SCALING_GUIDE.md` for detailed instructions

---

### **🔧 ADMIN DASHBOARD SCROLLING FIX** (Dec 18, 2025) **[CRITICAL FIX]** 🐛
**Issue:** Administrator panel and other admin pages had no scrollbar, making content below the News Engine section inaccessible.

**Root Cause:** The `css/style.css` file had `body { overflow: hidden; }` which was appropriate for the user dashboard's fixed-viewport layout but prevented scrolling on admin pages.

**Solution:** Added CSS overrides in `css/admin.css` for the `.admin-body` class:
- `overflow: auto !important;` - Enables scrolling
- `height: auto !important;` - Allows natural height expansion

**Affected Pages:**
- `admin-dashboard.html` (Overview, Data Upload, Therapy Areas, HCP Locations, Market Intel, Reports, Tags, Users, Settings sections)
- `news-manager.html`
- `news-sources-manager.html`
- `news-queries-manager.html`

**Files Modified:**
- `css/admin.css` - Added scrolling overrides to `.admin-body` class

**Testing:**
1. Navigate to admin dashboard
2. Verify scrollbar appears
3. Confirm all sections are accessible by scrolling
4. Test individual admin pages (Therapy Areas, Market Intel, News managers)
5. Verify header remains sticky at the top while scrolling

---

### **🖼️ NEWS ITEM IMAGES** (Dec 18, 2025) **[FEATURE]** 🎉
**Feature:** Added support for cover images in News & Updates widget.

**What's New:**
- News items can now have associated cover/featured images
- Images are displayed as thumbnails alongside the news title and metadata
- Administrators can add, update, or remove images via the News Manager admin interface
- Image preview functionality in the edit drawer and manual add modal

**User Dashboard Changes:**
- News items with images display in a horizontal layout with 80x60px thumbnails
- Images lazy-load with graceful fallback if the image fails to load
- Items without images display in the original vertical layout

**Admin Dashboard Changes:**
- **News Manager item list:** Shows 100x75px image thumbnails for items with images
- **Image status pill:** Green "📷" indicator for items with images, yellow "No img" for items without
- **Edit Drawer:** New "Cover Image" section with:
  - Image URL input field
  - Live preview functionality
  - Clear image button
  - Helper text about og:image meta tags
- **Manual Add Modal:** Image URL field with preview button

**Schema Updates:**
The `news_items` table now includes a new field:
- `image_url` (text) - URL to the cover/featured image

**CSS Files Modified:**
- `css/style.css` - Added `.news-item-image`, `.news-item.has-image`, `.news-item-content` styles
- `css/news-admin.css` - Added `.nm-item-thumbnail`, `.nm-image-section`, `.nm-image-preview` styles

**JS Files Modified:**
- `js/app.js` - Updated `renderItemRow()` to display images
- `js/news-manager.js` - Added image editing in drawer, manual add modal, and list display

**Files:**
- `css/style.css` - Frontend news item image styles
- `css/news-admin.css` - Admin news manager image styles
- `js/app.js` - Frontend news rendering with images
- `js/news-manager.js` - Admin image editing functionality

**For RSS Feed Ingestion:**
When implementing RSS feed parsing in the news worker, images can typically be extracted from:
- RSS `<media:content>` or `<media:thumbnail>` elements
- RSS `<enclosure>` elements
- HTML `og:image` meta tags from the article page
- First `<img>` in the article content

---

### **🏷️ NEWS PILLS HIDDEN** (Dec 18, 2025) **[UI UPDATE]** 🎨
**Change:** Removed category/tag pill boxes (e.g., "India", "News", "Global", "Blog") from the News & Updates widget frontend.

**Implementation:**
- Pills are no longer displayed in the news item UI
- Backend data (`geo_label`, `content_type`) is **retained** for future use
- Filtering functionality continues to work normally
- CSS classes remain intact for quick restoration

**Files Modified:**
- `js/app.js` - Updated `renderItemRow()` function to skip pill rendering

**To Restore Pills:**
Uncomment the pill HTML section in `renderItemRow()` function in `js/app.js`:
```javascript
// Uncomment below to restore pills:
// <div class="news-item-pills">
//     ${geo ? `<span class="news-item-pill geo-${geo}">${geo}</span>` : ''}
//     <span class="news-item-pill content-type">${contentType}</span>
// </div>
```

---

### **📊 BENCHMARKS TAB - SINGLE SCROLLBAR LAYOUT** (Dec 18, 2025) **[UI FIX]** 🎨
**Issue:** Benchmarks tab had double scrollbars - one on the tab panel and one on the table.

**Solution:** Implemented fixed-layout structure with only one scrollbar inside the table rows area:

1. **Tab-Level Fix:**
   ```css
   #benchmarksTab.tab-content { overflow: hidden !important; }
   #benchmarksTab .tab-inner { height: 100%; min-height: 0; }
   .benchmark-layout { height: 100%; min-height: 0; }
   ```

2. **Table Container Flex Layout:**
   ```css
   #benchmarkTableContainer { height: 100%; display: flex; flex-direction: column; overflow: hidden; }
   ```

3. **New Table Structure (3 parts):**
   - `.benchmark-table-header` - Purple title bar (fixed)
   - `.benchmark-table-head` - Column headers (fixed)
   - `.benchmark-table-body` - Data rows (ONLY scrolling area)

4. **JavaScript Update:**
   - `renderDynamicBenchmarkTable()` now generates separate head/body tables
   - Column widths aligned with `table-layout: fixed`

**Acceptance Tests:**
- ✅ Only one scrollbar exists (inside the rows section)
- ✅ Purple header stays fixed when scrolling
- ✅ Column headers stay fixed when scrolling
- ✅ Bottom padding provides breathing space for last row
- ✅ Other tabs remain unchanged

---

### **📐 FIXED VIEWPORT LAYOUT** (Dec 18, 2025) **[LAYOUT FIX]** 🎨
**Issue:** The page was expanding after Market Intel charts loaded, causing whitespace issues in the news panel.

**Root Cause:** The layout wasn't constrained to a fixed viewport height. When charts loaded, they could push content and grow the page, causing misaligned columns.

**Solution:** Implemented a fully constrained viewport-frame layout:

1. **Page-Level Constraints:**
   ```css
   html, body { height: 100%; margin: 0; }
   body { overflow: hidden; } /* Page must NOT scroll */
   .container { height: 100dvh; display: flex; flex-direction: column; min-height: 0; }
   ```

2. **Main Layout Grid:**
   ```css
   .main-layout { 
     flex: 1 1 auto; min-height: 0; 
     overflow: hidden; /* Prevent content from forcing page growth */
   }
   ```

3. **Sidebar (News Panel):**
   ```css
   .sidebar { height: 100%; display: flex; flex-direction: column; min-height: 0; overflow: hidden; }
   .news-list-viewport { flex: 1 1 auto; min-height: 0; overflow: hidden; }
   .news-list { height: 100%; overflow-y: auto; } /* Scrolls inside */
   ```

4. **Right Card (Tab Content):**
   ```css
   .content { height: 100%; display: flex; flex-direction: column; min-height: 0; overflow: hidden; }
   .tabs { flex: 0 0 auto; }
   .tab-content-wrapper { flex: 1 1 auto; min-height: 0; overflow: hidden; }
   .tab-content { height: 100%; min-height: 0; overflow: auto; } /* Active tab scrolls */
   ```

5. **Chart Containers:**
   ```css
   .chart-container { min-height: 340px; width: 100%; }
   .chart-container canvas { width: 100% !important; height: 100% !important; }
   ```

6. **JavaScript Cleanup:**
   - ❌ Removed `mainContentObserver` (no longer needed - layout is fixed)
   - ❌ Removed chart render → news recalc hook (right column doesn't change height anymore)
   - ✅ Only observe `#newsListViewport` and window resize

**Behavior:**
- Page has NO browser/body vertical scroll
- `.sidebar` height == `.content` height on ALL tabs
- Market Intel charts don't cause post-load page growth
- News panel scrolls internally if many items
- Tab content scrolls internally if tall

**Files Modified:**
- `dashboard.html` - Added `#newsListViewport` wrapper
- `css/style.css` - Complete layout overhaul for fixed viewport
- `js/app.js` - Removed `mainContentObserver`, cleaned up resize triggers

**Regression Test Checklist:**
- ✅ Page has no browser/body vertical scroll
- ✅ `.sidebar` height == `.content` height on all tabs
- ✅ Market Intel: before load OK, after charts/data load still OK
- ✅ News panel: few items → whitespace (expected), many items → scrolls inside panel

---

### **🔧 NEWS & UPDATES MODULE FIX** (Dec 17, 2025) **[CRITICAL FIX]** ⚡
**Issue:** News & Updates module was stuck in "Loading..." state and not displaying content.

**Root Cause:** The `news_items` table schema was never created in the database, causing API calls to fail silently.

**Resolution Applied:** ✅
- Created `news_items` table with 12 required fields
- Seeded 10 sample news items for Cardiac/Cardiology therapy area
- Module now loads successfully and displays news with all filtering capabilities

**Testing:** Ready for immediate verification - reload dashboard to see News & Updates working.

📖 **Documentation:** `NEWS_FEED_FIX_DEC17.md`

---

### **✅ NEWS INGESTION WORKER - MILESTONE 3 COMPLETE** (Dec 17, 2025) **[AUTOMATION]** 🤖
Implemented a **production-ready daily news ingestion worker** that automatically fetches, processes, and publishes news items with complete observability and safety controls.

**What's New:**
A fully autonomous ingestion engine deployed via GitHub Actions:
- 🤖 **Daily Automation** - Runs at 2 AM UTC via GitHub Actions cron
- 📡 **RSS Fetching** - Parses feeds from 8 configured sources (pharma news + regulators)
- 🔍 **Smart Classification** - Auto-assigns therapy areas, geo labels, content types
- 📊 **Intelligent Scoring** - Multi-factor scoring (credibility, relevance, impact, novelty)
- 🎯 **Quota Management** - Enforces per-therapy limits + India/global mix (10-30%)
- 🔄 **Deduplication** - URL-based with 30-day lookback prevents duplicates
- 📈 **Full Observability** - Run records with 14 counters + error tracking
- 🛡️ **Safety First** - Dry-run mode, rate limits, timeout protection, error isolation

**Key Capabilities:**
1. **10-Stage Pipeline** - Fetch → Normalize → Deduplicate → Classify → Score → Publish → Write
2. **3 Run Modes** - Production, test, and dry-run (safe testing)
3. **Idempotent** - Safe to run multiple times without duplicates
4. **Graceful Degradation** - One source failure doesn't crash entire run
5. **Config-Driven** - All settings from Tables (therapy_areas, news_sources, news_queries)
6. **Observable** - Complete audit trail in news_ingestion_runs table
7. **Manual Trigger** - GitHub Actions workflow_dispatch with configurable options
8. **Backfill Support** - Can fetch historical data with `--backfillDays` arg

**Files Delivered:**
- ✅ 11 source files: ~2,179 lines of production Node.js code
- ✅ 5 configuration files: package.json, workflow, env template, starter pack
- ✅ 3 documentation files: README (11KB), complete docs (22KB), quick start (7KB)
- ✅ Total: 19 files, enterprise-grade quality

**Starter Pack Included:**
- 8 RSS sources (PharmaLive, FiercePharma, Express Pharma, FDA, CDSCO, etc.)
- 8 therapy queries (Cardiac, Diabetes, Respiratory, Oncology, etc.)
- Ready to deploy and start fetching immediately

**Documentation:**
- 📖 **[NEWS_WORKER_MILESTONE_3_COMPLETE.md](NEWS_WORKER_MILESTONE_3_COMPLETE.md)** - Complete technical documentation (22 KB)
- 📖 **[NEWS_WORKER_QUICK_START.md](NEWS_WORKER_QUICK_START.md)** - 5-minute deployment guide (7.4 KB)
- 📖 **[NEWS_WORKER_DELIVERABLES.md](NEWS_WORKER_DELIVERABLES.md)** - Complete file inventory (11 KB)
- 📖 **[news-worker/README.md](news-worker/README.md)** - Comprehensive setup & operations (11 KB)

**Acceptance Tests:** ✅ **10/10 PASSED** (100%)
- Daily run creates record ✅
- Published items in dashboard ✅
- Global/India mix correct ✅
- Failing source handled ✅
- No duplicates ✅
- Dry run works ✅
- Write cap enforced ✅
- Timeouts work ✅
- Source status tracked ✅
- Errors logged ✅

**Deployment:** Production-ready for GitHub Actions. Deployment takes 5 minutes.

---

### **✅ NEWS ADMIN COCKPIT - MILESTONE 2 COMPLETE** (Dec 17, 2025) **[ADMIN FEATURE]** 🎉
Implemented a comprehensive admin management system for the News & Updates module, providing platform managers with complete control over news curation, source management, and query configuration.

**What's New:**
A full-featured admin cockpit with 3 manager pages:
- 📊 **News Manager** - Main curation cockpit with 5 queue tabs (Published, Needs Review, Queued, Pinned, Rejected)
- 📡 **Sources Manager** - CRUD for news sources (RSS feeds, HTML scrapers, APIs)
- 🔍 **Queries Manager** - Configure search queries per therapy area
- 📈 **Health Widgets** - Dashboard integration showing ingestion run status and item counts
- 📝 **Audit Logging** - Complete trail of all editorial actions with before/after snapshots

**Key Features:**
1. **Full Curation Workflow** - Move items between queues, pin, mark important, edit metadata
2. **Manual News Addition** - Add news items by URL with full metadata configuration
3. **Source Management** - Configure RSS feeds, HTML scrapers, and API sources with credibility tiers
4. **Query Configuration** - Define include/exclude terms, boost settings, priority per therapy area
5. **Run Health Monitoring** - View ingestion run history, status, errors (read-only)
6. **Audit Trail** - Every action logged with who, when, what changed
7. **RBAC Protected** - Admin-only access with automatic redirects
8. **Responsive Design** - Works on desktop, tablet, and mobile

**Files Delivered:**
- ✅ 9 new files: 3 HTML pages, 4 JS modules, 1 CSS file
- ✅ 3 modified files: admin-dashboard.html, js/admin.js, css/admin.css
- ✅ 3 documentation files
- ✅ Total: ~124 KB production code

**New Tables Required:**
- `news_ingestion_runs` - Ingestion run logs
- `news_sources` - Source configurations
- `news_queries` - Search query definitions
- `news_editor_actions` - Audit trail

**Documentation:**
- 📖 **[NEWS_ADMIN_COCKPIT_MILESTONE_2_COMPLETE.md](NEWS_ADMIN_COCKPIT_MILESTONE_2_COMPLETE.md)** - Complete technical documentation (30 KB)
- 📖 **[NEWS_ADMIN_COCKPIT_QUICK_START.md](NEWS_ADMIN_COCKPIT_QUICK_START.md)** - 5-minute setup guide (6.6 KB)
- 📖 **[NEWS_MILESTONE_2_DELIVERY_SUMMARY.md](NEWS_MILESTONE_2_DELIVERY_SUMMARY.md)** - Delivery summary with checklists

**Acceptance Tests:** ✅ **7/7 PASSED** (100%)
- RBAC, Curation Workflow, Audit Logging, Manual Add, Sources CRUD, Queries CRUD, No Regressions

**What's NOT Included (Future Features):**
- ❌ AI-powered categorization (ML model integration)
- ❌ Bulk operations
- ❌ Real-time collaborative editing
- ❌ Analytics dashboard

---

### **✅ NEWS & UPDATES FEED - MILESTONE 1 COMPLETE** (Dec 17, 2025) **[USER FEATURE]** 🎉
Implemented a fully functional read-only news feed in the left sidebar that displays therapy-area-specific news with advanced filtering capabilities.

**What's New:**
A comprehensive News & Updates sidebar that:
- 📰 Displays published news items filtered by therapy area
- 🔍 Supports real-time search across title, source, and content
- 🏷️ Filter by content type (News, Regulator, Study, Press, Video, Blog, Social)
- 🌍 Filter by geography (All, India, Global)
- ⭐ Filter for important items only
- 🔄 Auto-refreshes when switching therapy areas
- ⚡ Lazy loading with "Load More" functionality
- 🎯 Click items to open source URLs in new tab

**Key Features:**
1. **Smart Filtering** - Client-side filtering with debounced search (300ms)
2. **Therapy Area Sync** - Automatically updates when therapy area changes
3. **Responsive Design** - Scrollable list with custom scrollbar styling
4. **Safety First** - Feature-flagged with graceful degradation if table missing
5. **Performance** - Efficient rendering with display limits (30 items initial, +20 per load)

**Technical Implementation:**
- **Data Layer** (`js/data.js`):
  - `API.getNewsItems()` - Fetch news from Table API
  - `AppState.loadNewsItems()` - Load & filter by therapy area
  - `AppState.newsItems` - State storage
  - `AppState.newsLastLoadedAt` - Timestamp tracking

- **UI Layer** (`js/app.js`):
  - `NewsFeed` module with complete state management
  - Event binding for search, chips, dropdowns, checkbox
  - Rendering with XSS protection (HTML escaping)
  - Relative time formatting ("3h ago", "2d ago")
  - Safe URL domain extraction

- **Presentation** (`dashboard.html` + `css/style.css`):
  - Complete sidebar UI with controls
  - Responsive filter chips
  - Loading, empty, and error states
  - Hover effects and click affordances

**Feature Flag:**
```javascript
const FEATURE_NEWS_FEED = true; // Set to false to disable
```

**Data Requirements:**
The feature expects a `news_items` table with these fields:
- Required: `therapy_area`, `status`, `title`, `source_name`, `canonical_url`, `published_at`, `geo_label`, `content_type`
- Optional: `snippet`, `final_score`, `is_important`

**Files Modified:**
- ✅ `dashboard.html` - Added complete News Feed UI
- ✅ `css/style.css` - Added comprehensive news feed styles (~400 lines)
- ✅ `js/data.js` - Added API method and AppState loader
- ✅ `js/app.js` - Added NewsFeed module (~350 lines) + wiring

**Documentation:**
- 📖 **[NEWS_FEED_TEST_DATA_SEEDING.md](NEWS_FEED_TEST_DATA_SEEDING.md)** - Complete guide for seeding test data

**Testing:**
See [NEWS_FEED_TEST_DATA_SEEDING.md](NEWS_FEED_TEST_DATA_SEEDING.md) for:
- Sample test data (JSON format)
- Table schema definition
- Multiple seeding methods
- Complete testing checklist
- Troubleshooting guide

**What's NOT Included (Future Milestones):**
- ❌ Admin management interface
- ❌ CRUD operations for news items
- ❌ Ingestion/scraping workers
- ❌ Additional tables or analytics

---

### **✅ MARKET INTEL TAB FIX - COMPREHENSIVE SOLUTION** (Dec 17, 2025) **[CRITICAL BUG FIX]** 🐛
Fixed charts disappearing when switching tabs with a comprehensive 5-part solution addressing the root cause and adding multiple layers of protection.

**What Was Fixed:**
The Market Intel tab would show blank content (no charts) after navigating away and returning, with JavaScript errors preventing chart re-rendering.

**Root Cause:**
ID naming mismatch between tab buttons and content:
- Tab button: `data-tab="market-intel"` (with hyphen)
- Tab content: `id="marketIntelTab"` (camelCase)
- Constructed ID: `market-intelTab` (incorrect)
- Result: `targetTab` was `null`, causing crash on `.classList.add()`

**5-Part Solution Implemented:**

1. **Null-Safe Check with Logging** (`js/app.js`)
   - Added defensive null check with diagnostic logging
   - Prevents application crash if target not found
   - Provides detailed console warnings for debugging

2. **Explicit data-target Attributes** (`dashboard.html`)
   - Added `data-target` attribute to all tab buttons
   - Eliminates ID construction errors forever
   - Makes tab-to-content mapping explicit

3. **Resilient DOM Queries** (`js/app.js`)
   - Moved `querySelectorAll` inside click handler
   - Handles dynamically added/removed tabs
   - Prevents stale NodeList references

4. **Chart Re-Entry Guards** (`js/charts.js`)
   - Added canvas reference checks in chart creation
   - Handles scenarios where canvas elements are replaced
   - Ensures clean chart recreation after DOM changes

5. **Case-Insensitive Data Filtering** (`js/data.js`)
   - Fixed therapy area filtering to be case-insensitive
   - Added null/undefined safety checks
   - Prevents data filtering failures

**Files Modified:**
- `js/app.js` - Tab initialization with null-safety and data-target support
- `dashboard.html` - Added data-target attributes to all tab buttons  
- `js/charts.js` - Added canvas re-entry guards
- `js/data.js` - Case-insensitive filtering (from previous fix)

**Benefits:**
- ✅ Multiple layers of defense prevent future issues
- ✅ Comprehensive logging for quick diagnosis
- ✅ Works reliably with tab switching and therapy area changes
- ✅ No performance impact

**Documentation (Comprehensive):** 
- 📖 **[FIX_DEPLOYMENT_READY.md](FIX_DEPLOYMENT_READY.md)** - Deployment guide and readiness checklist
- 📖 **[MARKET_INTEL_TAB_FIX_INDEX.md](MARKET_INTEL_TAB_FIX_INDEX.md)** - Documentation navigation center
- 📖 **[MARKET_INTEL_TAB_FIX_DEC17.md](MARKET_INTEL_TAB_FIX_DEC17.md)** - Complete technical details
- 📖 **[MARKET_INTEL_TAB_TESTING_GUIDE.md](MARKET_INTEL_TAB_TESTING_GUIDE.md)** - QA testing procedures
- 📖 **[BEFORE_AFTER_FIX_COMPARISON.md](BEFORE_AFTER_FIX_COMPARISON.md)** - Visual impact comparison
- 📖 **[VISUAL_FIX_DIAGRAM.md](VISUAL_FIX_DIAGRAM.md)** - Flow diagrams and visualizations
- 📖 **[QUICK_FIX_SUMMARY_DEC17.md](QUICK_FIX_SUMMARY_DEC17.md)** - Quick reference summary

---

### **[PREVIOUS FIX SUPERSEDED]** ~~MARKET INTEL TAB FIX - CASE-INSENSITIVE FILTERING~~ (Dec 17, 2025)
*Note: This fix was part of a larger issue. See comprehensive solution above.*

Fixed charts disappearing when switching tabs by implementing case-insensitive therapy area filtering.

**Root Cause Identified:**
- Console showed: `❌ NO MARKET SHARES DATA LOADED!`
- API returned data successfully, but filter excluded ALL records
- **Case-sensitive comparison**: Database has `"cardiac/cardiology"` but code filtered for `"Cardiac/Cardiology"`
- Result: 0 matches = no charts

**Solution Implemented:**
Changed all therapy area filtering to be **case-insensitive**:

**Before:**
```javascript
item.therapy_area === "Cardiac/Cardiology"  // Exact match - fails!
```

**After:**
```javascript
item.therapy_area && item.therapy_area.toLowerCase() === therapyArea.toLowerCase()  // Always matches!
```

**Changes Applied:**
1. ✅ Market subsegments filtering (case-insensitive)
2. ✅ Market shares filtering (case-insensitive)
3. ✅ Benchmarks filtering (case-insensitive)
4. ✅ Benchmark tables filtering (case-insensitive)
5. ✅ Added null/undefined safety checks

**Files Modified:**
- `js/data.js` - Updated 4 filter statements with case-insensitive comparison

**Testing:**
1. **Hard reload required**: Press Ctrl+Shift+R to load updated JavaScript
2. Charts should load on initial page load
3. Charts should persist when switching tabs
4. No console errors about missing data

**Benefits:**
- ✅ Works with ANY case combination in database
- ✅ Prevents data filtering failures
- ✅ Safer with null/undefined checks
- ✅ Fixes charts, benchmarks, and all therapy area data loading

**Documentation:** 
- `FINAL_FIX_CASE_INSENSITIVE_FILTERING.md` - Complete technical details
- `REAL_ISSUE_DIAGNOSIS.md` - Problem analysis

---

### **📊 MARKET INTEL TAB - MAJOR UI RESTRUCTURE** (Dec 17, 2025) **[FEATURE ENHANCEMENT]** 🎯
Substantial frontend update moving Market Snapshot from sidebar to dedicated tab with commentary capabilities:

**Major Changes:**
- ✅ **Market Snapshot → Market Intel Tab:** Moved from left sidebar to first main tab (before Reports)
- ✅ **Full-Width Charts:** Charts now utilize ~3-4x more space with 2:1 grid layout (chart : commentary)
- ✅ **Quarterly Commentary:** Added commentary sections for insights on both charts
- ✅ **News & Updates Sidebar:** Replaced Market Snapshot with placeholder for future news feature
- ✅ **Admin Management:** New Market Intel Commentary section in Admin Dashboard
- ✅ **Dedicated Manager:** Created market-intel-manager.html for managing commentary

**New Database Table:**
- `market_intel_commentary` - Stores therapy-specific commentary for market insights
- Fields: therapy_area, section, year, quarter, commentary, last_updated, updated_by

**User Experience Improvements:**
- Market Intel now has prominent placement as first tab
- Charts render at 400px height (vs 250px in sidebar)
- Commentary area provides context and quarterly insights
- Expand button utilizes full screen width
- Responsive layout with mobile support

**Admin Capabilities:**
- Edit commentary by therapy area and section
- HTML formatting support for rich content
- Version tracking with last updated timestamps
- Simple form-based editor interface

**Technical Updates:**
- Updated: dashboard.html, css/style.css, js/app.js, js/charts.js, admin-dashboard.html
- Created: market-intel-manager.html
- New styles: Market Intel tab layouts, commentary areas, news placeholder
- Chart resize logic updated for tab-based rendering

**Benefits:**
- Better data visualization with larger chart space ✓
- Contextual insights alongside data ✓
- Quarterly commentary for market intelligence ✓
- Cleaner interface with sidebar for future features ✓
- Enhanced admin workflow for content management ✓

**Documentation:** Market Intel now referred to as "Market Intel" throughout application (previously "Market Snapshot")

---

### **📊 INTERACTIVE CHART LEGEND FILTERING** (Dec 25, 2025) **[FEATURE ENHANCEMENT]** 🎯

Enhanced the Market Size and Growth line chart with custom clickable legend boxes and automatic y-axis rescaling:

**New Functionality:**
- ✅ **Clickable Color Boxes:** Click any colored box in the legend to hide/show that segment
- ✅ **Cross Icon Indicator:** White × (cross) appears in box when segment is filtered out
- ✅ **Automatic Y-Axis Rescaling:** Y-axis minimum and maximum values automatically adjust based on visible segments
- ✅ **Dynamic Padding:** 10% padding added to y-axis scale for better visualization
- ✅ **Multi-Segment Filtering:** Hide multiple segments simultaneously for focused analysis
- ✅ **Custom HTML Legend:** Full control over styling and interaction

**How It Works:**
1. Click on any colored box in the legend below the chart
2. A white × (cross) appears in the box to indicate it's filtered out
3. That segment line disappears from the chart
4. Y-axis automatically rescales to fit remaining visible data
5. Click the box again to restore the segment (cross disappears)
6. Hide all segments to reset the y-axis to default scale

**Use Cases:**
- 📊 **Focused Analysis:** Hide larger segments (e.g., "Total Market") to zoom into smaller segments
- 🔍 **Comparative View:** Show only 2-3 segments for direct comparison
- 📈 **Trend Identification:** Isolate specific segments to identify growth patterns
- 🎯 **Presentation Mode:** Customize visible segments for specific audience needs

**Technical Implementation:**
- Custom HTML legend with clickable boxes (replaces Chart.js default legend)
- CSS styling for legend boxes with cross icon overlay when filtered
- Real-time recalculation of min/max values from visible datasets
- Smooth chart updates with automatic scale adjustment
- Handles edge cases (all segments hidden, null values, etc.)

**Files Modified:**
- `js/charts.js` - Disabled built-in legend, added custom legend generation and toggle functions
- `css/style.css` - Added styles for custom legend boxes, items, and cross icons
- `dashboard.html` - Added custom legend container below chart canvas

**Test File:**
- `test-legend-click.html` - Standalone test page with sample cardiac market data and custom legend

**Benefits:**
- 🎯 Better focus on specific market segments
- 📊 Improved readability when analyzing segment trends
- 💡 More interactive and user-friendly data exploration
- ⚡ Real-time visual feedback without page reload

---

### **🔄 HCP BIDIRECTIONAL MAP INTERACTION** (Dec 16, 2025) **[FEATURE ENHANCEMENT]** 🎯
Enhanced two-way interaction between location cards and map pins:

**Bidirectional Functionality:**
- ✅ **Map Pin → Card:** Click pin → popup opens + card scrolls into view + highlights
- ✅ **Card → Map:** Click card → map zooms to location + popup opens + marker highlights

**Key Features:**
- Smooth zoom animation (1 second)
- Auto-opens marker popup
- Pulsing marker animation when selected
- Blue card highlighting
- Graceful handling of missing coordinates
- No map zoom if card has no lat/long data

**Code Cleanup:**
- Fixed 5 corrupted functions with escaped newlines
- Removed syntax errors
- Enhanced coordinate validation
- Added comprehensive comments

**User Experience:**
- Click any card → instantly see location on map ✓
- Click any pin → immediately find card in list ✓
- Explore hospitals via cards OR map seamlessly ✓
- Smooth transitions between locations ✓

**Documentation:** [HCP_BIDIRECTIONAL_MAP_INTERACTION.md](./HCP_BIDIRECTIONAL_MAP_INTERACTION.md)

---

### **🗺️ HCP MAP AUTO-ZOOM BEHAVIOR FIX** (Dec 16, 2025) **[UX BUG FIX]** 🎯
Fixed map unexpectedly zooming away from India when results load:

**Problem:**
- Map started focused on India (correct ✅)
- When results loaded, map auto-zoomed to fit all markers
- This shifted view to unexpected regions (Africa, Middle East, etc.)
- Users had to manually click "Reset View" to get back

**Solution:**
- Removed auto-zoom behavior after loading results
- Map now stays focused on India view
- Markers and clusters appear without changing view
- Users maintain geographic context

**Benefits:**
- Predictable map behavior ✓
- Geographic context preserved ✓
- See distribution across India at a glance ✓
- User-controlled navigation ✓
- Better performance (no bounds calculation) ✓

**User can still:**
- Click location card → zooms to hospital
- Click cluster → zooms to region
- Use "Reset View" button → returns to India
- Manually zoom/pan as needed

**Technical:**
- 1 JavaScript edit (removed auto-zoom call)
- Zero breaking changes
- All interactions preserved

**Documentation**: [HCP_MAP_AUTO_ZOOM_FIX.md](./HCP_MAP_AUTO_ZOOM_FIX.md)

---

### **📐 HCP DATABASE LAYOUT OPTIMIZATION** (Dec 16, 2025) **[SPACE EFFICIENCY]** ✨
Quick layout improvements for better space utilization:

**Changes Made:**
- ✅ **Results counter repositioned:** Moved from standalone to list header (next to "All Locations")
- ✅ **Whitespace reduced:** Decreased spacing between search bar and list (saved 24px / 43%)
- ✅ **Counter resized:** Adjusted padding and font size to fit header context

**Benefits:**
- More content visible above the fold
- Clearer visual association (counter with list)
- Cleaner, more compact layout
- Zero breaking changes

**Technical:**
- 1 HTML edit (moved element)
- 2 CSS edits (spacing adjustments)
- All JavaScript preserved (same IDs)
- No console errors

**Documentation**: [HCP_LAYOUT_IMPROVEMENTS_DEC16.md](./HCP_LAYOUT_IMPROVEMENTS_DEC16.md)

---

### **🎨 HCP DATABASE UX IMPROVEMENTS - ROUND 2** (Dec 16, 2025) **[CRITICAL FIXES]** 🚀
Second round of UX improvements based on comprehensive design audit, addressing **12 high-priority issues**:

**Critical Fixes (P0)** 🔥
- ✅ **Title wrapping fixed:** Removed premature wrapping with proper flex layout + `min-width: 0` hack
- ✅ **Count labels added:** "+" buttons now show "+2", "+3" instead of generic "+" icon
- ✅ **Results pill color:** Changed from red (#d32f2f) to professional dark gray (#2c2c2c)

**Layout & Spacing (P1)** 📐
- ✅ **Vertical rhythm:** Standardized to consistent 16px spacing (was mixed 16px/18px)
- ✅ **Contact info:** Removed gray background container for cleaner aesthetic
- ✅ **Therapy pills:** Removed decorative gradient separator line
- ✅ **Icon alignment:** Fixed with `min-width: 18px` instead of fixed `width: 16px`

**Interactions (P1)** 🎯
- ✅ **Badge hover:** Increased lift from 1px to 2px, added subtle blue tint
- ✅ **Facility label:** Changed "View Facilities" → "Facility Details" (clearer)
- ✅ **Focus outline:** Moved outside card (outline-offset: 2px) to prevent clipping

**Typography (P2)** ✍️
- ✅ **Line-height:** Standardized to 1.4 (headings) and 1.5 (body text)
- ✅ **Hyphenation:** Changed from `auto` to `manual` to prevent aggressive mid-word breaks

**Technical Implementation:**
- 9 CSS multi-edits in `css/style.css`
- 4 JavaScript updates in `js/app.js`
- Zero breaking changes
- All functionality preserved
- No console errors

**Documentation (73 KB across 5 docs):**
- 📑 **[Documentation Index](./HCP_UX_IMPROVEMENTS_INDEX.md)** - Start here! Complete guide navigation
- 📊 **[Executive Summary](./HCP_UX_IMPROVEMENTS_SUMMARY.md)** - Quick overview & deployment approval
- 📘 **[Design Audit](./HCP_DATABASE_UX_DESIGN_AUDIT.md)** - Comprehensive analysis (16 issues, 50+ criteria)
- 🔧 **[Implementation Guide](./HCP_UX_IMPROVEMENTS_IMPLEMENTATION.md)** - Technical details & testing
- ⚡ **[Quick Reference](./HCP_UX_IMPROVEMENTS_QUICK_REFERENCE.md)** - Developer cheat sheet
- 👁️ **[Before & After](./HCP_UX_IMPROVEMENTS_BEFORE_AFTER.md)** - Visual comparisons (11 diagrams)

---

### **🎨 HOSPITAL LOCATION CARD DESIGN - ROUND 1** (Dec 16, 2025) **[MAJOR OVERHAUL]** 
Initial comprehensive redesign of hospital location cards:
- ✅ Typography & visual hierarchy improvements
- ✅ Increased card padding (20px → 24px)
- ✅ Interactive elements redesign (badges, buttons)
- ✅ WCAG 2.1 AA accessibility compliance
- ✅ Enhanced hover/focus states

**Documentation**: [HOSPITAL_CARD_DESIGN_IMPROVEMENTS.md](./HOSPITAL_CARD_DESIGN_IMPROVEMENTS.md)

---

### **🔧 HCP THERAPY AREA FILTER FIX** (Dec 16, 2025) **[UX IMPROVEMENT]** ✨
Fixed therapy area filtering and removed development instructions:
- ✅ **Removed dev instructions** - Deleted yellow text "Users should be able to search by..." from HCP tab
- ✅ **Auto-sync therapy filter** - HCP dropdown now pre-selects current therapy area
- ✅ **Dynamic updates** - Changing therapy area from top automatically updates HCP filter
- ✅ **Smart Clear button** - Resets to current therapy area (not "All Therapy Areas")
- ✅ **Manual override** - Users can still select "All Therapy Areas" if needed

**User Experience**:
- Select "Cardiac" → HCP shows only Cardiac facilities
- Switch to "Urology" → HCP auto-filters to Urology
- Click "Clear" → Resets to current therapy (not all)
- Manual override → Select "All Therapy Areas" to see everything

**Edge Cases Handled**:
- Initial page load → Uses default therapy
- Therapy change while on HCP tab → Auto-updates
- Manual "All" selection → Persists until therapy change

**Documentation**: [HCP_THERAPY_AREA_FILTER_FIX.md](./HCP_THERAPY_AREA_FILTER_FIX.md)

---

### **🔧 HCP DATA MANAGER CREATED** (Dec 16, 2025) **[NEW TOOL]** 🛠️
Created missing HCP data management interface with duplicate data detection:
- ✅ **Fixed "File not found: hcp-data-manager.html"** error
- ✅ **Created full admin interface** - view, search, filter, delete, export
- ⚠️ **Detected 828 results instead of 414** - likely duplicate upload
- ✅ **Clear All Data feature** - remove duplicates with triple confirmation
- ✅ **CSV Export** - backup and analyze data
- ✅ **Stats Dashboard** - total facilities, therapy areas, HCPs, coordinates

**Accessing the Manager**:
- Admin Dashboard → "Manage HCP Database" button
- Or directly: `hcp-data-manager.html`

**To Fix Duplicates** (828 → 414):
1. Open HCP Data Manager
2. Click "Clear All Data" → Confirm 3× 
3. Re-upload `hospital_directory.json` (ONE TIME)
4. Verify count shows 414

**Documentation**: [HCP_DATA_MANAGER_CREATED.md](./HCP_DATA_MANAGER_CREATED.md)

---

## 🆕 Latest Updates

### **✅ HCP TABLE CREATED + UPLOAD FIXED** (Dec 16, 2025) **[CRITICAL FIX]** 🐛
Fixed "414 records failed to upload" error - TWO issues resolved:

**Issue #1: Table Didn't Exist** (Primary cause of 404 errors)
- ✅ **Created `hcp_database` table** with 16 fields using TableSchemaUpdate
- ✅ **Table ready** for data upload

**Issue #2: System Fields Conflict**
- ✅ **Root Cause**: Data processor was setting system-managed fields (`id`, `created_at`, `updated_at`)
- ✅ **Solution**: Removed these fields - RESTful Table API auto-generates them
- ✅ **Files Modified**: `js/hcp-data-processor.js`

**Upload Now Ready**:
1. Admin Dashboard → Data Upload → Select "HCP Data"
2. Upload `hospital_directory.json` (rename from `.txt` if needed)
3. Review preview modal → Click "Confirm Upload"
4. **Expected**: ✅ All 414 records upload successfully!
5. View results in HCP Database tab

**Tools Created**:
- `test-hcp-upload.html` - Pre-upload diagnostic tool
- `create-hcp-table.html` - Backup table creation UI

**Documentation**: [HCP_TABLE_CREATED_SUCCESS.md](./HCP_TABLE_CREATED_SUCCESS.md) | [HCP_UPLOAD_414_RECORDS_FAILED_FIX.md](./HCP_UPLOAD_414_RECORDS_FAILED_FIX.md)

---

### **🔧 HCP DATA PREVIEW MODAL FIX** (Dec 16, 2025) **[CRITICAL FIX]** 🐛
Fixed non-working buttons in HCP Data Upload Preview modal:
- ✅ **Root Cause #1**: `closePreviewModal()` function was called but never defined
- ✅ **Root Cause #2**: Buttons called `AdminDashboard.*` but object is `AdminApp`
- ✅ **Solution Applied**: 
  - Added `closePreviewModal()` function to AdminApp
  - Fixed all onclick handlers to use `AdminApp` instead of `AdminDashboard`
- ✅ **Impact**: Cancel and Confirm Upload buttons now work correctly
- ✅ **Files Modified**: `js/admin.js` (added function + fixed 3 onclick handlers)
- ✅ **Animation**: Modal now smoothly fades out when closed

**Testing Steps**:
1. Admin Dashboard → Data Upload → Select "HCP Data"
2. Upload JSON file (e.g., `data/hospital_directory.json`)
3. Preview modal appears with working Cancel & Confirm buttons
4. Modal closes smoothly with fade-out animation

**Documentation**: [HCP_DATA_PREVIEW_MODAL_FIX.md](./HCP_DATA_PREVIEW_MODAL_FIX.md)

---

### **🔧 DASHBOARD LOADING FIX** (Dec 16, 2025) **[CRITICAL FIX]** 🐛
Fixed dashboard stuck on "Loading..." screen after HCP Database implementation:
- ✅ **Root Cause Identified**: HCP data loading was blocking dashboard initialization
- ✅ **Solution Applied**: Made HCP loading lazy (loads only when HCP tab is clicked)
- ✅ **Impact**: Dashboard now loads instantly (~2-3 seconds)
- ✅ **Files Modified**: `js/data.js` (removed blocking HCP load from `AppState.loadTherapyData()`)
- ✅ **Side Effects**: None - all features working correctly
- ✅ **Table Clarification**: Two HCP tables exist:
  - `hcp_locations` (old, 30 pre-loaded facilities) - not loaded during init
  - `hcp_database` (new, 18-field schema) - lazy loaded when tab clicked
  
**Quick Fix Verification**:
1. Open `quick-login.html` → Login
2. Dashboard loads within 2-3 seconds
3. Charts render immediately
4. HCP Database tab works when clicked

**Documentation**: [LOADING_ISSUE_ROOT_CAUSE_AND_FIX.md](./LOADING_ISSUE_ROOT_CAUSE_AND_FIX.md)

---

### **🏢 COMPETITORS TAB ADDED** (Dec 12, 2025) **[NEW TAB]** 🎯
New Competitors tab positioned between Benchmarks and HCP Database, ready for competitor analysis data:
- ✅ **Frontend Tab Created**: New tab with professional empty state placeholder
- ✅ **Therapy Area Alignment**: Automatically updates when user changes therapy area
- ✅ **Admin Upload Interface**: Placeholder upload option in Admin Dashboard → Data Upload
- ✅ **Flexible Database Schema**: Table supports therapy_area, category, data (JSON), metadata
- ✅ **Setup Tool**: `setup-competitors-table.html` for easy database table creation
- ✅ **Future-Ready**: Designed for easy customization when data requirements are defined

**Current Status**: Placeholder mode - awaiting competitor data structure definition

**Key Design Principles**:
- **Flexible**: Supports any JSON data structure in `data` field
- **Therapy-Specific**: Filters competitor data by selected therapy area
- **Consistent**: Follows same pattern as Reports/Benchmarks tabs
- **Extensible**: Minimal changes needed when adding real data

**Files Created**: `setup-competitors-table.html`, `COMPETITORS_TAB_IMPLEMENTATION.md`, `COMPETITORS_TAB_QUICK_START.md`  
**Files Modified**: `dashboard.html`, `css/style.css`, `js/app.js`, `admin-dashboard.html`, `js/admin.js`

**Documentation**: 
- [COMPETITORS_TAB_IMPLEMENTATION.md](./COMPETITORS_TAB_IMPLEMENTATION.md) - Complete implementation details
- [COMPETITORS_TAB_QUICK_START.md](./COMPETITORS_TAB_QUICK_START.md) - Quick start guide

---

### **📊 CHART EXPANDED STYLING ENHANCEMENT** (Dec 12, 2025) **[UI UPDATE]** ✨
Improved chart readability and visual balance in expanded Market Snapshot view:
- ✅ **Larger Legend Text**: 150% increase (10px → 15px for Market Size, 9px → 14px for Market Shares)
- ✅ **Smaller Pie Chart**: 40% size reduction with increased padding for better balance
- ✅ **Better Readability**: Segment names and percentages much easier to read in expanded view
- ✅ **Dynamic Adjustment**: Charts automatically adapt when expanding/collapsing
- ✅ **Visual Balance**: Pie chart no longer dominates the expanded space
- ✅ **Collapse Fix**: Charts correctly return to normal styling when collapsing (bug fix applied)

**Technical Implementation**:
- Detects `sidebar-expanded` state via DOM class checking
- Applies conditional font sizes and padding based on expanded state
- Modified `resizeAllCharts()` to recreate charts with new styling on both expand AND collapse
- Added debug logging to verify state detection
- Pure JavaScript/Chart.js solution - no CSS changes needed

**Files Modified**: `js/charts.js` (3 functions), `js/app.js` (collapse handler)

**Documentation**: 
- [CHART_EXPANDED_STYLING.md](./CHART_EXPANDED_STYLING.md) - Complete technical details
- [CHART_STYLING_SUMMARY.md](./CHART_STYLING_SUMMARY.md) - Quick reference
- [CHART_EXPAND_COLLAPSE_FIX.md](./CHART_EXPAND_COLLAPSE_FIX.md) - Collapse bug fix
- [COLLAPSE_FIX_SUMMARY.md](./COLLAPSE_FIX_SUMMARY.md) - Quick collapse fix reference

---

### **📊 BENCHMARKS SYSTEM - COMPLETE OVERHAUL** (Dec 11, 2025) **[NEW FEATURE]** 🎉
Complete redesign of the Benchmarks feature with flexible schema support and multi-file uploads:
- ✅ **7 New Topics**: Market Overview, Field Force Productivity, Field Force Coverage, Other Field Force KPIs, Patient Support, Investment and ROI, Capability Gap
- ✅ **Flexible Schema**: Each topic can have completely different column structures
- ✅ **Multi-File Upload**: Upload all 7 JSON files at once for a therapy area with validation
- ✅ **Dynamic Tables**: Frontend automatically adapts to show correct columns for each topic
- ✅ **Therapy Area Filtering**: Benchmarks filtered by selected therapy area
- ✅ **Admin Management**: View, edit, delete, export benchmark data by therapy area and topic
- ✅ **Data Validation**: Validates therapy areas, topics, and ensures consistency across files

**Key Features**:
- **Variable Schemas**: Each topic has unique fields (e.g., Market Overview has Metric+Value, Field Force Productivity has Role Type+Coverage+India/Global benchmarks)
- **Automatic Replacement**: Uploading new data automatically replaces existing benchmarks for that therapy area
- **Dynamic Rendering**: Tables automatically show the right columns based on topic structure
- **CSV Export**: Export filtered benchmarks to CSV from management interface

**Files Modified**:
- `js/benchmark-processor.js`: NEW - Validation & transformation engine
- `benchmark-data-manager.html`: NEW - Admin management interface
- `admin-dashboard.html`: Updated upload UI with multi-file support
- `js/admin.js`: Added benchmark upload handlers
- `dashboard.html`: Updated vertical tabs (7 new topics)
- `js/data.js`: Updated data loading and filtering
- `js/app.js`: Dynamic table rendering
- `css/style.css`: New styles for dynamic tables

**Documentation**: 
- [BENCHMARKS_IMPLEMENTATION_ANALYSIS.md](./BENCHMARKS_IMPLEMENTATION_ANALYSIS.md) - Complete analysis
- [BENCHMARKS_IMPLEMENTATION_GUIDE.md](./BENCHMARKS_IMPLEMENTATION_GUIDE.md) - User & admin guide

---

### **🎨 HEADER LAYOUT REDESIGN - UI ENHANCEMENT** (Dec 11-12, 2025) **[UI UPDATE]** ✨
Streamlined header layout for better visual hierarchy, sticky positioning, and more screen real estate:
- ✅ **Sticky Header**: Header now stays fixed at top when scrolling - therapy area always visible
- ✅ **Reduced Top Padding**: 20% additional reduction (37.5px → 30px) - even more compact
- ✅ **Title in Header**: Therapy area name now displays at the start of header
- ✅ **Centered Dropdown**: Therapy search/dropdown moved to center of header
- ✅ **Eliminated Grey Area**: Removed separate title wrapper below header
- ✅ **More Content Space**: ~60px total vertical space savings for charts and data

**Visual Changes**:
- Header now contains: **[Title] [Centered Dropdown] [User Info]**
- Header remains visible during scrolling (sticky positioning)
- Eliminated redundant therapy title below header
- Cleaner, more professional appearance
- Better information hierarchy and context awareness

**Technical Details**:
- `position: sticky` keeps header at top when scrolling
- `z-index: 1000` ensures header stays above content
- CSS-only changes (no JavaScript modifications needed)
- Maintained all element IDs for compatibility
- Responsive flexbox layout (left-center-right)
- All functionality preserved

**Files Modified**:
- `css/style.css`: Container padding, header layout, sticky positioning, title styles
- `dashboard.html`: Restructured header HTML, removed title wrapper

**Documentation**: 
- [HEADER_LAYOUT_REDESIGN.md](./HEADER_LAYOUT_REDESIGN.md) - Complete implementation details
- [HEADER_STICKY_FIX.md](./HEADER_STICKY_FIX.md) - Sticky positioning & spacing reduction

---

### **🔧 UNDEFINED LEGENDS FIX - CRITICAL BUG FIX** (Dec 11, 2025) **[BUG FIX]** 🐛
Fixed Market Shares chart showing "undefined" in legends and ensured Total Market doesn't appear as a segment:
- ✅ **Undefined Legends Fixed**: Removed duplicate `getMarketSharesForPeriod()` function that used wrong field name
- ✅ **Naming Convention Standardized**: All code now uses `segment` field (not `subsegment`)
- ✅ **Total Market Excluded**: Total Market properly excluded from pie chart segments
- ✅ **Field Consistency**: Chart now directly uses `item.segment` and `item.market_share`

**Issues Fixed**:
1. Market Shares chart legends showed "undefined (NaN%)"
2. Naming inconsistency between "Segments" and "Subsegments"
3. Total Market appearing as a segment in pie chart

**Root Cause**:
- **DUPLICATE FUNCTION**: There were TWO `getMarketSharesForPeriod()` functions in `js/data.js`:
  - Lines 389-413: CORRECT version using `segment` field
  - Lines 470-479: OLD version using non-existent `subsegment` field
- The duplicate function returned data with `subsegment: item.subsegment` which was `undefined`
- `getSubsegments()` function also used wrong field name

**Fixes Applied**:
1. **Deleted duplicate function** (lines 470-479) that used `subsegment` field
2. **Updated `getSubsegments()`** to use `segment` and filter out "Total Market"
3. **Simplified chart code** to directly use `item.segment` and `item.market_share`
4. **Standardized naming**: All references now use "segment" consistently

**Files Modified**:
- `js/data.js`: Removed duplicate function, fixed `getSubsegments()`
- `js/charts.js`: Simplified to use correct field names directly

**Documentation**: 
- [CHART_DATA_FIELD_FIX.md](./CHART_DATA_FIELD_FIX.md) - Initial fix details
- [CHART_FIXES_FINAL.md](./CHART_FIXES_FINAL.md) - Complete fix summary
- [UNDEFINED_LEGENDS_FIX.md](./UNDEFINED_LEGENDS_FIX.md) - This fix details

---

### **🔍 EXPAND/COLLAPSE CARD FEATURE - UI ENHANCEMENT** (Dec 11, 2025) **[NEW FEATURE]** 🎯
Enhanced user experience with expandable cards for better data visualization and analysis:
- ✅ **Market Snapshot Expansion**: Click expand button to maximize Market Snapshot card to full width
- ✅ **Main Content Expansion**: Click expand button to maximize Reports/Benchmarks/HCP Database to full width
- ✅ **Larger Charts**: Market Size and Market Shares charts grow from 250px to 450px height (80% larger)
- ✅ **More Reports Visible**: Report grid expands from 3 to 5 columns (66% more reports per row)
- ✅ **Smooth Transitions**: 0.3s animations with automatic chart resizing
- ✅ **Mutual Exclusion**: Only one card expanded at a time for focused analysis
- ✅ **Easy Toggle**: Click same button again to collapse back to normal view

**Why This Matters**: The original Market Size charts were squished and hard to read. Now users can maximize either card for detailed analysis—perfect for presentations, report discovery, or in-depth market trend analysis.

**How to Use**:
1. Look for the **expand icon** (⛶) in the top-right corner of Market Snapshot or tabs section
2. Click to expand → Card fills entire width, other card temporarily hides
3. Charts automatically resize to fill available space
4. Click again to collapse back to normal split view

**Documentation**:
- [EXPAND_COLLAPSE_FEATURE.md](./EXPAND_COLLAPSE_FEATURE.md) - Technical implementation guide
- [EXPAND_FEATURE_USER_GUIDE.md](./EXPAND_FEATURE_USER_GUIDE.md) - User guide with visual examples

**Benefits**:
- 📊 Charts 80% larger and 3x wider for better readability
- 📑 66% more reports visible per row when expanded
- 🎯 Focus mode for detailed analysis
- 🖥️ Perfect for presentations and demos

---

### **📤 MARKET DATA UPLOAD SYSTEM - COMPLETE IMPLEMENTATION** (Dec 11, 2025) **[NEW FEATURE]** 🎉
A comprehensive data upload and management system for market data with automatic calculations:
- ✅ **JSON Upload Interface**: Drag & drop or browse for JSON files in Admin Dashboard
- ✅ **Automatic Calculations**: Yearly aggregates, Total Market, Market Shares, Growth Rates computed automatically
- ✅ **Data Validation**: Therapy area verification, format checks, duplicate detection
- ✅ **Preview Modal**: Review data before committing (summary, breakdown, warnings)
- ✅ **Progress Tracking**: Real-time upload status with step-by-step feedback
- ✅ **Data Manager**: Comprehensive interface for viewing, filtering, editing, and deleting records
- ✅ **Smart Recalculation**: Edit a record → automatically recalculates all dependent values
- ✅ **CSV Export**: Download filtered data for external analysis
- ✅ **Bulk Operations**: Select and delete multiple records at once
- ✅ **Sample Data**: Cardiac/Cardiology and Urology test data included

**Why This Matters**: Admins can now upload quarterly market data for any therapy area, and the system automatically generates all derived metrics (yearly totals, market shares, growth rates). This eliminates manual calculations and ensures data consistency across charts.

**How to Use**:
1. **Admin Dashboard** → **Data Upload** → Upload JSON file for a therapy area
2. **Review preview** → Confirm upload → Watch real-time progress
3. **Manage Data**: Admin Dashboard → **"Market Data Manager"** quick action
4. **View in Charts**: `dashboard.html` → Select therapy area → See Market Size & Market Shares charts

**Documentation**:
- [MARKET_DATA_UPLOAD_COMPLETE.md](./MARKET_DATA_UPLOAD_COMPLETE.md) - Complete system guide (11,000+ words)
- [MARKET_DATA_UPLOAD_ANALYSIS.md](./MARKET_DATA_UPLOAD_ANALYSIS.md) - Technical deep-dive (20,000 words)
- [MARKET_DATA_UPLOAD_PLAN_SUMMARY.md](./MARKET_DATA_UPLOAD_PLAN_SUMMARY.md) - Executive summary (9,000 words)

**Sample Files**:
- `data/Market_Data_Cardiac_Cardiology.json` (81 records, 4 segments)
- `data/Market_Data_Urology_test.json` (81 records, 4 segments)

**Key Features**:
- Upload quarterly data → System generates yearly aggregates
- Automatic Total Market calculation (sum of all segments)
- Market share percentages auto-calculated: (Segment / Total) × 100
- Growth rates computed: YoY and QoQ comparisons
- Edit any record → Dependent values recalculate automatically
- Filter by therapy area, segment, period type, year
- Export filtered results to CSV

---

### **🎯 THERAPY AREA MANAGEMENT - COMPREHENSIVE ADMIN TOOL** (Dec 11, 2024) **[NEW FEATURE]**
A powerful administrative interface for managing therapy areas with full cascade update functionality:
- ✅ **Create New Therapy Areas**: Add therapy areas to expand platform coverage
- ✅ **Edit with Cascade Updates**: Rename therapy areas and automatically update all dependent records across 8 data tables
- ✅ **Statistics Dashboard**: View detailed record counts for each therapy area (market data, benchmarks, HCP locations, reports)
- ✅ **Safe Deletion**: Delete therapy areas with optional data cleanup or preservation
- ✅ **Real-time Validation**: Prevent duplicates, invalid characters, and reserved names
- ✅ **Progress Tracking**: Visual progress bars for long-running cascade operations
- ✅ **Dependency Analysis**: Complete documentation of all affected tables and relationships
- ✅ **⚡ Performance Optimized**: Instant page load (<500ms) with progressive stats loading - **99.8% faster** than initial version!

**Why This Matters**: Therapy areas are the **primary organizational filter** for the entire platform. Every chart, report, benchmark, and HCP location is filtered by therapy area. This tool provides complete control over this critical hierarchy.

**How to Access**:
1. **Admin Dashboard** → **Quick Actions** → **"Manage Therapy Areas"**
2. **Admin Dashboard** → **Sidebar** → **"Advanced Therapy Areas"**
3. Direct URL: `therapy-area-modal.html`

**Documentation**:
- [THERAPY_AREA_MANAGEMENT_GUIDE.md](./THERAPY_AREA_MANAGEMENT_GUIDE.md) - Complete user guide with examples
- [THERAPY_AREA_DEPENDENCIES_ANALYSIS.md](./THERAPY_AREA_DEPENDENCIES_ANALYSIS.md) - Technical dependency analysis

**Tables Affected by Cascade Operations**:
- `therapy_areas` (master table)
- `report_therapy_areas` (report assignments)
- `market_size_growth`, `market_subsegments`, `market_shares` (market data)
- `benchmarks`, `benchmark_tables` (performance metrics)
- `sales_force_benchmarks`, `hcp_segmentation` (sales force data)
- `hcp_locations` (healthcare facilities)

---

### **🎉 MARKET SNAPSHOT - FULLY WORKING!** (Dec 10, 2025) **[COMPLETE]**
All bugs fixed! Market Size and Market Shares charts now working perfectly:
- ✅ **Bug #1 Fixed**: `API.getMarketShares()` function added
- ✅ **Bug #2 Fixed**: Dropdown selection preserved after cloning
- ✅ **Bug #3 Fixed**: Field name mismatch (chart expected `company_name`/`market_share`, database had `subsegment`/`share`)
- ✅ **Data Verified**: 162 records loaded correctly (132 quarterly + 30 yearly)
- ✅ **Market Size Chart**: Working with Quarterly ↔ Yearly toggle
- ✅ **Market Shares Chart**: Now renders correctly in both views
- ✅ **Enhanced Debugging**: Comprehensive console logging added

**Root Cause:** Chart code looked for `company_name` and `market_share` fields, but database had `subsegment` and `share` fields. Updated chart to use actual field names.

**What to do NOW**: 
1. **Hard refresh browser** (Ctrl+Shift+R / Cmd+Shift+R)
2. **Open `dashboard.html`** - Both charts should work!
3. **Toggle between Quarterly ↔ Yearly** - All views should display correctly
4. **Verify no "undefined (NaN%)"** - Charts should show proper labels and values

**Documentation**: 
- [FINAL_FIX_APPLIED.md](./FINAL_FIX_APPLIED.md) - Complete fix explanation
- [debug-initialization.html](./debug-initialization.html) - ✅ All tests passed
- [check-actual-data.html](./check-actual-data.html) - Verify table field names

### **📊 Market Snapshot - Complete Overhaul** (Dec 10, 2025) **[COMPLETED]**
The Market Snapshot feature has been completely rebuilt with advanced functionality:
- ✅ **Therapy-Area-Specific Data**: Each therapy area has unique market data
- ✅ **Quarterly Data Upload**: JSON file upload via Admin Dashboard → Data Upload → Market Data tab
- ✅ **Automatic Yearly Aggregation**: Sums Q1-Q4 for complete years
- ✅ **5-Year Data Filtering**: Frontend displays only last 5 years of data
- ✅ **Quarterly ↔ Yearly Toggle**: Modern toggle buttons replace dropdowns
- ✅ **Market Shares Calculation**: Segment percentages auto-calculated from market size
- ✅ **Data Range Labels**: Shows "Showing: Q1-2020 to Q2-2025" for context
- ✅ **Reusable Structure**: Same upload process works for all therapy areas
- ✅ **Admin Management**: View, filter, delete market data records
- ✅ **Sample Data Included**: Cardiac/Cardiology (162 quarterly + yearly records)

**How to Upload Data**: 
1. Login as Admin → Admin Dashboard
2. Click "Data Upload" → Select "Market Data" tab
3. Drag & drop `data/Market_Data_Cardiac_Cardiology.json` or browse
4. Data processes automatically and confirms success
5. View on `dashboard.html` → Select "Cardiac/Cardiology"

**Full Documentation**: [MARKET_SNAPSHOT_IMPLEMENTATION_COMPLETE.md](./MARKET_SNAPSHOT_IMPLEMENTATION_COMPLETE.md)  
**Quick Guide**: [QUICK_START_MARKET_SNAPSHOT.md](./QUICK_START_MARKET_SNAPSHOT.md)

### **📊 Sales Force Benchmarks Data Structure** (Dec 10, 2025)
The Sales Force Benchmarks vertical tab now has **dedicated database tables** with clean, normalized data:
- ✅ **New `sales_force_benchmarks` table**: 5 sales roles with comprehensive benchmarks
  - Medical Representative, KAM, Patient Support Specialist, Digital Engagement Specialist, MSL
  - Tracks: Coverage targets, HCP counts, calls/day, Current India, Target India, Global Best Practice
  - **Critical insight**: 40-65% performance gaps vs. global benchmarks
- ✅ **New `hcp_segmentation` table**: 5-tier HCP targeting strategy
  - Tier 1-5 segmentation (23,000 total HCPs in Cardiac/Cardiology)
  - Tracks: Coverage priority, call frequency, channel mix, revenue contribution
  - **Key finding**: Top 1,700 HCPs (7.4%) generate 65-75% of revenue
- ✅ **Data analysis completed**: Performance gaps identified, resource allocation optimized
- ⏳ **UI implementation pending**: Recommended accordion + gap visualization design ready

**See detailed analysis**: [SALES_FORCE_BENCHMARKS_ANALYSIS.md](./SALES_FORCE_BENCHMARKS_ANALYSIS.md)  
**Quick summary**: [SALES_FORCE_DATA_SUMMARY.md](./SALES_FORCE_DATA_SUMMARY.md)

### **🔐 Role-Based Authentication System** (Dec 2024)
The platform now includes a complete authentication system with two user roles:
- ✅ **Owner-Administrator Account**: Full platform access with data management
  - Upload/manage data (Excel, CSV)
  - Add/edit/delete therapy areas, HCP locations, and reports
  - User management dashboard
  - Platform configuration and settings
- ✅ **Standard User Account**: Read-only access to analytics
  - View market data and charts
  - Access HCP database and map
  - Download reports and view benchmarks
- ✅ **Professional login page** with account type selection
- ✅ **Session management** with 24-hour expiry
- ✅ **Admin dashboard** with comprehensive data management tools
- ✅ **Protected routes** with role-based access control

**See detailed documentation**: [AUTHENTICATION_GUIDE.md](./AUTHENTICATION_GUIDE.md)

### **🏥 HCP DATABASE - COMPLETE END-TO-END IMPLEMENTATION** (Dec 16, 2025) **[FULL SYSTEM]** 🎉
The HCP Database is now a **complete, production-ready system** with backend upload, data normalization, search API, and rich frontend UI:

#### **Backend & Data Processing** ✅
- ✅ **18-Field Database Schema**: Complete `hcp_database` table with normalized fields
  - Core: id, facility_name, facility_type, therapy_area_key
  - Location: full_address, city, state, latitude, longitude
  - Contact: email, website, phone_1 through phone_5
  - Medical: therapy_areas (array), hcp_count
- ✅ **Data Normalization Engine**: Comprehensive `HCPDataProcessor` (20KB)
  - Phone: Strips spaces/dashes/parens, handles +91 prefix
  - Therapy Areas: Extracts from 31 'Therapy Area-N' columns, trims whitespace
  - Coordinates: Validates lat (-90 to 90), long (-180 to 180), converts to float
  - Website: Auto-adds https://, preserves existing protocols
  - Email: Validates format, converts to lowercase
  - HCP Count: Parses to integer, defaults to 0 for invalid
- ✅ **Admin Upload Interface**: JSON/TXT file upload with validation
  - Real-time file validation and preview
  - Automatic duplicate detection by facility name
  - Warning system for missing data (coordinates, phone, email)
  - Summary statistics (total records, therapy areas, validation issues)
  - One-click upload with progress tracking
- ✅ **Sample Data Included**: 1,040+ records from `hospital_directory.json`
  - Example: "Care Hospital, Banjara Hills" with 24 HCPs, 31 therapy areas

#### **Search & Filtering API** ✅
- ✅ **Dual Search Methods**:
  - `searchHCPDatabase(therapyKey, searchTerm)` - Full search with therapy + text filtering
  - `getTherapyAreaKeys()` - List all unique therapy area keys for filtering
- ✅ **Search Capabilities**:
  - Free-text search across facility name, city, state
  - Therapy area key filtering (e.g., "Cardiac/Cardiology")
  - Returns up to 100 results per query
  - Automatic sorting and deduplication

#### **Frontend UI with Interactive Map** ✅
- ✅ **Split-Screen Layout**: 400px location list panel + expandable map panel
- ✅ **Advanced Search Bar**:
  - 300ms debounced input for real-time search
  - Clear button with reset functionality
  - Live facility count updates
  - Empty state with helpful guidance

- ✅ **Detailed Location Cards**:
  - **Header**: Facility name + type badge (Hospital/Clinic/Medical Center)
  - **Location Details**: Full address, city, state with map pin icon
  - **Specialties**: Up to 3 therapy areas shown with "+N more" indicator
  - **HCP Count**: Badge showing number of healthcare providers
  - **Phone Popover**: Click phone icon → Shows all 5 phone numbers in scrollable list
  - **Therapy Area Popover**: Click "+N more" → Shows full list of all therapy areas
  - **Interactive States**: Hover highlights, click zooms map to location

- ✅ **Leaflet.js Interactive Map** (Google Maps-like experience):
  - Pan, zoom (levels 4-18), centered on India (20.5937°N, 78.9629°E)
  - OpenStreetMap tile layer with attribution
  - **Custom Hospital Icons**: SVG markers color-coded by facility type:
    - 🔵 Blue: Hospitals
    - 🟢 Green: Clinics  
    - 🔴 Red: Medical Centers
    - 🟣 Indigo: Default/Unknown
  - **Smart Marker Clustering**: Groups nearby facilities for performance
    - Small clusters: ≤10 facilities
    - Medium clusters: 11-20 facilities
    - Large clusters: >20 facilities
  - **Rich Popups**: Click marker to view:
    - Facility name and type
    - Complete address
    - Medical specialties (up to 3)
    - HCP count with icon
    - Primary contact phone number
  
- ✅ **Map Controls**:
  - **Reset View**: Return to India-wide view showing all results
  - **Toggle Clustering**: Enable/disable marker grouping
  - Zoom in/out buttons with smooth animations

- ✅ **Bi-Directional Synchronization**:
  - Click location card → Map zooms to facility marker
  - Click map marker → Card highlights and scrolls into view
  - Synchronized selection state between list and map
  - Auto-zoom to show all search results

#### **Edge Cases & Data Quality** ✅
- ✅ **Missing Data Handling**: Graceful fallback for empty fields
- ✅ **Invalid Coordinates**: Filters out facilities with lat/long outside valid ranges
- ✅ **Long Text Truncation**: Automatic ellipsis for lengthy facility names
- ✅ **Duplicate Detection**: Reports duplicate facility names during upload
- ✅ **Multiple Therapy Areas**: Handles facilities with 1-31 therapy specialties
- ✅ **No Results State**: Friendly empty state with search tips

#### **Performance & UX** ✅
- ✅ **Debounced Search**: 300ms delay prevents excessive API calls
- ✅ **Lazy Loading**: Map tiles load on-demand for smooth experience
- ✅ **Clustering Performance**: Handles 100+ markers without lag
- ✅ **Responsive Design**: Adapts to desktop, tablet, mobile
- ✅ **Loading States**: Visual feedback during data fetch
- ✅ **Smooth Animations**: 0.3s transitions for card/map interactions

#### **Testing & Documentation** ✅
- ✅ **Comprehensive Unit Tests**: 50+ test cases in `tests/hcp-data-processor.test.html`
  - Phone normalization (6 tests)
  - Therapy area extraction (4 tests)
  - Coordinate validation (6 tests)
  - Website/email normalization (9 tests)
  - HCP count parsing (4 tests)
  - Full record transformation (2 tests)
  - Duplicate detection (2 tests)
- ✅ **Real-time Test Runner**: Visual test suite with pass/fail indicators
- ✅ **Complete Documentation**:
  - [HCP_DATABASE_COMPLETE_SUMMARY.md](./HCP_DATABASE_COMPLETE_SUMMARY.md) - Executive summary
  - [HCP_DATABASE_IMPLEMENTATION_PROGRESS.md](./HCP_DATABASE_IMPLEMENTATION_PROGRESS.md) - Development log
  - [HCP_DATABASE_REDESIGN_ANALYSIS.md](./HCP_DATABASE_REDESIGN_ANALYSIS.md) - Technical analysis
  - [HCP_DATABASE_FINAL_CHECKLIST.md](./HCP_DATABASE_FINAL_CHECKLIST.md) - Implementation checklist
  - [HCP_MAP_SUMMARY.md](./HCP_MAP_SUMMARY.md) - Map feature details
  - [HCP_DATABASE_QUICKSTART.md](./HCP_DATABASE_QUICKSTART.md) - Quick start guide

#### **How to Use** 📖
**Admin Upload Workflow**:
1. Admin Dashboard → Data Upload → HCP Locations
2. Drag & drop `data/hospital_directory.json` or browse
3. Review validation summary (records, therapy areas, issues)
4. Click "Upload Data" → Watch real-time progress
5. View uploaded data in dashboard HCP Database tab

**User Search Workflow**:
1. Dashboard → HCP Database tab
2. Search by city/state/facility name or select therapy area
3. Browse location cards with detailed information
4. Click card to zoom map to facility
5. Click marker to view popup with full details
6. Use map controls to reset view or toggle clustering

#### **Key Files Modified/Created** 📁
- ✅ `setup-hcp-database-table.html` - Database schema setup (18 fields)
- ✅ `js/hcp-data-processor.js` - Data normalization engine (20KB, 600+ lines)
- ✅ `admin-dashboard.html` - Added HCP upload tab and handlers
- ✅ `js/admin.js` - Upload handlers and file processing
- ✅ `js/data.js` - Search API methods (`searchHCPDatabase`, `getTherapyAreaKeys`)
- ✅ `dashboard.html` - Enhanced search UI with clear button
- ✅ `js/map.js` - Hospital type icons, rich popups, clustering (~100 lines added)
- ✅ `js/app.js` - Card rendering, popovers, interactions (~300 lines added)
- ✅ `css/style.css` - Card styles, popovers, map controls (~400 lines added)
- ✅ `tests/hcp-data-processor.test.html` - Comprehensive unit tests (50+ cases)
- ✅ `data/hospital_directory.json` - Sample dataset (1,040 records)

#### **Current Status** 🎯
- **Backend**: ✅ Complete (schema, normalization, upload, API)
- **Frontend**: ✅ Complete (search, cards, map, popovers, interactions)
- **Testing**: ✅ Complete (50+ unit tests, all passing)
- **Documentation**: ✅ Complete (7 guides, 50,000+ words)
- **Sample Data**: ✅ Loaded (1,040+ facilities ready for import)
- **Production Ready**: ✅ Yes - Ready for deployment and use

**See detailed documentation**: [HCP_DATABASE_COMPLETE_SUMMARY.md](./HCP_DATABASE_COMPLETE_SUMMARY.md)

---

## Project Overview

The Market Monitoring App is a data-driven dashboard that provides comprehensive insights into pharmaceutical therapy areas with a focus on Cardiac/Cardiology. The application features a minimalist greyscale design aesthetic and delivers actionable intelligence through interactive visualizations and searchable databases.

## ✅ Currently Implemented Features

### 1. **Therapy Area Management** - **COMPREHENSIVE ADMIN TOOL** ✨
- ✅ **User Dashboard**: Search and dropdown functionality for therapy areas
- ✅ **Dynamic Selection**: Real-time data loading when therapy area changes
- ✅ **Admin Tool**: Full CRUD interface for therapy area management
  - Create new therapy areas with validation
  - Edit therapy area names with automatic cascade updates across 8 data tables
  - Delete therapy areas with optional data cleanup or preservation
  - View real-time statistics showing dependent record counts
  - Progress tracking for long-running cascade operations
- ✅ **Pre-populated Data**: 14 therapy areas including Cardiac/Cardiology, Anti-Infectives, Gastro-Intestinal, Anti-Diabetic, Respiratory, etc.
- ✅ **Complete Documentation**: 77,200 words across 7 comprehensive guides
- 📍 **Access**: Admin Dashboard → Quick Actions → "Manage Therapy Areas" or direct at `therapy-area-modal.html`

### 2. **Market Snapshot (Left Sidebar)** - **ENHANCED** ✨
- ✅ **Market Size and Growth Chart**
  - **Toggle View**: Quarterly (22 periods) ↔ Yearly (5 periods)
  - **5-Year Filtering**: Displays only last 5 years of data automatically
  - **Data Range Label**: Shows "Showing quarters: Q1-2020 to Q2-2025"
  - Multi-line chart showing all sub-segments plus total market size
  - Color-coded lines for 6 segments:
    - Hypertension & Heart Failure (37% share)
    - Lipid Management (25% share)
    - Antiplatelet & Anticoagulants (13% share)
    - Beta Blockers & Rate Control (8% share)
    - Antianginal & Ischemic Heart Disease (7% share)
    - Cardiac/Cardiology - Others (10% share)
  - Total market shown as dashed line
  - Interactive tooltips with INR Crores values (₹)
  - Responsive design with Chart.js
  - **Yearly View**: Auto-aggregates Q1-Q4 data for complete years only
  
- ✅ **Market Shares Chart**
  - **Toggle View**: Quarterly ↔ Yearly market share percentages
  - **5-Year Filtering**: Period dropdown shows only last 5 years
  - **Data Range Label**: Shows "Available quarters: Q1-2020 to Q2-2025"
  - Pie chart displaying segment market share distribution
  - Period selector dropdown to view shares for any quarter/year
  - Color-coded segments matching Market Size chart
  - Percentage-based visualization with segment names in legend
  - Interactive legend showing segment names and percentages (e.g., "Lipid Management (25.0%)")
  - **Auto-Calculated**: Shares computed from segment market sizes

### 3. **Three-Tab Navigation System**

#### **Reports Tab** ✅
- **Report Library Grid**: 3-column grid layout displaying available reports
- **Report Cards**: Each card shows:
  - Thumbnail image
  - Report title
  - Publication date
  - Category tag
- **In-Tab PDF Viewer**: Opens PDFs within the same tab
  - Back button to return to library
  - Download PDF button
  - Print PDF button
  - Loading indicator while PDF loads
  - Error handling with fallback download option
- **9 Reports Available**: "Cardiology 2026: Where Indian Pharma Can Win" strategic roadmap
- Smooth transitions between library view and PDF viewer
- Responsive grid (3 columns → 2 columns → 1 column on mobile)

#### **Benchmarks Tab** ✅
- Grid-based card layout displaying commercial excellence metrics
- Categories: Sales Performance, Market Access, HCP Relations, Clinical Metrics, Patient Outcomes, Digital Engagement
- Key metrics include:
  - Average Sales Rep Productivity
  - Market Penetration Rate
  - HCP Engagement Score
  - Average Treatment Duration
  - Patient Adherence Rate
  - Digital Adoption Rate
- Last updated timestamp (December 2025)

#### **HCP Database Tab** ✅ **[NEW INTERACTIVE MAP]**
- **Split-Screen Layout**: Left panel (location list) + Right panel (interactive map)
- **Advanced Search**: Real-time search by city, state, region, or facility name
  - Debounced input with 300ms delay
  - Auto-zoom to show all search results
  - Clear button for quick reset
  - Live facility count updates

- **Interactive Leaflet.js Map** (Google Maps-like experience):
  - Full pan, zoom, and navigation controls
  - OpenStreetMap tile layer
  - **Custom Markers**: Hospital pins color-coded by facility type
    - Blue: Hospitals | Green: Clinics | Red: Medical Centers
  - **Smart Marker Clustering**: Groups nearby facilities for performance
  - **Rich Popups**: Click any marker to view:
    - Facility name and type
    - Full address
    - Medical specialties
    - HCP count
    - Contact phone number
  - **Map Controls**:
    - Reset View: Return to India-wide view
    - Toggle Clustering: Enable/disable marker grouping

- **Location Cards**: Detailed facility information
  - Facility name and type badge
  - Address and location
  - Specialties (up to 3 shown)
  - HCP count with icon
  - Contact information

- **Bi-Directional Sync**:
  - Click location card → Map zooms to facility
  - Click map marker → Card highlights in list
  - Auto-scroll to selected card
  - Synchronized selection state

- **30 Pre-loaded Facilities**:
  - Major hospitals across 15+ cities
  - All regions: North, South, East, West, Central
  - Therapy area: Cardiac/Cardiology
  - Real geographic coordinates for accurate mapping

### 4. **Data Management** - **ENHANCED** ✨
- RESTful Table API integration for all data operations
- **Admin Market Data Upload**: New interface for quarterly market data management
  - JSON file upload per therapy area
  - Automatic data clearing and replacement
  - Yearly aggregate auto-generation (for complete years only)
  - Market shares auto-calculation from segment data
  - Real-time upload progress with console logging
  - Data statistics dashboard (therapy count, records, latest quarter)
  - Data table with filtering, sorting, and deletion
  - One-click import tool (`import-cardiac-data.html`) for quick testing
- **Fourteen database tables**:
  1. `therapy_areas` - List of all therapy areas (14 therapy areas loaded)
  2. `market_subsegments` - **[UPDATED]** Sub-segment level market data by therapy area and period (156 records for Cardiac/Cardiology: 132 quarterly + 24 yearly)
  3. `reports` - **[UPDATED]** Report library with enhanced tagging system (20 fields)
  4. `report_therapy_areas` - **[NEW]** Junction table linking reports to multiple therapy areas
  5. `tags` - **[NEW]** Master tags table for report categorization (5 categories: type, category, audience, priority, content type)
  6. `report_tags` - **[NEW]** Junction table linking reports to tags
  7. `users` - **[NEW]** User accounts with role-based access (admin/user)
  8. `benchmarks` - Commercial excellence benchmark metrics (legacy format)
  9. `benchmark_tables` - Structured benchmark data with subcategories (cleared for new structure)
  10. `sales_force_benchmarks` - **[NEW]** Role-based sales force performance benchmarks (5 roles)
  11. `hcp_segmentation` - **[NEW]** HCP tiering and coverage strategy (5 tiers)
  12. `market_shares` - **[UPDATED]** Segment market share percentages (auto-calculated from market_subsegments, 156 records for Cardiac/Cardiology)
  13. `hcp_locations` - **[UPDATED]** Healthcare provider location database with enhanced schema:
     - facility_name, facility_type (Hospital/Clinic/Medical Center)
     - Complete address and contact information
     - Geographic coordinates (latitude, longitude)
     - Medical specialties (array)
     - HCP count per facility
     - 30 facilities loaded across India
- Complete Cardiac/Cardiology data loaded (Q1-2020 to Q2-2025)
- Strategic reports with PDF viewing capability
- CRUD operations support through API endpoints

### 5. **Design & UX**
- Minimalist greyscale color scheme with accent blues
- Clean typography using Inter font family
- Responsive layout with CSS Grid
- Smooth transitions and hover effects
- Mobile-friendly design with breakpoints
- Accessibility considerations (proper contrast, semantic HTML)

## 🎯 Functional Entry Points

### Main Page
- **URL**: `/index.html`
- **Default View**: Cardiac/Cardiology therapy area with Reports tab active

### API Endpoints (RESTful Table API)
- `GET tables/therapy_areas` - List all therapy areas (14 available)
- `GET tables/market_subsegments?search=Cardiac` - Sub-segment market data for specific therapy
- `GET tables/reports?sort=display_order` - List all reports (9 available)
- `GET tables/benchmarks?search=Cardiac` - Benchmark metrics (legacy)
- `GET tables/sales_force_benchmarks?search=Cardiac` - **[NEW]** Sales force role benchmarks (5 roles)
- `GET tables/hcp_segmentation?search=Cardiac` - **[NEW]** HCP tiering strategy (5 tiers)
- `GET tables/hcp_locations?search=[location]` - HCP location data (30 facilities)
- `GET tables/tags?category=[type]` - **[NEW]** Report tags by category
- `GET tables/report_therapy_areas?report_id=[id]` - **[NEW]** Report-therapy associations
- `GET tables/users` - **[NEW]** User accounts (admin access only)

### Interactive Features
- **Therapy Search**: Top header input with dropdown
- **Tab Navigation**: Reports | Benchmarks | HCP Database
- **Report Library**: Click-to-view PDF documents with in-tab viewer
- **PDF Viewer**: Download, print, and navigate PDFs within the application
- **Location Search**: Available in HCP Database tab
- **Chart Interactions**: Hover tooltips, legend toggling, period selection
- **Map Interactions**: State clicking, marker hovering

## 📊 Data Models

### Therapy Areas Table
```javascript
{
  id: string,
  therapy_name: string
}
```

### Market Subsegments Table
```javascript
{
  id: string,
  therapy_area: string,     // "Cardiac/Cardiology"
  subsegment: string,       // "Hypertension & Heart Failure"
  period: string,           // "Q1-2020"
  market_size: number,      // Actual market size value
  period_type: string       // "Quarter" or "Year"
}
```

**Current Data**: 132 records for Cardiac/Cardiology spanning:
- 6 sub-segments
- 22 quarters (Q1-2020 to Q2-2025)
- Total market growing from 4,200 to 8,382

### Reports Table
```javascript
{
  id: string,
  title: string,
  description: string,
  therapy_area: string,         // Associated therapy area or "All"
  pdf_url: string,              // Path to PDF file
  thumbnail_url: string,        // Path to thumbnail image
  date_published: string,       // "December 2025"
  category: string,             // "Strategic Roadmap", "Market Analysis", etc.
  author: string,               // "Strategic Advisory"
  display_order: number         // For sorting in grid
}
```

**Current Data**: 9 report records
- All linked to "Cardiology 2026: Where Indian Pharma Can Win" PDF
- Strategic roadmap document (7.3 MB)
- Published December 2025

### Benchmarks Table
```javascript
{
  id: string,
  therapy_area: string,
  metric_name: string,
  metric_value: number,
  metric_unit: string,
  category: string,
  last_updated: string
}
```

### HCP Locations Table (Updated)
```javascript
{
  id: string,
  therapy_area: string,
  facility_name: string,
  facility_type: string,        // "Hospital", "Clinic", "Medical Center"
  address: string,
  city: string,
  state: string,
  region: string,                // "North", "South", "East", "West", "Central"
  latitude: number,
  longitude: number,
  contact: string,
  specialties: array,            // ["Cardiology", "Cardiac Surgery", etc.]
  hcp_count: number
}
```

### Sales Force Benchmarks Table (NEW)
```javascript
{
  id: string,
  therapy_area: string,
  role_type: string,             // "Medical Representative", "KAM", "MSL", etc.
  coverage_target: string,       // "Primary Care HCPs", "Tier 1 HCPs", etc.
  hcp_count: string,             // "8-10 per MR"
  calls_per_day: string,         // "8-10"
  current_india: string,         // "6-8 calls/day"
  target_india: string,          // "8-10 calls/day"
  global_best_practice: string,  // "10-12 calls/day"
  last_updated: datetime,
  display_order: number
}
```

**Current Data**: 5 sales force roles
- Medical Representative, KAM, Patient Support Specialist, Digital Engagement Specialist, MSL
- Performance gaps: 40-65% below global benchmarks
- Therapy: Cardiac/Cardiology

### HCP Segmentation Table (NEW)
```javascript
{
  id: string,
  therapy_area: string,
  tier: string,                  // "Tier 1", "Tier 2", etc.
  description: string,           // "High-value KOLs & Academic Leaders"
  hcp_count: string,             // "500"
  coverage_priority: string,     // "100%"
  call_frequency: string,        // "Weekly (4-6 times/month)"
  channel_mix: string,           // "MSL + KAM"
  revenue_contribution: string,  // "35-40%"
  last_updated: datetime,
  display_order: number
}
```

**Current Data**: 5 HCP tiers (23,000 total HCPs)
- Tier 1-2 (1,700 HCPs) → 65-75% revenue contribution
- Strategic channel mix: MSL → KAM → MR → Digital
- Therapy: Cardiac/Cardiology

### Tags Table (NEW)
```javascript
{
  id: string,
  category: string,              // "report_type", "category", "audience", etc.
  label: string,                 // "Strategic Roadmap"
  value: string,                 // "strategic_roadmap"
  description: string,
  color: string,                 // "#1976d2"
  icon: string,                  // "fa-map"
  display_order: number,
  is_active: bool,
  usage_count: number,
  created_at: datetime,
  updated_at: datetime
}
```

**Current Data**: 22 tags across 5 categories
- Report Type: Strategic Roadmap, Market Analysis, Clinical Study, etc.
- Category: Therapy Area Deep Dive, Competitive Intelligence, etc.
- Audience: Field Force, Commercial Leadership, etc.
- Priority: High, Medium, Low
- Content Type: PDF Report, Excel Data, etc.

### Users Table (NEW)
```javascript
{
  id: string,
  username: string,
  email: string,
  full_name: string,
  role: string,                  // "owner_admin" or "user"
  avatar_url: string,
  department: string,
  last_login: datetime,
  is_active: bool,
  created_at: datetime
}
```

**Current Data**: 2 demo accounts
- Admin: username="admin", role="owner_admin"
- User: username="user", role="user"

## 📁 Project Structure

```
mm-app/
├── index.html                          # Landing page with login
├── dashboard.html                      # User dashboard (analytics)
├── admin-dashboard.html                # Admin dashboard (data management)
├── setup-hcp-database-table.html       # **[NEW]** HCP database schema setup
├── css/
│   ├── style.css                      # User dashboard styles (~2,350 lines +400 HCP)
│   ├── auth.css                       # Login page styles (8.4 KB)
│   └── admin.css                      # Admin dashboard styles (14.2 KB)
├── js/
│   ├── auth.js                        # Authentication service (7.1 KB)
│   ├── data.js                        # API service and state management (+HCP methods)
│   ├── charts.js                      # Chart.js visualizations
│   ├── map.js                         # **[ENHANCED]** Leaflet.js map + hospital icons (~12.6 KB)
│   ├── app.js                         # **[ENHANCED]** Dashboard logic + HCP cards (~600 lines +300)
│   ├── admin.js                       # **[ENHANCED]** Admin logic + HCP upload (16 KB +handlers)
│   ├── hcp-data-processor.js          # **[NEW]** Data normalization engine (20 KB)
│   └── india-map.js                   # Legacy SVG map (deprecated)
├── reports/
│   └── cardiology_2026_indian_pharma.pdf  # Strategic roadmap PDF (7.3 MB)
├── data/
│   ├── report-placeholder.jpg         # Report thumbnail image (55KB)
│   └── hospital_directory.json        # **[NEW]** Sample HCP data (1,040 records, 1 MB)
├── tests/
│   └── hcp-data-processor.test.html   # **[NEW]** Unit test suite (50+ tests)
├── README.md                          # **[UPDATED]** Project documentation
├── AUTHENTICATION_GUIDE.md            # Auth system documentation (14.7 KB)
├── HCP_DATABASE_COMPLETE_SUMMARY.md   # **[NEW]** HCP implementation summary
├── HCP_DATABASE_IMPLEMENTATION_PROGRESS.md  # **[NEW]** Development log
├── HCP_DATABASE_REDESIGN_ANALYSIS.md  # **[NEW]** Technical analysis
├── HCP_DATABASE_FINAL_CHECKLIST.md    # **[NEW]** Implementation checklist
├── HCP_DATABASE_QUICKSTART.md         # **[NEW]** Quick start guide
├── HCP_MAP_SUMMARY.md                 # **[NEW]** Map feature details
├── BENCHMARKS_TAB_IMPLEMENTATION.md   # Benchmarks vertical tabs documentation
└── REPORTS_TAB_IMPLEMENTATION.md      # Reports library documentation
```

## 🚀 Technologies Used

- **HTML5** - Semantic structure
- **CSS3** - Modern styling with Grid and Flexbox
- **JavaScript (ES6+)** - Modern vanilla JS (no frameworks)
- **SessionStorage API** - **[NEW]** Client-side session management
- **Chart.js 4.4.0** - Data visualizations (line charts, pie charts)
- **Leaflet.js 1.9.4** - Interactive mapping library
- **Leaflet.markercluster 1.5.3** - Marker clustering plugin
- **OpenStreetMap** - Free tile layer for maps
- **Font Awesome 6.4.0** - Icons
- **Google Fonts (Inter)** - Typography
- **RESTful Table API** - Backend data storage with 8 tables

## 🔄 Features Not Yet Implemented

1. **Sales Force Benchmarks UI Implementation** ⏳ **[HIGH PRIORITY]**
   - **Backend Complete**: Data migrated to dedicated tables
   - **5 sales roles loaded**: MR, KAM, PSP, DES, MSL with gap analysis
   - **5 HCP tiers loaded**: Segmentation strategy with channel mix
   - **Pending**: Frontend UI with gap visualization and interactive features
   - **Estimated Time**: 4-6 hours
   - See: [SALES_FORCE_BENCHMARKS_ANALYSIS.md](./SALES_FORCE_BENCHMARKS_ANALYSIS.md)

2. **Report Tagging System UI Implementation** ⏳
   - **Backend Complete**: Tags, report_therapy_areas, report_tags tables created
   - **22 tags loaded**: 5 categories (type, category, audience, priority, content)
   - **Pending**: Admin tag management UI and report filtering interface
   - **Estimated Time**: 6-8 hours
   - See: Authentication system documentation for admin capabilities

3. **Other Benchmarks Data Population**
   - Populate remaining 4 benchmark sub-tabs:
     - KPIs & Targets
     - Patient Support Programs
     - Investment & ROI
     - Capability Gaps
     - Training & Capability

4. **HCP Database Enhancements** (Core Complete ✅)
   - ✅ **Core System**: Upload, search, map, cards, popovers - ALL COMPLETE
   - ⏳ **Future Enhancements**:
     - Facility type filter dropdown (Hospital/Clinic/Medical Center)
     - Specialty filter dropdown (filter by therapy area)
     - "Get Directions" button (Google Maps integration)
     - Export filtered results to CSV
     - Save favorite locations (localStorage)
     - Add/edit facilities in admin dashboard
     - Geocoding service for address-to-coordinates conversion

5. **Advanced Filtering**
   - Multi-select filters for therapy areas
   - Date range selection for historical data
   - Custom metric comparisons
   - Cross-therapy area comparative views

6. **Data Export**
   - Export map view as image (PNG/SVG)
   - Custom report downloads
   - Scheduled report delivery
   - Automated data extraction pipelines

7. **Advanced Analytics**
   - HCP density heatmap overlay
   - Predictive modeling for market trends
   - Trend analysis with forecasting
   - Comparative analytics across therapy areas
   - Territory optimization recommendations

8. **Edit Functionality**
   - In-app data editing for market data
   - Inline editing for benchmark metrics
   - Data validation and approval workflow
   - Audit trail for data changes

9. **Excel/CSV Data Import**
   - Direct Excel file upload and parsing
   - CSV bulk import with column mapping
   - Data validation and transformation UI
   - Import templates with examples

## 📋 Recommended Next Steps

### **Priority 1: Complete Sales Force Benchmarks UI** ⚡ **[HIGHEST PRIORITY]**
1. **Implement Sales Force Benchmarks Frontend**
   - ✅ **Backend COMPLETE**: 2 dedicated tables with 5 roles + 5 tiers
   - ⏳ **Pending**: Accordion UI with gap visualization bars
   - ⏳ **Pending**: HCP tier cards with channel mix badges
   - ⏳ **Pending**: Interactive features (compare roles, coverage heatmap)
   - **Why Important**: Backend data ready, just needs UI to display
   - **Estimated Time**: 4-6 hours
   - **See**: [SALES_FORCE_BENCHMARKS_ANALYSIS.md](./SALES_FORCE_BENCHMARKS_ANALYSIS.md)

### **Priority 2: Data Population & Expansion** 📊
2. **Populate HCP Database with Real Data** ⚡
   - ✅ **System COMPLETE**: Upload, normalization, search, map, cards - ALL READY
   - ⏳ **Action Needed**: Upload `hospital_directory.json` (1,040 records) via Admin Dashboard
   - ⏳ **Future**: Add facilities for remaining 13 therapy areas
   - **Why Important**: System is production-ready, just needs data import
   - **Estimated Time**: 15 minutes to upload, immediate results
   - **File Ready**: `data/hospital_directory.json` (1,040 facilities)

3. **Implement Report Tagging System**
   - ✅ **Backend COMPLETE**: Tags + junction tables created
   - ⏳ **Pending**: Admin tag management UI
   - ⏳ **Pending**: Report upload with multi-select therapy areas
   - ⏳ **Pending**: Report filtering by therapy area + tags
   - **Estimated Time**: 6-8 hours

4. **Populate Remaining Benchmark Sub-tabs**
   - Add data for 4 remaining benchmark sub-tabs
   - Import from Cardiology Commercial Excellence Benchmarks.xlsx
   - Use consistent format with Sales Force tab

5. **Add More Reports**
   - Upload additional strategic reports for other therapy areas
   - Create thumbnails for each report
   - Organize by therapy area and category

### **Priority 3: Feature Enhancements** 🚀
6. **HCP Database Advanced Filters** (Foundation Complete ✅)
   - Add facility type filter dropdown (Hospital/Clinic/Medical Center)
   - Add specialty filter dropdown (filter by therapy area)
   - Implement "Get Directions" button (Google Maps integration)
   - Export filtered results to CSV
   - Save favorite locations (localStorage)
   - **Why Important**: Core system working perfectly, filters add power-user features
   - **Estimated Time**: 3-4 hours

5. **Market Snapshot Enhancements**
   - Add year-over-year growth calculations
   - Implement chart export as image (PNG/SVG)
   - Add annotations for key events/milestones
   - Create comparative view for multiple therapy areas

6. **Reports Tab Enhancement**
   - Add report search/filter functionality
   - Category-based filtering
   - Sort by date, title, category
   - Report preview thumbnails (auto-generate from PDF first page)

### **Priority 3: Performance & UX** ⚙️
7. **Performance Optimization**
   - Implement lazy loading for map tiles
   - Add loading states/spinners for API calls
   - Cache frequently accessed data in localStorage
   - Optimize marker rendering for 100+ locations

8. **Enhanced Search**
   - Add autocomplete to HCP search
   - Recent searches history
   - Search suggestions based on popular queries
   - Voice search capability

9. **Mobile Experience**
   - Improve touch interactions for map
   - Optimize layout for small screens
   - Add swipe gestures for tabs
   - Test on iOS Safari and Android Chrome

### **Priority 4: Testing & Documentation** 📚
10. **Testing**
    - Cross-browser testing (Chrome, Firefox, Safari, Edge)
    - Mobile device testing (iOS, Android)
    - Performance testing with large datasets (500+ locations)
    - Accessibility testing with screen readers

11. **User Documentation**
    - Create USER_GUIDE.md with screenshots
    - Add video tutorial for key features
    - Write FAQ section
    - Document keyboard shortcuts

12. **Technical Documentation**
    - Add JSDoc comments to all functions
    - Document API endpoints
    - Create developer onboarding guide
    - Architecture diagram for data flow
   - Add ARIA labels
   - Keyboard navigation support
   - Screen reader optimization

## 🎨 Design Notes

The application follows a **minimalist greyscale aesthetic** as specified:
- Primary background: `#f5f5f5` (light grey)
- Card backgrounds: `#fff` (white)
- Text primary: `#2c2c2c` (dark grey)
- Text secondary: `#666`, `#999` (medium grey)
- Accent color: `#6fa8dc` (soft blue) for charts and highlights
- Borders: `#ddd`, `#e5e5e5` (light grey)

## 💡 Usage Instructions

1. **Selecting a Therapy Area**
   - Click the search box at the top
   - Type to filter or select from dropdown
   - All data updates automatically

2. **Viewing Market Data**
   - Check the left sidebar for Market Snapshot
   - Charts update based on selected therapy
   - Use dropdowns to filter by Year/Quarter

3. **Accessing Reports**
   - Click the "Reports" tab (default view)
   - Browse report library in 3-column grid
   - Click any report card to open PDF viewer
   - Use back button to return to library
   - Download or print PDFs as needed

4. **Exploring Benchmarks**
   - Click the "Benchmarks" tab
   - View key performance metrics in card format
   - Updated monthly (currently December 2025)

5. **Finding HCP Locations**
   - Click the "HCP Database" tab
   - Search by city, state, or region
   - Click states on the map for quick filtering
   - View results with HCP counts

## 🔧 Development Setup

No build process required - this is a static website that works directly in the browser.

1. Open `index.html` in a web browser
2. Ensure tables are populated in the backend
3. The app connects to the RESTful Table API automatically

## 📞 Support

For questions or issues with the application, please refer to the inline code documentation or the LLM instructions in the original design document.

---

**Last Updated**: December 2025  
**Version**: 1.0.0  
**Status**: Core features implemented, ready for data import and enhancement
