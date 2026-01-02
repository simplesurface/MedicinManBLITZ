# Market Snapshot Implementation Plan

## 📋 Requirements Analysis

### User Requirements Summary
1. **Therapy Area Specificity**: Each therapy area has unique Market Data
2. **Quarterly Data Updates**: Market data refreshed quarterly by administrators
3. **Backend Data Storage**: Store all historical data (all years available)
4. **Frontend Data Display**: Show only last 5 years until latest available quarter
   - Example: If data exists from Q1-2012 to Q3-2025, display Q1-2020 to Q3-2025
5. **Flexible Period Viewing**: 
   - Market Size & Growth: Toggle between Yearly (aggregate) and Quarterly view
   - Market Shares: Toggle between Yearly (aggregate) and Quarterly view
6. **Data Source**: `Therapy Area.xlsx` (Cardiac/Cardiology sample data)

---

## 🗃️ Current Database Schema Analysis

### Existing Tables

#### 1. **market_subsegments** (6 fields)
```
- id (text): Unique identifier
- therapy_area (text): Therapy area name
- subsegment (text): Sub-segment name (e.g., Hypertension, Lipid Management)
- period (text): Quarter period (e.g., Q1-2020)
- market_size (number): Market size in INR Crores
- period_type (text): 'Quarter' or 'Year'
```

**Current Data**: 132 records for Cardiac/Cardiology (Q1-2020 to Q2-2025, 6 subsegments)

#### 2. **market_shares** (6 fields)
```
- id (text): Unique identifier
- therapy_area (text): Therapy area name
- period (text): Year/Quarter period
- company_name (text): Company or product name
- market_share (number): Market share percentage
- period_type (text): 'Year' or 'Quarter'
```

**Status**: Schema exists but appears to have minimal/no data

---

## 📊 Data Structure Analysis (From Excel File)

### Expected Sheets in `Therapy Area.xlsx`:
Based on current schema and Market Snapshot UI requirements:

1. **Market Size & Growth Data**
   - Subsegments (e.g., Hypertension, Lipid Management, Heart Failure, etc.)
   - Quarterly data points (Q1-Q4 for each year)
   - Market size values in INR Crores
   - Time range: Likely Q1-2012 to latest quarter (Q3-2025 or Q4-2025)

2. **Market Shares Data**
   - Company/Product names
   - Market share percentages per period
   - Quarterly and/or yearly data
   - Time range: Same as Market Size data

---

## 🎨 Current Frontend Implementation

### Market Snapshot UI Components

#### 1. **Market Size and Growth Section** (Line Chart)
- **Location**: Left sidebar, dashboard.html (lines 86-98)
- **Chart Type**: Multi-line chart (Chart.js)
- **Current Filter**: Basic dropdown (ID: `marketSizeFilter`)
  - Options: "Year/Qtr" (quarter) and "Year"
- **Data Display**: 
  - One line per subsegment (color-coded)
  - One "Total Market" line (dashed, bold)
  - X-axis: Periods (e.g., Q1-2020, Q2-2020...)
  - Y-axis: Market size in INR Crores

**Current Issues**:
- Filter exists but not implemented functionally
- Shows only quarterly data (no yearly aggregation)
- Shows ALL available periods (not just last 5 years)

#### 2. **Market Shares Section** (Pie Chart)
- **Location**: Left sidebar, dashboard.html (lines 100-112)
- **Chart Type**: Pie chart (Chart.js)
- **Current Filter**: Dropdown for period selection (ID: `marketShareFilter`)
  - Dynamically populated with available periods
  - Shows data for selected period only
- **Data Display**:
  - Pie slices for each company/subsegment
  - Percentage labels in legend

**Current Issues**:
- Uses subsegments instead of companies (data structure confusion)
- No yearly vs quarterly toggle
- Period dropdown populated from market_subsegments, not market_shares

---

## 🔧 Implementation Requirements

### Backend (Administrator)

#### 1. **Data Upload Interface** (admin-dashboard.html)
- **New Section**: "Market Data Management"
- **Upload Form**:
  - Therapy Area selection (dropdown)
  - Data Type: Market Size & Growth, Market Shares
  - File upload (Excel .xlsx)
  - Period range display (automatically detected from file)
  - "Upload" button
- **Data Table View**:
  - Show all stored data for selected therapy area
  - Columns: Period, Subsegment/Company, Value, Last Updated
  - Edit/Delete actions
  - Filter by year range
  - Export to Excel

#### 2. **Data Processing Logic** (js/admin.js)
- Parse Excel file (use library like SheetJS/xlsx)
- Validate data structure
- Transform to match schema
- Handle both quarterly and yearly data
- Compute yearly aggregates if only quarterly data exists
- Bulk insert to database via API
- Update metadata (last_updated timestamps)

#### 3. **API Endpoints** (Already exist via RESTful Table API)
- `POST tables/market_subsegments` (bulk create)
- `PUT tables/market_subsegments/{id}` (update)
- `DELETE tables/market_subsegments/{id}` (delete)
- `POST tables/market_shares` (bulk create)
- `PUT tables/market_shares/{id}` (update)
- `DELETE tables/market_shares/{id}` (delete)

### Frontend (User Dashboard)

#### 1. **Data Filtering Logic** (js/data.js)
- **Function**: `getFilteredMarketData(therapyArea, dataType, periodType)`
  - Filter by therapy area
  - Calculate last 5 years range from latest available quarter
  - Return only data within that range
  - If periodType='year', aggregate quarterly data

- **Function**: `getLatestQuarter(therapyArea)`
  - Find the most recent period for a therapy area
  - Return period string (e.g., "Q3-2025")

- **Function**: `calculateFiveYearRange(latestPeriod)`
  - Calculate start period (5 years before latest)
  - Example: If latest is Q3-2025, start is Q3-2020
  - Return {startPeriod, endPeriod}

- **Function**: `aggregateQuarterlyToYearly(data)`
  - Sum market_size values for Q1-Q4 of each year
  - Average market_share percentages for each year
  - Return aggregated yearly data

#### 2. **Chart Updates** (js/charts.js)

##### Market Size & Growth Chart Updates
```javascript
// Add functional toggle between Yearly and Quarterly
setupMarketSizeFilter() {
    const filterSelect = document.getElementById('marketSizeFilter');
    filterSelect.addEventListener('change', (e) => {
        this.currentMarketSizePeriodType = e.target.value; // 'quarter' or 'year'
        this.createMarketSizeChart(); // Refresh chart
    });
}

// Modify createMarketSizeChart() to:
// 1. Get filtered data (last 5 years only)
// 2. Check current period type (quarterly or yearly)
// 3. Aggregate if yearly selected
// 4. Render chart with appropriate labels
```

##### Market Shares Chart Updates
```javascript
// Enhance setupMarketShareFilter() to:
// 1. Add period type toggle (Year vs Quarter)
// 2. Filter periods to last 5 years only
// 3. Populate dropdown accordingly
// 4. Update chart based on selections

// Fix data source:
// - Use market_shares table (companies), not subsegments
// - Ensure percentages add up to 100%
```

#### 3. **UI/UX Enhancements**

##### Market Size Filter Enhancement
Current:
```html
<select id="marketSizeFilter" class="period-dropdown">
    <option value="quarter">Year/Qtr</option>
    <option value="year">Year</option>
</select>
```

Proposed (Better UX):
```html
<div class="section-header">
    <h3>Market Size and Growth</h3>
    <div class="filter-group">
        <div class="toggle-switch">
            <input type="radio" id="marketSizeQuarter" name="marketSizeView" value="quarter" checked>
            <label for="marketSizeQuarter">Quarterly</label>
            <input type="radio" id="marketSizeYear" name="marketSizeView" value="year">
            <label for="marketSizeYear">Yearly</label>
        </div>
    </div>
</div>
```

##### Market Shares Filter Enhancement
Current:
```html
<select id="marketShareFilter" class="period-dropdown">
    <!-- Dynamically populated -->
</select>
```

Proposed (Two-tier filtering):
```html
<div class="section-header">
    <h3>Market Shares</h3>
    <div class="filter-group">
        <div class="toggle-switch">
            <input type="radio" id="marketShareQuarter" name="marketShareView" value="quarter" checked>
            <label for="marketShareQuarter">Quarterly</label>
            <input type="radio" id="marketShareYear" name="marketShareView" value="year">
            <label for="marketShareYear">Yearly</label>
        </div>
        <select id="marketSharePeriod" class="period-dropdown">
            <!-- Populated based on quarterly/yearly selection -->
        </select>
    </div>
</div>
```

---

## 📝 Implementation Steps

### Phase 1: Data Analysis & Schema Validation ✅
1. ✅ Analyze Excel file structure (manual inspection needed)
2. ✅ Validate existing database schemas
3. ✅ Document current frontend implementation
4. ✅ Create implementation plan

### Phase 2: Backend - Admin Data Upload (Priority 1)
1. **Excel File Parsing**
   - Add SheetJS library via CDN
   - Create Excel parsing functions
   - Validate data structure

2. **Admin UI - Market Data Section**
   - Add "Market Data" navigation item
   - Create upload form
   - Create data management table
   - Add edit/delete modals

3. **Data Processing Logic**
   - Parse quarterly data
   - Auto-generate yearly aggregates
   - Bulk insert via API
   - Error handling & validation

4. **Testing**
   - Upload sample Cardiac/Cardiology data
   - Verify data in database
   - Test edit/delete operations

### Phase 3: Frontend - Data Filtering (Priority 1)
1. **Data Service Updates** (js/data.js)
   - Implement 5-year filtering logic
   - Create yearly aggregation function
   - Add period calculation utilities

2. **AppState Updates**
   - Add market data filtering state
   - Track current period type (yearly/quarterly)
   - Update loadTherapyData() function

3. **Testing**
   - Switch therapy areas
   - Verify only last 5 years displayed
   - Test data aggregation accuracy

### Phase 4: Frontend - Chart Enhancements (Priority 2)
1. **Market Size Chart Updates**
   - Implement toggle switch UI
   - Add yearly aggregation display
   - Update chart labels and formatting
   - Test quarterly ↔ yearly switching

2. **Market Shares Chart Updates**
   - Fix data source (use market_shares, not subsegments)
   - Implement toggle switch UI
   - Add period filtering (5 years only)
   - Test data accuracy

3. **CSS Styling**
   - Create toggle switch styles
   - Responsive design for filters
   - Mobile optimization

### Phase 5: Testing & Documentation (Priority 3)
1. **Integration Testing**
   - Upload data for multiple therapy areas
   - Switch between therapy areas
   - Toggle between yearly/quarterly views
   - Verify data accuracy

2. **Documentation**
   - Admin user guide (data upload process)
   - Update README.md
   - Create data format specification
   - Update implementation summary

---

## 🚨 Critical Considerations

### 1. **Data Consistency**
- Ensure quarterly data always has 4 quarters per year (Q1-Q4)
- Handle missing quarters gracefully (display as null/0)
- Validate that yearly aggregates match sum of quarters

### 2. **Performance**
- Large datasets (10+ years, multiple subsegments) may slow charts
- Implement data pagination for admin data tables
- Consider caching aggregated yearly data

### 3. **Edge Cases**
- Incomplete years (e.g., only Q1-Q2 available for 2025)
- Therapy areas with no data
- Data format inconsistencies in uploaded Excel files

### 4. **User Experience**
- Clear indication of data freshness (last updated date)
- Loading states during therapy area switches
- Empty states when no data available
- Intuitive filter controls

---

## 📦 Required Libraries

### SheetJS (xlsx) - Excel File Parsing
```html
<script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"></script>
```

**Usage**:
```javascript
// Read Excel file
const workbook = XLSX.read(fileData, {type: 'binary'});
const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];
const jsonData = XLSX.utils.sheet_to_json(worksheet);
```

---

## ✅ Success Criteria

### Backend
- ✅ Admin can upload Excel file for any therapy area
- ✅ Data is parsed and validated correctly
- ✅ Quarterly data is stored in database
- ✅ Yearly aggregates are auto-generated
- ✅ Admin can view, edit, delete market data
- ✅ Data is associated with correct therapy area

### Frontend
- ✅ Market Snapshot shows only last 5 years of data
- ✅ Data updates automatically when therapy area changes
- ✅ Market Size chart toggles between yearly/quarterly
- ✅ Yearly view shows aggregated data (sum of 4 quarters)
- ✅ Market Shares chart toggles between yearly/quarterly
- ✅ Market Shares uses correct data source (companies, not subsegments)
- ✅ Charts render smoothly without errors
- ✅ Period labels are clear and accurate

---

## 🎯 Next Steps

**Before Implementation**:
1. **Manual Excel File Inspection** (REQUIRED)
   - Open `data/Therapy Area.xlsx`
   - Document exact structure:
     - Sheet names
     - Column headers
     - Data formats
     - Period ranges
     - Sample values
   - Confirm alignment with schema

2. **User Confirmation**
   - Confirm implementation plan approach
   - Approve UI/UX enhancements
   - Prioritize phases if needed

**Implementation Order** (Recommended):
1. Phase 2: Backend Admin Upload (allows data population)
2. Phase 3: Frontend Data Filtering (enables 5-year display)
3. Phase 4: Chart Enhancements (completes UX)
4. Phase 5: Testing & Documentation

---

## 📝 Notes for Developer

### Key Files to Modify:
- `admin-dashboard.html` (add Market Data section)
- `js/admin.js` (add upload & parsing logic)
- `dashboard.html` (update filter UI)
- `js/data.js` (add filtering & aggregation)
- `js/charts.js` (update chart rendering)
- `css/style.css` (add toggle switch styles)
- `css/admin.css` (add Market Data section styles)

### Do NOT Modify:
- Benchmarks Tab functionality
- HCP Database functionality
- Reports Tab functionality (already completed)
- Authentication system
- Core API structure

---

**Plan Status**: ✅ Ready for Implementation
**Estimated Time**: 6-8 hours (all phases)
**Priority**: HIGH (per user request)

