# Market Snapshot & Market Data - Requirements Analysis

**Date:** December 10, 2025  
**Status:** 📋 **PLANNING PHASE - NO CHANGES YET**  
**Scope:** Market Snapshot (Frontend) + Market Data Management (Admin Backend)

---

## 🎯 Requirements Summary

### 1. Therapy Area-Specific Data
- Each therapy area has its own unique market data
- Data must filter automatically when user switches therapy areas
- Similar to reports filtering (just fixed!)

### 2. Quarterly Data Updates
- Market data is uploaded/refreshed every quarter
- Backend stores **ALL historical data** (e.g., Q1 2012 - Q3 2025)
- Admin sees **ALL data** (full history)
- Frontend shows **ONLY last 5 years** (e.g., Q1 2020 - Q3 2025)

### 3. Data Aggregation Options
**Market Size and Growth section needs TWO views:**
- **By Quarter** - Show individual quarterly data (Q1-2020, Q2-2020, Q3-2020, etc.)
- **By Year** - Aggregate 4 quarters into annual totals (sum all 4 quarters' values)

### 4. User Experience Focus
- Clean, intuitive filters
- Easy switching between Quarter/Year views
- Automatic data updates when therapy area changes
- Clear visualization of trends

---

## 📊 Data Structure Analysis

### Expected Excel Structure (Therapy Area.xlsx)

Based on typical market data formats, the file likely contains:

**Sheet 1: Market Size & Growth**
```
Columns:
- Therapy Area (e.g., "Cardiac/Cardiology")
- Year (e.g., 2020, 2021, 2022, ...)
- Quarter (e.g., Q1, Q2, Q3, Q4)
- Period (e.g., "Q1-2020", "Q2-2020", ...)
- Sub-Segment (e.g., "Hypertension & Heart Failure", "Lipid Management", ...)
- Market Size (INR Crores)
- Growth Rate (%)
```

**Sheet 2: Market Shares (Optional)**
```
Columns:
- Therapy Area
- Year/Quarter
- Company/Brand Name
- Market Share (%)
- Sales Value (INR Crores)
```

### Current Database Schema

**`market_subsegments` table** (6 fields):
```
- id (text)
- therapy_area (text)
- subsegment (text)
- period (text)           // "Q1-2020", "Q2-2020", etc.
- market_size (number)    // INR Crores
- period_type (text)      // "Quarter" or "Year"
```

**Issues with current schema:**
- ✅ Has therapy_area (good for filtering)
- ✅ Has period (good for time series)
- ❌ Missing growth_rate field
- ❌ Missing year field (separate from period)
- ❌ No way to distinguish uploaded quarters from computed years

---

## 🔍 Current Implementation Review

### Frontend (Market Snapshot)

**Location:** User Dashboard → Left Sidebar

**Current Features:**
1. **Market Size and Growth** chart
   - Multi-line chart with sub-segments
   - Period dropdown (Quarter/Year)
   - Shows all available data

2. **Market Shares** chart
   - Pie chart
   - Period dropdown
   - Shows share distribution

**Current Issues:**
- ❌ Shows ALL data (doesn't limit to 5 years)
- ❌ Year aggregation may not be implemented correctly
- ❌ Period type filter may not work properly
- ❌ Growth rate not displayed

### Backend (Admin Dashboard)

**Location:** Admin Dashboard → Data Upload section

**Current Features:**
- Placeholder "Data Upload" section
- No actual upload functionality
- No market data management

**Missing:**
- ❌ Excel upload functionality
- ❌ Data preview/validation
- ❌ Market data table management
- ❌ Quarter-by-quarter data entry

---

## 🎨 Proposed User Experience

### User Journey (Frontend)

**Scenario 1: User Views Market Snapshot**
```
1. User selects "Cardiac/Cardiology" therapy area
2. Market Snapshot loads automatically
3. Market Size and Growth chart shows:
   - Filter: [Quarter ▼] or [Year ▼]
   - Default: Quarter view
   - Data range: Q1-2020 to Q3-2025 (last 5 years)
   - All sub-segments visible
   - Legend with sub-segment names
4. User clicks "Year" filter
   - Chart updates to annual view
   - Shows: 2020, 2021, 2022, 2023, 2024, 2025 (partial)
   - Values are SUM of 4 quarters
```

**Scenario 2: User Switches Therapy Area**
```
1. User switches to "Respiratory"
2. Market Snapshot updates automatically
3. Shows Respiratory-specific data
4. Maintains selected view (Quarter/Year)
5. Applies same 5-year filter
```

**Scenario 3: Data Not Available**
```
1. User selects therapy area with no data
2. Chart shows empty state:
   "No market data available for this therapy area"
3. Placeholder suggests contacting admin
```

### Admin Journey (Backend)

**Scenario 1: Upload New Quarter Data**
```
1. Admin goes to Market Data Management
2. Clicks "Upload Market Data"
3. Modal opens:
   - Select Therapy Area dropdown
   - Select Quarter (Q1, Q2, Q3, Q4)
   - Select Year (2025, 2024, ...)
   - Upload Excel file
   - Preview data
4. Validates:
   - Correct therapy area
   - Expected sub-segments
   - Data format
5. Confirms upload
6. Data added to database
7. Frontend automatically shows new data
```

**Scenario 2: View All Historical Data**
```
1. Admin goes to Market Data section
2. Table shows ALL data:
   - Filter by therapy area
   - Filter by year
   - Filter by quarter
   - Shows: Q1-2012 to Q3-2025 (example)
3. Pagination for large datasets
4. Export to Excel option
```

**Scenario 3: Edit/Delete Data**
```
1. Admin finds incorrect data
2. Clicks Edit
3. Updates values
4. Saves → Frontend updates automatically
5. Or clicks Delete → Confirmation → Removed
```

---

## 🏗️ Proposed Architecture

### Database Schema Changes

#### Option 1: Enhance `market_subsegments` table
```javascript
{
  id: text,
  therapy_area: text,        // "Cardiac/Cardiology"
  therapy_area_id: text,     // NEW: Link to therapy_areas table
  subsegment: text,          // "Hypertension & Heart Failure"
  year: number,              // NEW: 2020, 2021, 2022, ...
  quarter: text,             // NEW: "Q1", "Q2", "Q3", "Q4" (null for annual)
  period: text,              // "Q1-2020" or "2020"
  market_size: number,       // INR Crores
  growth_rate: number,       // NEW: % (year-over-year or quarter-over-quarter)
  period_type: text,         // "Quarter" or "Year"
  is_computed: bool,         // NEW: true if aggregated from quarters
  uploaded_date: datetime,   // NEW: When data was uploaded
  uploaded_by: text,         // NEW: Admin user ID
  created_at: datetime,
  updated_at: datetime
}
```

**Benefits:**
- Backward compatible
- Clear distinction between uploaded vs computed data
- Easy filtering and aggregation

#### Option 2: Create separate tables
```javascript
// quarterly_market_data (raw uploaded data)
{
  id: text,
  therapy_area_id: text,
  subsegment: text,
  year: number,
  quarter: text,
  market_size: number,
  growth_rate: number,
  uploaded_date: datetime
}

// annual_market_data (computed aggregates)
{
  id: text,
  therapy_area_id: text,
  subsegment: text,
  year: number,
  market_size: number,      // Sum of 4 quarters
  avg_growth_rate: number,  // Average of 4 quarters
  computed_date: datetime
}
```

**Benefits:**
- Cleaner separation
- Easier to query
- Prevents accidental modification of computed data

**Recommendation:** **Option 1** - Simpler, backward compatible, sufficient for current needs

---

## 🔄 Data Flow

### Frontend to Backend

```
User Action: Switch to "Cardiac/Cardiology"
     ↓
AppState.loadTherapyData("Cardiac/Cardiology")
     ↓
API.getMarketDataForTherapyArea(therapyAreaId, {
  last_n_years: 5,
  period_type: "Quarter"  // or "Year"
})
     ↓
Backend filters:
  - therapy_area_id = therapyAreaId
  - year >= (current_year - 5)
  - period_type = selected type
     ↓
Returns filtered data
     ↓
Frontend renders chart
```

### Admin Upload to Storage

```
Admin: Upload Excel file
     ↓
Parse Excel → Extract data
     ↓
Validate:
  - Therapy area exists
  - Sub-segments are valid
  - No duplicate periods
  - Values are numeric
     ↓
For each row:
  - Create market_subsegments record
  - Set period_type = "Quarter"
  - Set is_computed = false
     ↓
Compute annual aggregates:
  - Group by therapy_area + subsegment + year
  - Sum market_size for 4 quarters
  - Average growth_rate
  - Create records with period_type = "Year"
  - Set is_computed = true
     ↓
Save to database
     ↓
Frontend auto-refreshes (if user is viewing that therapy area)
```

---

## 🎛️ UI/UX Design Specifications

### Market Size and Growth Section

**Current Design:**
```
┌─────────────────────────────────────────┐
│ Market Size and Growth                   │
│ [Year/Qtr ▼]                            │
│                                          │
│ ┌────────────────────────────────────┐ │
│ │ Chart with all sub-segments         │ │
│ │ + Total market line                  │ │
│ └────────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

**Proposed Enhanced Design:**
```
┌─────────────────────────────────────────┐
│ Market Size and Growth                   │
│ ┌─────────────┐ ┌──────────────────┐   │
│ │ Quarter ●   │ │ Last 5 Years ✓   │   │
│ │ Year    ○   │ │ All Time         │   │
│ └─────────────┘ └──────────────────┘   │
│                                          │
│ Showing: Q1-2020 to Q3-2025 (23 qtrs)  │
│                                          │
│ ┌────────────────────────────────────┐ │
│ │ Interactive multi-line chart        │ │
│ │ - Hypertension & Heart Failure      │ │
│ │ - Lipid Management                   │ │
│ │ - Antiplatelet & Anticoagulants     │ │
│ │ - Antianginal & IHD                  │ │
│ │ - Beta Blockers & Rate Control      │ │
│ │ - Others                             │ │
│ │ ─ ─ Total Market (dashed)            │ │
│ └────────────────────────────────────┘ │
│                                          │
│ 📊 Market Trend: ↗ +12.3% (YoY)        │
└─────────────────────────────────────────┘
```

**Key Features:**
- **Radio buttons** for Quarter/Year (clearer than dropdown)
- **Info badge** showing data range
- **Growth indicator** showing overall trend
- **Responsive tooltip** on hover showing exact values
- **Legend** with clickable items to show/hide lines

### Market Shares Section

**Proposed Design:**
```
┌─────────────────────────────────────────┐
│ Market Shares                            │
│ ┌─────────────────────────────────────┐ │
│ │ Period: Q3-2025 ▼                   │ │
│ └─────────────────────────────────────┘ │
│                                          │
│ ┌────────────────────────────────────┐ │
│ │ Pie/Doughnut Chart                  │ │
│ │ - Each sub-segment as slice          │ │
│ │ - % labels on slices                 │ │
│ │ - Legend with INR values             │ │
│ └────────────────────────────────────┘ │
│                                          │
│ 📊 Top Segment: Hypertension (35%)     │
└─────────────────────────────────────────┘
```

---

## 📋 Implementation Plan (Phased Approach)

### Phase 1: Backend - Data Structure (Priority: High)
**Estimated Time: 2-3 hours**

1. **Update `market_subsegments` table schema**
   - Add: therapy_area_id, year, quarter, growth_rate
   - Add: is_computed, uploaded_date, uploaded_by
   - Migrate existing data

2. **Create API methods**
   - `API.getMarketDataForTherapyArea(therapyAreaId, options)`
   - `API.uploadMarketData(therapyArea, file)`
   - `API.computeAnnualAggregates(therapyAreaId, year)`

3. **Data validation utilities**
   - Validate Excel format
   - Check for duplicates
   - Verify sub-segments

---

### Phase 2: Frontend - 5-Year Filter (Priority: High)
**Estimated Time: 1-2 hours**

1. **Update `AppState.loadTherapyData()`**
   - Calculate 5-year date range
   - Filter data to last 5 years
   - Update reportsData → marketData

2. **Update chart rendering**
   - Apply date range filter
   - Handle empty states
   - Update axis labels

3. **Add data range indicator**
   - Show "Showing: Q1-2020 to Q3-2025"
   - Update when therapy area changes

---

### Phase 3: Frontend - Quarter/Year Toggle (Priority: High)
**Estimated Time: 2-3 hours**

1. **Add toggle UI**
   - Radio buttons for Quarter/Year
   - Save user preference

2. **Implement aggregation logic**
   - Group quarters by year
   - Sum market_size values
   - Average growth_rate values

3. **Update chart rendering**
   - Switch between quarterly/annual view
   - Update X-axis labels
   - Adjust tooltip formatting

---

### Phase 4: Admin - Data Upload UI (Priority: Medium)
**Estimated Time: 3-4 hours**

1. **Create upload modal**
   - Therapy area selector
   - Quarter/Year selector
   - File upload input
   - Preview table

2. **Implement upload handler**
   - Parse Excel file (use SheetJS library via CDN)
   - Validate data
   - Show preview
   - Confirm and save

3. **Create data management table**
   - Show all historical data
   - Filter by therapy area
   - Edit/Delete actions
   - Export functionality

---

### Phase 5: Enhanced UX (Priority: Low)
**Estimated Time: 2-3 hours**

1. **Add growth indicators**
   - Calculate YoY/QoQ growth
   - Show trend arrows (↗↘)
   - Highlight in chart

2. **Improve tooltips**
   - Show growth %
   - Show previous period comparison
   - Format numbers with commas

3. **Add export functionality**
   - Export chart as image
   - Export data as CSV
   - Print-friendly view

---

## 🚧 Technical Challenges & Solutions

### Challenge 1: Computing Annual Aggregates
**Problem:** How to sum 4 quarters when some quarters might be missing?

**Solution:**
```javascript
function computeAnnualData(quarters) {
  const byYear = {};
  
  quarters.forEach(q => {
    if (!byYear[q.year]) {
      byYear[q.year] = {
        year: q.year,
        quarters: [],
        market_size: 0,
        growth_rates: []
      };
    }
    
    byYear[q.year].quarters.push(q.quarter);
    byYear[q.year].market_size += q.market_size;
    byYear[q.year].growth_rates.push(q.growth_rate);
  });
  
  return Object.values(byYear).map(yearData => ({
    year: yearData.year,
    market_size: yearData.market_size,
    avg_growth_rate: yearData.growth_rates.reduce((a,b) => a+b, 0) / yearData.growth_rates.length,
    quarter_count: yearData.quarters.length,
    is_complete: yearData.quarters.length === 4
  }));
}
```

### Challenge 2: Maintaining Chart Performance with Large Datasets
**Problem:** 5 years × 4 quarters × 6 sub-segments = 120 data points per therapy area

**Solution:**
- Use Chart.js with point sampling
- Implement data decimation for long time series
- Lazy load data (only load when section is visible)

### Challenge 3: Excel Parsing Without Backend
**Problem:** Need to parse Excel files client-side

**Solution:**
- Use **SheetJS (xlsx.js)** library via CDN
- Client-side parsing in browser
- No backend file processing needed

```html
<script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"></script>
```

```javascript
async function parseExcelFile(file) {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data);
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const jsonData = XLSX.utils.sheet_to_json(firstSheet);
  return jsonData;
}
```

---

## 📊 Data Validation Rules

### Excel Upload Validation

**Required Columns:**
- ✅ Therapy Area (must match existing therapy area)
- ✅ Sub-Segment (must be consistent across uploads)
- ✅ Year (must be numeric, 2000-2030 range)
- ✅ Quarter (must be Q1, Q2, Q3, or Q4)
- ✅ Market Size (must be numeric, > 0)
- ✅ Growth Rate (optional, must be numeric -100 to 1000%)

**Validation Rules:**
1. **No Duplicates:** Same therapy area + sub-segment + period
2. **Sequential Quarters:** Warn if gaps in quarters (e.g., Q1, Q3 but no Q2)
3. **Reasonable Values:** Market size > 0, growth rate within -50% to +200%
4. **Sub-Segment Consistency:** All sub-segments should appear in all periods

### Frontend Display Validation

**5-Year Filter Logic:**
```javascript
function filterLast5Years(data) {
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentQuarter = Math.floor((currentDate.getMonth() + 3) / 3);
  
  // Calculate cutoff (5 years ago)
  const cutoffYear = currentYear - 5;
  
  return data.filter(item => {
    const itemYear = parseInt(item.year);
    const itemQuarter = parseInt(item.quarter.substring(1)); // "Q1" -> 1
    
    // Include if year > cutoff year
    if (itemYear > cutoffYear) return true;
    
    // Include if year = cutoff year and quarter >= current quarter
    if (itemYear === cutoffYear && itemQuarter >= currentQuarter) return true;
    
    return false;
  });
}
```

---

## 🎯 Success Criteria

### User Experience
- ✅ Switching therapy areas updates Market Snapshot < 500ms
- ✅ Toggle Quarter/Year view updates chart < 200ms
- ✅ Only last 5 years visible to users
- ✅ Empty states clearly communicate no data
- ✅ Charts are responsive and mobile-friendly

### Admin Experience
- ✅ Can upload Excel file in < 3 clicks
- ✅ Data validation happens before saving
- ✅ Can view/edit/delete historical data
- ✅ Can see all data (not just 5 years)
- ✅ Export functionality works

### Data Integrity
- ✅ No duplicate records
- ✅ Annual data correctly sums 4 quarters
- ✅ Therapy area filtering is accurate
- ✅ Growth rates are calculated correctly

---

## 🔮 Future Enhancements (Not in Scope)

1. **Forecasting:** Predict next quarter based on trends
2. **Comparison Mode:** Compare 2 therapy areas side-by-side
3. **Custom Date Ranges:** Let users pick start/end dates
4. **Alerts:** Notify when new data is uploaded
5. **Automated Upload:** Scheduled Excel file imports
6. **Data Quality Dashboard:** Show missing quarters, anomalies

---

## ❓ Questions to Resolve Before Implementation

### Question 1: Excel File Structure
**From your file `Therapy Area.xlsx`:**
- How many sheets does it have?
- What are the column headers?
- Does it include growth rates or just market size?
- Are there multiple sub-segments or aggregated data?

**I need to examine the actual Excel file to confirm structure**

### Question 2: Growth Rate Calculation
**How should growth rates be calculated?**
- Option A: Upload them (included in Excel)
- Option B: Compute them (compare to previous period)
- Option C: Both (validate uploaded against computed)

### Question 3: Partial Year Handling
**If current year is 2025 and only Q1-Q3 data exists:**
- Show 2025 in annual view with partial data?
- Hide 2025 from annual view until Q4 is available?
- Show 2025 with asterisk indicating incomplete?

### Question 4: Sub-Segment Changes Over Time
**If sub-segments change over time:**
- Example: "Hypertension" splits into "Hypertension A" and "Hypertension B" in 2023
- How to handle in historical view?
- Should we normalize sub-segment names?

---

## 📝 Next Steps (After Approval)

Once you review this analysis and confirm:

1. ✅ **I'll examine the Excel file structure** to confirm data format
2. ✅ **Answer the questions above** together
3. ✅ **Get your approval** on the proposed design
4. ✅ **Start Phase 1** - Update database schema
5. ✅ **Proceed with implementation** in phases

---

## ⚠️ Important Notes

### What Won't Be Affected
- ✅ **Reports system** - Just fixed, won't touch it
- ✅ **Benchmarks tab** - Separate data, unaffected
- ✅ **HCP Database** - Separate feature, unaffected
- ✅ **Authentication** - No changes to login/users

### What Will Change
- 🔄 **Market Snapshot UI** - Enhanced filters and 5-year limit
- 🔄 **Market data loading** - Filtered by therapy area + date range
- 🔄 **Admin data upload** - New UI for Excel upload
- 🔄 **Database schema** - Add fields to market_subsegments

---

**Status:** 📋 **AWAITING YOUR REVIEW AND APPROVAL**  
**Next Action:** Please review this analysis and let me know:
1. Does the proposed approach make sense?
2. Any changes to the plan?
3. Should I examine the Excel file structure?
4. Ready to proceed with implementation?

---

**Document Version:** 1.0  
**Author:** AI Development Assistant  
**Date:** December 10, 2025
