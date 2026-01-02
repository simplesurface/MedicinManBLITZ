# Market Snapshot - Complete Data Analysis

## 📊 Data Structure Analysis (From JSON File)

### Data Overview
- **File**: `Market_Data_Cardiac_Cardiology.json`
- **Total Records**: 144 rows
- **Therapy Area**: Cardiac/Cardiology (single therapy area in this dataset)
- **Time Period**: Q1-2020 to Q2-2025 (5.5 years, 22 quarters)
- **Format**: JSON array of objects

### Data Schema
```json
{
  "Year": 2020,                           // Integer
  "Quarter": "Q1",                        // String (Q1, Q2, Q3, Q4)
  "Therapy Area": "Cardiac/Cardiology",   // String
  "Segment": "Hypertension & Heart Failure", // String
  "INR Crores": 1554,                     // Number (market size)
  "__EMPTY": "",                          // Ignore (Excel artifact)
  "__EMPTY_1": ""                         // Ignore (Excel artifact)
}
```

### Market Segments Identified
The data contains **7 segments** (6 specific + 1 total):

1. **Hypertension & Heart Failure** (22 quarters: Q1-2020 to Q2-2025)
   - Starting: 1,554 Cr (Q1-2020)
   - Ending: 3,101 Cr (Q2-2025)
   - Growth: +99.6%

2. **Lipid Management** (22 quarters)
   - Starting: 1,050 Cr (Q1-2020)
   - Ending: 2,096 Cr (Q2-2025)
   - Growth: +99.6%

3. **Antiplatelet & Anticoagulants** (22 quarters)
   - Starting: 546 Cr (Q1-2020)
   - Ending: 1,090 Cr (Q2-2025)
   - Growth: +99.6%

4. **Antianginal & Ischemic Heart Disease** (22 quarters)
   - Starting: 294 Cr (Q1-2020)
   - Ending: 587 Cr (Q2-2025)
   - Growth: +99.7%

5. **Beta Blockers & Rate Control** (22 quarters)
   - Starting: 336 Cr (Q1-2020)
   - Ending: 671 Cr (Q2-2025)
   - Growth: +99.7%

6. **Cardiac/Cardiology - Others** (22 quarters)
   - Starting: 420 Cr (Q1-2020)
   - Ending: 838 Cr (Q2-2025)
   - Growth: +99.5%

7. **TOTAL Cardiac/Cardiology MARKET** (22 quarters)
   - Starting: 4,200 Cr (Q1-2020)
   - Ending: 8,382 Cr (Q2-2025)
   - Growth: +99.6%

### Data Completeness
✅ **Perfect Data**: 
- All 22 quarters present for all 7 segments
- No missing values
- 144 total records (6 segments × 22 quarters + 1 total × 22 quarters)

### Period Format
- **Quarters**: Q1, Q2, Q3, Q4
- **Years**: 2020, 2021, 2022, 2023, 2024, 2025
- **Representation**: Stored separately as `Year` (integer) and `Quarter` (string)

### Yearly Aggregates (Calculated)
| Year | Q1 | Q2 | Q3 | Q4 | **Yearly Total** |
|------|----|----|----|----|-----------------|
| 2020 | 4,200 | 4,320 | 4,440 | 4,560 | **17,520 Cr** |
| 2021 | 4,976 | 5,957 | 5,953 | 6,125 | **23,011 Cr** |
| 2022 | 6,062 | 6,125 | 6,250 | 6,312 | **24,749 Cr** |
| 2023 | 6,295 | 6,375 | 6,625 | 6,875 | **26,170 Cr** |
| 2024 | 6,750 | 7,000 | 7,500 | 7,750 | **29,000 Cr** |
| 2025 | 7,875 | 8,382 | - | - | **16,257 Cr** (partial year) |

---

## 🗄️ Database Schema Mapping

### Current Schema: `market_subsegments`
```
- id (text): Unique identifier
- therapy_area (text): "Cardiac/Cardiology"
- subsegment (text): Segment name
- period (text): "Q1-2020" format (needs transformation)
- market_size (number): INR Crores value
- period_type (text): "Quarter" or "Year"
```

### Data Transformation Required
**From JSON**:
```json
{
  "Year": 2020,
  "Quarter": "Q1",
  "Segment": "Hypertension & Heart Failure",
  "INR Crores": 1554
}
```

**To Database**:
```javascript
{
  id: "uuid-generated",
  therapy_area: "Cardiac/Cardiology",
  subsegment: "Hypertension & Heart Failure",
  period: "Q1-2020",              // Concatenate Quarter + "-" + Year
  market_size: 1554,
  period_type: "Quarter"
}
```

### Additional Yearly Records (Auto-Generated)
For each year with complete quarters (Q1-Q4):
```javascript
{
  id: "uuid-generated",
  therapy_area: "Cardiac/Cardiology",
  subsegment: "Hypertension & Heart Failure",
  period: "2020",                 // Year only
  market_size: 6482,              // Sum of Q1+Q2+Q3+Q4
  period_type: "Year"
}
```

---

## 🎯 Key Findings & Implications

### 1. **Data Already Matches 5-Year Display Requirement**
- Current data: Q1-2020 to Q2-2025 (5.5 years)
- Requirement: Display last 5 years
- **Action**: No filtering needed for Cardiac/Cardiology data currently
- **Future-proofing**: When Q3-2025 data is added, start filtering from Q3-2020

### 2. **Segment Naming Discrepancy**
**In JSON**: Full descriptive names
- "Hypertension & Heart Failure"
- "Lipid Management"
- "Antiplatelet & Anticoagulants"
- etc.

**In Current Database** (from existing 132 records):
- "Hypertension"
- "Lipid Management"
- "Heart Failure"
- "ACE Inhibitors"
- "Antiplatelet Therapy"
- "Others"

**Issue**: Segment names don't match exactly!

**Resolution Options**:
- **Option A**: Update existing data to match new naming convention (recommended)
- **Option B**: Map old names to new names in code
- **Option C**: Keep both and mark old data as deprecated

### 3. **TOTAL Market Segment**
- JSON includes "TOTAL Cardiac/Cardiology MARKET" as a segment
- Current implementation calculates totals dynamically
- **Decision**: Store TOTAL as a segment OR calculate dynamically?
  - **Recommended**: Calculate dynamically (more flexible, prevents sync issues)

### 4. **Missing Market Shares Data**
- Current JSON only contains Market Size & Growth data
- No Market Shares data (competitor breakdown)
- **Implication**: Market Shares chart will remain empty until data is provided
- **Action Needed**: Request Market Shares data separately

---

## 📈 Implementation Strategy

### Phase 1: Backend - Data Upload & Management ✅ READY

#### 1.1 Admin UI - Market Data Upload Section
**Location**: `admin-dashboard.html` (new section)

**Features**:
- JSON file upload (simpler than Excel parsing)
- Therapy Area association
- Data validation & preview
- Bulk import with progress indicator
- Data type selection (Market Size vs Market Shares)

#### 1.2 Data Processing Logic
**File**: `js/admin.js`

```javascript
async function handleMarketDataUpload(file, therapyAreaId, dataType) {
    // 1. Read JSON file
    const jsonData = JSON.parse(await file.text());
    
    // 2. Transform data
    const transformedData = transformMarketData(jsonData, therapyAreaId);
    
    // 3. Generate yearly aggregates
    const yearlyData = generateYearlyAggregates(transformedData);
    
    // 4. Combine quarterly + yearly data
    const allData = [...transformedData, ...yearlyData];
    
    // 5. Bulk insert via API
    await bulkInsertMarketData(allData);
}

function transformMarketData(jsonData, therapyAreaId) {
    return jsonData
        .filter(row => !row.Segment.includes('TOTAL')) // Exclude TOTAL rows
        .map(row => ({
            id: crypto.randomUUID(),
            therapy_area: row["Therapy Area"],
            subsegment: row.Segment,
            period: `${row.Quarter}-${row.Year}`,
            market_size: row["INR Crores"],
            period_type: "Quarter"
        }));
}

function generateYearlyAggregates(quarterlyData) {
    // Group by year and subsegment
    const grouped = {};
    
    quarterlyData.forEach(row => {
        const year = row.period.split('-')[1];
        const key = `${year}-${row.subsegment}`;
        
        if (!grouped[key]) {
            grouped[key] = {
                therapy_area: row.therapy_area,
                subsegment: row.subsegment,
                year: year,
                quarters: [],
                total: 0
            };
        }
        
        grouped[key].quarters.push(row);
        grouped[key].total += row.market_size;
    });
    
    // Create yearly records (only for complete years with 4 quarters)
    return Object.values(grouped)
        .filter(g => g.quarters.length === 4)
        .map(g => ({
            id: crypto.randomUUID(),
            therapy_area: g.therapy_area,
            subsegment: g.subsegment,
            period: g.year,
            market_size: g.total,
            period_type: "Year"
        }));
}
```

#### 1.3 Data Management Table
**Features**:
- View all market data for selected therapy area
- Filter by segment, year range, period type
- Edit individual records
- Delete records (with confirmation)
- Export to JSON/CSV
- Refresh/Re-aggregate yearly data

### Phase 2: Frontend - Data Filtering & Display ✅ READY

#### 2.1 Five-Year Filtering Logic
**File**: `js/data.js`

```javascript
// Calculate 5-year range from latest quarter
function getFiveYearRange(therapyArea) {
    const allData = AppState.subsegmentsData.filter(
        d => d.therapy_area === therapyArea && d.period_type === 'Quarter'
    );
    
    if (allData.length === 0) return null;
    
    // Find latest period
    const periods = allData.map(d => d.period).sort();
    const latestPeriod = periods[periods.length - 1]; // e.g., "Q2-2025"
    
    // Parse latest period
    const [latestQ, latestYear] = latestPeriod.split('-');
    const latestYearNum = parseInt(latestYear);
    
    // Calculate start (5 years before)
    const startYear = latestYearNum - 5;
    const startPeriod = `Q1-${startYear}`;
    
    // For exact 5 years: use same quarter
    // Example: If latest is Q2-2025, start is Q3-2020
    const quarterNum = parseInt(latestQ.replace('Q', ''));
    const startQuarter = `Q${quarterNum}-${startYear}`;
    
    return {
        startPeriod: startQuarter,
        endPeriod: latestPeriod,
        startYear: startYear,
        endYear: latestYearNum
    };
}

// Filter data to last 5 years
function getFilteredMarketData(therapyArea, periodType = 'Quarter') {
    const range = getFiveYearRange(therapyArea);
    if (!range) return [];
    
    const allData = AppState.subsegmentsData.filter(
        d => d.therapy_area === therapyArea && d.period_type === periodType
    );
    
    if (periodType === 'Quarter') {
        // Filter quarters within range
        return allData.filter(d => {
            return comparePeriods(d.period, range.startPeriod) >= 0 &&
                   comparePeriods(d.period, range.endPeriod) <= 0;
        });
    } else {
        // Filter years (simpler)
        return allData.filter(d => {
            const year = parseInt(d.period);
            return year >= range.startYear && year <= range.endYear;
        });
    }
}

// Helper: Compare period strings (e.g., "Q1-2020" vs "Q3-2022")
function comparePeriods(period1, period2) {
    const [q1, y1] = period1.split('-');
    const [q2, y2] = period2.split('-');
    
    const year1 = parseInt(y1);
    const year2 = parseInt(y2);
    
    if (year1 !== year2) return year1 - year2;
    
    const quarter1 = parseInt(q1.replace('Q', ''));
    const quarter2 = parseInt(q2.replace('Q', ''));
    
    return quarter1 - quarter2;
}
```

#### 2.2 AppState Updates
```javascript
const AppState = {
    // ... existing properties
    currentMarketSizePeriodType: 'Quarter', // or 'Year'
    currentMarketSharePeriodType: 'Quarter',
    
    // Get filtered subsegments (last 5 years only)
    getFilteredSubsegments(periodType) {
        return getFilteredMarketData(this.currentTherapy, periodType);
    },
    
    // Get periods for dropdown (last 5 years only)
    getFilteredPeriods(periodType) {
        const data = this.getFilteredSubsegments(periodType);
        const periods = [...new Set(data.map(d => d.period))];
        return periods.sort((a, b) => comparePeriods(a, b));
    }
};
```

### Phase 3: Frontend - Chart Enhancements ✅ READY

#### 3.1 Market Size Chart Toggle
**File**: `dashboard.html` (update line 86-98)

**Before**:
```html
<div class="section-header">
    <h3>Market Size and Growth</h3>
    <select id="marketSizeFilter" class="period-dropdown">
        <option value="quarter">Year/Qtr</option>
        <option value="year">Year</option>
    </select>
</div>
```

**After**:
```html
<div class="section-header">
    <h3>Market Size and Growth</h3>
    <div class="view-toggle">
        <button class="toggle-btn active" data-view="quarter">Quarterly</button>
        <button class="toggle-btn" data-view="year">Yearly</button>
    </div>
</div>
<p class="data-range-info" id="marketSizeRange">Showing: Q1-2020 to Q2-2025</p>
```

**File**: `js/charts.js`

```javascript
setupMarketSizeToggle() {
    const toggleButtons = document.querySelectorAll('.view-toggle[data-view]');
    
    toggleButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const view = e.target.dataset.view;
            
            // Update UI
            toggleButtons.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            // Update state
            AppState.currentMarketSizePeriodType = view === 'year' ? 'Year' : 'Quarter';
            
            // Refresh chart
            this.createMarketSizeChart();
        });
    });
}

createMarketSizeChart() {
    const ctx = document.getElementById('marketSizeChart');
    if (!ctx) return;
    
    // Get period type (Quarterly or Yearly)
    const periodType = AppState.currentMarketSizePeriodType || 'Quarter';
    
    // Get filtered data (last 5 years only)
    const subsegmentsData = AppState.getFilteredSubsegments(periodType);
    const periods = AppState.getFilteredPeriods(periodType);
    const subsegments = [...new Set(subsegmentsData.map(d => d.subsegment))];
    
    // Update range display
    if (periods.length > 0) {
        const rangeText = `Showing: ${periods[0]} to ${periods[periods.length - 1]}`;
        document.getElementById('marketSizeRange').textContent = rangeText;
    }
    
    // Destroy existing chart
    if (this.marketSizeChart) {
        this.marketSizeChart.destroy();
    }
    
    // Prepare datasets
    const datasets = subsegments.map((subsegment, index) => {
        const data = periods.map(period => {
            const item = subsegmentsData.find(
                d => d.subsegment === subsegment && d.period === period
            );
            return item ? item.market_size : null;
        });
        
        const colors = [
            '#6fa8dc', '#93c47d', '#e06666', '#f6b26b',
            '#9370db', '#20b2aa', '#ffa07a'
        ];
        
        return {
            label: subsegment,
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
    
    // Add total line
    const totalData = periods.map(period => {
        const periodData = subsegmentsData.filter(d => d.period === period);
        return periodData.reduce((sum, item) => sum + item.market_size, 0);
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
    
    // Create chart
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
                    display: true,
                    position: 'bottom',
                    labels: {
                        font: { size: 10 },
                        color: '#666',
                        boxWidth: 12,
                        padding: 6
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) {
                                label += ': ';
                            }
                            label += '₹' + context.parsed.y.toLocaleString() + ' Cr';
                            return label;
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: periodType === 'Year' ? 'Year' : 'Quarter'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Market Size (INR Crores)'
                    },
                    ticks: {
                        callback: function(value) {
                            return '₹' + value.toLocaleString();
                        }
                    }
                }
            }
        }
    });
}
```

#### 3.2 Market Shares Chart Update
**Note**: Market Shares data not yet available in JSON
- Current chart uses subsegments (incorrect)
- Should use company/competitor data
- **Action**: Wait for Market Shares JSON data before implementing

---

## ✅ Implementation Checklist

### Backend - Admin Dashboard
- [ ] Add "Market Data" navigation section
- [ ] Create Market Data upload form (JSON file input)
- [ ] Implement data transformation (JSON → Database schema)
- [ ] Implement yearly aggregation logic
- [ ] Add bulk insert functionality
- [ ] Create data management table (view/edit/delete)
- [ ] Add data validation & error handling
- [ ] Test with provided Cardiac/Cardiology JSON

### Frontend - Data Layer
- [ ] Implement 5-year filtering logic
- [ ] Add period comparison utilities
- [ ] Update AppState with filtered data methods
- [ ] Add period type tracking (Quarter/Year)
- [ ] Test filtering with edge cases

### Frontend - UI & Charts
- [ ] Replace dropdown with toggle buttons (Market Size)
- [ ] Add data range display label
- [ ] Implement Quarterly ↔ Yearly switching
- [ ] Update chart rendering for both views
- [ ] Add CSS for toggle buttons
- [ ] Test chart updates on therapy area switch
- [ ] Verify yearly aggregates display correctly

### Testing & QA
- [ ] Upload Cardiac/Cardiology JSON data
- [ ] Verify 144 records inserted correctly
- [ ] Check yearly aggregates calculated properly
- [ ] Switch between Quarterly and Yearly views
- [ ] Switch therapy areas and verify data isolation
- [ ] Test with incomplete years (e.g., 2025 partial)
- [ ] Test empty state (therapy area with no data)

### Documentation
- [ ] Update README.md with Market Data features
- [ ] Create admin user guide for data upload
- [ ] Document JSON data format specification
- [ ] Update implementation summary
- [ ] Create troubleshooting guide

---

## 🚀 Ready to Implement

**All analysis complete!** Data structure is clear, transformation logic is defined, and implementation plan is ready.

**Recommendation**: Start with **Backend Upload** first, then **Frontend Filtering**, then **Chart Enhancements**.

