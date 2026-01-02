# Market Data Upload - Comprehensive Implementation Analysis

## 📊 Data Structure Analysis

### Input JSON Structure
```json
{
  "Year": 2020,
  "Quarter": "Q1",
  "Therapy Area": "Cardiac/Cardiology",
  "Segment": "Hypertension & Heart Failure",
  "INR Crores": 1554,
  "__EMPTY": "",
  "__EMPTY_1": ""
}
```

### Key Observations
1. **Quarterly Data**: All data provided is quarterly (Q1, Q2, Q3, Q4)
2. **Segments per Therapy Area**: Multiple segments (e.g., "Hypertension & Heart Failure", "Lipid Management", etc.)
3. **Market Size**: Provided as "INR Crores" per segment per quarter
4. **Therapy Area**: Must match existing therapy areas in `therapy_areas` table
5. **Extra Fields**: `__EMPTY` fields need to be stripped during processing

### Data Samples

#### Cardiac/Cardiology Segments:
- Hypertension & Heart Failure
- Lipid Management
- Antiplatelet & Anticoagulants
- Cardiac/Cardiology - Others
- Beta Blockers & Rate Control
- Antianginal & Ischemic Heart Disease

#### Urology Segments:
- Urology -1
- Urology -2
- (etc.)

---

## 🎯 Frontend Display Requirements

### Market Size and Growth Chart
**Data Required**:
1. **Per-Segment Quarterly Data** (from JSON)
2. **Total Market Line** (CALCULATED: Sum of all segments per quarter)
3. **Yearly Aggregates** (CALCULATED: Sum Q1+Q2+Q3+Q4 per segment)

**Chart Display**:
- X-axis: Time periods (Q2-2020 to Q2-2025)
- Y-axis: Market Size (INR Crores)
- Lines: One line per segment + one Total Market line
- Toggle: Quarterly ↔ Yearly view

### Market Shares Chart
**Data Required**:
1. **Segment Market Size** (from JSON)
2. **Total Market Size** (CALCULATED: Sum of all segments)
3. **Market Share Percentage** (CALCULATED: segment_size / total_size × 100)

**Chart Display**:
- Pie chart showing percentage shares per segment
- Period dropdown (Q1-2020, Q2-2020, etc.)
- Toggle: Quarterly ↔ Yearly view

---

## 🗄️ Database Design

### Current Tables
- `market_size_growth`: Market size and growth data
- `market_subsegments`: Market segment data with shares

### Recommended Table Structure

#### Option A: Single Unified Table (RECOMMENDED)
```sql
CREATE TABLE market_data (
  id TEXT PRIMARY KEY,
  therapy_area TEXT NOT NULL,
  segment TEXT NOT NULL,
  year INTEGER NOT NULL,
  quarter TEXT, -- Q1, Q2, Q3, Q4, or NULL for yearly
  period TEXT NOT NULL, -- "Q1-2020", "2020", etc.
  period_type TEXT NOT NULL, -- "Quarter" or "Year"
  market_size NUMERIC NOT NULL, -- INR Crores
  market_share NUMERIC, -- Calculated percentage
  growth_rate NUMERIC, -- Year-over-year or quarter-over-quarter
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  uploaded_by TEXT,
  
  UNIQUE(therapy_area, segment, period)
);

CREATE INDEX idx_market_data_therapy ON market_data(therapy_area);
CREATE INDEX idx_market_data_period ON market_data(period_type, year);
```

**Advantages**:
- Single source of truth
- Easier to maintain and query
- Automatic yearly aggregation
- Simpler cascade updates when therapy area changes

#### Option B: Keep Current Two-Table Structure
**Challenges**:
- Need to maintain consistency between `market_size_growth` and `market_subsegments`
- More complex queries
- Duplicate therapy area references

**Recommendation**: Migrate to Option A or consolidate data into `market_subsegments` table

---

## 🔄 Data Flow Architecture

### Upload Process Flow

```
1. USER UPLOADS JSON
   ↓
2. VALIDATION
   - Valid JSON format?
   - Required fields present?
   - Therapy Area exists?
   - Year and Quarter valid?
   - Market size is numeric?
   ↓
3. DATA TRANSFORMATION
   - Strip __EMPTY fields
   - Normalize therapy area name
   - Create period string ("Q1-2020")
   - Determine period_type ("Quarter")
   ↓
4. CALCULATION ENGINE
   - Calculate Total Market per period
   - Calculate Market Share percentages
   - Calculate Yearly aggregates (sum Q1-Q4)
   - Calculate Growth rates
   ↓
5. DUPLICATE CHECK
   - Check if data exists for same therapy_area + segment + period
   - Options: Replace, Merge, Skip, Append
   ↓
6. DATABASE INSERT/UPDATE
   - Insert quarterly records
   - Insert calculated yearly records
   - Insert "Total Market" segment records
   ↓
7. SUCCESS CONFIRMATION
   - Show records inserted count
   - Display preview of data
   - Link to view in dashboard
```

---

## ⚙️ Key Features Implementation

### 1. File Upload & Validation

**Upload Interface**:
```
┌─────────────────────────────────────┐
│  Drag & Drop JSON File              │
│  or Click to Browse                 │
└─────────────────────────────────────┘

Therapy Area: [Dropdown: Auto-detect or Manual Select]
Upload Mode:  [Replace All / Append / Update Existing]

[Upload & Process Button]
```

**Validation Rules**:
- ✅ File must be valid JSON
- ✅ Must contain array of records
- ✅ Required fields: Year, Quarter, Therapy Area, Segment, INR Crores
- ✅ Therapy Area must exist in `therapy_areas` table
- ✅ Year must be 2000-2050
- ✅ Quarter must be Q1, Q2, Q3, Q4
- ✅ INR Crores must be numeric > 0
- ⚠️ Warning if therapy area doesn't match filename
- ⚠️ Warning if data already exists (offer replace/merge)

### 2. Data Preview & Confirmation

**Before Final Upload**:
```
┌────────────────────────────────────────────────┐
│ UPLOAD SUMMARY                                 │
│                                                │
│ Therapy Area: Cardiac/Cardiology               │
│ Total Records: 162                             │
│ Date Range: Q1-2020 to Q2-2025                │
│ Segments: 6                                    │
│                                                │
│ Breakdown:                                     │
│ - Quarterly Records: 132                       │
│ - Yearly Aggregates: 30 (will be calculated)  │
│ - Total Market Records: 27 (will be added)    │
│                                                │
│ Existing Data: 162 records found               │
│ Action: Replace All                            │
│                                                │
│ [Preview Data] [Cancel] [Confirm Upload]      │
└────────────────────────────────────────────────┘
```

### 3. Data Management Interface

**Table View** (after upload):
```
┌──────────────────────────────────────────────────────────────┐
│ Market Data for Cardiac/Cardiology                           │
│                                                              │
│ Filters:                                                     │
│ Segment: [All Segments ▾]  Year: [All Years ▾]              │
│ Period Type: [Quarterly ▾]  Search: [________]  [🔍]        │
│                                                              │
│ ┌──────┬────────┬──────────────┬─────────┬────────────┬────┐│
│ │Period│Segment │Market Size   │Share %  │Growth Rate │ ⚙️ ││
│ ├──────┼────────┼──────────────┼─────────┼────────────┼────┤│
│ │Q1-20 │Hyper...│1,554 Cr      │25.3%    │--          │[✏️]││
│ │Q1-20 │Lipid...│1,234 Cr      │20.1%    │--          │[✏️]││
│ │Q1-20 │Total   │6,145 Cr      │100%     │--          │[🔒]││
│ └──────┴────────┴──────────────┴─────────┴────────────┴────┘│
│                                                              │
│ [Export CSV] [Delete Selected] [Recalculate Aggregates]     │
└──────────────────────────────────────────────────────────────┘
```

**Edit Modal**:
```
┌─────────────────────────────────────┐
│ EDIT MARKET DATA RECORD             │
│                                     │
│ Period: Q1-2020 [LOCKED]            │
│ Segment: Hypertension & HF [LOCKED] │
│ Market Size: [1554] INR Crores      │
│                                     │
│ ⚠️ Editing will recalculate:        │
│ - Total Market for this period      │
│ - Market share percentages          │
│ - Yearly aggregate for 2020         │
│ - Growth rates                      │
│                                     │
│ [Cancel] [Save & Recalculate]       │
└─────────────────────────────────────┘
```

### 4. Therapy Area Integration

**Validation on Upload**:
```javascript
async function validateTherapyArea(therapyAreaName) {
  const existingAreas = await fetch('tables/therapy_areas?limit=100');
  const areas = await existingAreas.json();
  
  const match = areas.data.find(
    a => a.therapy_name.toLowerCase() === therapyAreaName.toLowerCase()
  );
  
  if (!match) {
    throw new Error(
      `Therapy Area "${therapyAreaName}" does not exist. ` +
      `Please create it first in Therapy Area Management.`
    );
  }
  
  return match.therapy_name; // Return normalized name
}
```

**Cascade Updates** (when therapy area renamed):
```javascript
// Already handled by TherapyAreaManager.cascadeUpdateTherapyAreaName()
// market_subsegments and market_size_growth tables are in the list
// of tables that get updated when therapy area name changes
```

**Cascade Deletions** (when therapy area deleted):
```javascript
// Already handled by TherapyAreaManager.cascadeDeleteTherapyAreaData()
// All market data for deleted therapy area is removed
```

### 5. Calculation Engine

**Yearly Aggregation**:
```javascript
function calculateYearlyAggregates(quarterlyData) {
  const yearlyData = {};
  
  quarterlyData.forEach(record => {
    const key = `${record.therapy_area}|${record.segment}|${record.year}`;
    
    if (!yearlyData[key]) {
      yearlyData[key] = {
        therapy_area: record.therapy_area,
        segment: record.segment,
        year: record.year,
        period: String(record.year),
        period_type: 'Year',
        market_size: 0
      };
    }
    
    yearlyData[key].market_size += parseFloat(record.market_size);
  });
  
  return Object.values(yearlyData);
}
```

**Total Market Calculation**:
```javascript
function calculateTotalMarket(segmentData) {
  const totals = {};
  
  segmentData.forEach(record => {
    const key = `${record.therapy_area}|${record.period}`;
    
    if (!totals[key]) {
      totals[key] = {
        therapy_area: record.therapy_area,
        segment: 'Total Market',
        year: record.year,
        quarter: record.quarter,
        period: record.period,
        period_type: record.period_type,
        market_size: 0
      };
    }
    
    totals[key].market_size += parseFloat(record.market_size);
  });
  
  return Object.values(totals);
}
```

**Market Share Calculation**:
```javascript
function calculateMarketShares(segmentData, totalMarketData) {
  const shares = [];
  
  segmentData.forEach(record => {
    const total = totalMarketData.find(
      t => t.therapy_area === record.therapy_area && 
           t.period === record.period
    );
    
    if (total && total.market_size > 0) {
      const share = (record.market_size / total.market_size) * 100;
      shares.push({
        ...record,
        market_share: share.toFixed(2)
      });
    }
  });
  
  return shares;
}
```

**Growth Rate Calculation**:
```javascript
function calculateGrowthRates(data) {
  // Sort by therapy area, segment, and period
  data.sort((a, b) => {
    if (a.therapy_area !== b.therapy_area) 
      return a.therapy_area.localeCompare(b.therapy_area);
    if (a.segment !== b.segment) 
      return a.segment.localeCompare(b.segment);
    return a.period.localeCompare(b.period);
  });
  
  for (let i = 1; i < data.length; i++) {
    const current = data[i];
    const previous = data[i - 1];
    
    // Check if same therapy area and segment
    if (current.therapy_area === previous.therapy_area &&
        current.segment === previous.segment) {
      
      const growthRate = ((current.market_size - previous.market_size) / 
                          previous.market_size) * 100;
      current.growth_rate = growthRate.toFixed(2);
    }
  }
  
  return data;
}
```

---

## 🚨 Critical Design Questions & Answers

### Q1: How to modify a record once uploaded?

**Answer**: 
1. **View/Edit Interface**: Provide table view with inline edit or edit modal
2. **Single Record Edit**: Allow editing market_size field only
3. **Recalculation Trigger**: On save, recalculate:
   - Total Market for that period
   - All market shares for that period
   - Yearly aggregate if quarterly data
   - Growth rates for affected segments
4. **Audit Trail**: Track who edited, when, and what changed

**Implementation**:
- Edit button per record
- Modal with editable market_size
- Warning about recalculation impact
- Confirmation before save
- Background recalculation after save

### Q2: How to ensure data is correctly assigned to valid/existing Therapy Area?

**Answer**:
1. **Pre-Upload Validation**: Check therapy area exists before processing
2. **Dropdown Override**: Allow admin to select therapy area manually if auto-detect fails
3. **Create-on-the-Fly Option**: Offer to create therapy area if it doesn't exist
4. **Normalization**: Use exact therapy area name from `therapy_areas` table

**Implementation**:
```javascript
// Validation step
const therapyAreaInFile = records[0]["Therapy Area"];
const existingAreas = await loadTherapyAreas();
const match = existingAreas.find(a => 
  a.therapy_name.toLowerCase() === therapyAreaInFile.toLowerCase()
);

if (!match) {
  showError(
    `Therapy Area "${therapyAreaInFile}" not found. ` +
    `Create it first or select existing area below.`
  );
  // Show dropdown to select existing therapy area
  // OR show "Create New Therapy Area" button
}
```

### Q3: How is the data pushed to the Production database?

**Answer**:
**Direct Push Model** (Current Architecture):
- Data uploaded via admin interface goes directly to production database
- No staging environment separation
- Immediate availability to users

**Implementation**:
```javascript
// Process and insert records
for (const record of processedRecords) {
  await fetch('tables/market_subsegments', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(record)
  });
}

// User dashboard queries same tables
// Data appears immediately after upload
```

**Future Enhancement** (Staging Model):
- Add `status` field: 'draft', 'pending_review', 'published'
- Admin reviews data before publishing
- Frontend only shows `status='published'` records

### Q4: What happens to data when Therapy Area is modified or deleted?

**Answer**:

**Scenario A: Therapy Area Name Modified**
- ✅ **ALREADY HANDLED** by `TherapyAreaManager.cascadeUpdateTherapyAreaName()`
- All records in `market_subsegments` and `market_size_growth` with old therapy area name are updated to new name
- Charts automatically show data under new therapy area name
- No data loss

**Scenario B: Therapy Area Deleted (Keep Data)**
- Data remains in database but orphaned
- Charts won't display orphaned data (no therapy area to select)
- Admin can reassign data manually or via bulk tool

**Scenario C: Therapy Area Deleted (Delete All Data)**
- ✅ **ALREADY HANDLED** by `TherapyAreaManager.cascadeDeleteTherapyAreaData()`
- All market data for that therapy area is permanently deleted
- Admin is warned with record counts before deletion

**No Additional Work Needed**: Market data tables are already included in therapy area cascade operations!

---

## 📋 Implementation Plan

### Phase 1: Data Processing Engine (Backend Logic)
**Files**: `js/market-data-processor.js`

**Functions**:
- `validateMarketDataJSON(jsonData)`
- `transformJSONToRecords(jsonData)`
- `calculateYearlyAggregates(quarterlyRecords)`
- `calculateTotalMarket(records)`
- `calculateMarketShares(records)`
- `calculateGrowthRates(records)`
- `detectDuplicates(records, existingData)`

**Deliverable**: Standalone module that can process JSON → database records

### Phase 2: Upload Interface (Frontend UI)
**Files**: `admin-dashboard.html` (update Market Data tab)

**Components**:
- File upload zone (drag & drop + browse)
- Therapy area selector/validator
- Upload mode selector (Replace / Append / Update)
- Progress indicator
- Preview modal
- Confirmation dialog

**Deliverable**: Complete upload UI integrated into admin dashboard

### Phase 3: Data Management Interface
**Files**: `market-data-manager.html` (new standalone page)

**Features**:
- Table view with filters (therapy area, segment, year, period type)
- Inline edit capability
- Bulk delete
- Export to CSV/JSON
- Recalculate aggregates button
- Statistics dashboard

**Deliverable**: Complete CRUD interface for market data

### Phase 4: Integration & Testing
- Integrate with existing therapy area management
- Test cascade updates/deletes
- Verify frontend charts display correctly
- Performance testing with large datasets
- User acceptance testing

### Phase 5: Documentation
- User guide for uploading market data
- Data format specification
- Troubleshooting guide
- API documentation

---

## 🎯 Success Criteria

1. ✅ Upload JSON file with market data
2. ✅ Auto-validate therapy area exists
3. ✅ Calculate yearly aggregates automatically
4. ✅ Calculate total market automatically
5. ✅ Calculate market shares automatically
6. ✅ Data appears in frontend charts immediately
7. ✅ Can edit individual records
8. ✅ Recalculation happens automatically on edit
9. ✅ Therapy area rename updates all market data
10. ✅ Therapy area delete removes/orphans market data appropriately
11. ✅ Handle duplicate data gracefully
12. ✅ Support multiple therapy areas
13. ✅ Export data for backup/analysis
14. ✅ Performance: Upload 500 records in <30 seconds

---

## 🚧 Technical Challenges & Solutions

### Challenge 1: Large File Processing
**Problem**: JSON files can be large (1000+ records)

**Solution**:
- Process in batches of 100 records
- Show progress bar
- Use web workers for JSON parsing (if needed)
- Stream processing for very large files

### Challenge 2: Data Consistency
**Problem**: Calculated fields must always be accurate

**Solution**:
- Transactional uploads (all or nothing)
- Automatic recalculation triggers
- Validation before insert
- Background job to verify consistency

### Challenge 3: Duplicate Handling
**Problem**: Same data uploaded multiple times

**Solution**:
- Unique constraint: `(therapy_area, segment, period)`
- Upload mode selection: Replace / Append / Skip
- Show diff of changes before applying
- Keep upload history/audit log

### Challenge 4: Performance
**Problem**: Calculating totals/shares for 1000+ records

**Solution**:
- Batch inserts (100 at a time)
- Background processing for calculations
- Index on therapy_area, period, segment
- Cache calculated aggregates

---

## 🔐 Security & Validation

### Input Validation
- ✅ File size limit: 10MB
- ✅ JSON format validation
- ✅ Schema validation (required fields)
- ✅ Data type validation (numbers, strings)
- ✅ Range validation (year, quarter, market size > 0)
- ✅ Therapy area exists check
- ✅ SQL injection prevention (use RESTful API)

### Access Control
- ✅ Only administrators can upload data
- ✅ Audit log of who uploaded what and when
- ✅ Version history of data changes

---

## 📊 Database Migration Strategy

### Option 1: Keep Current Structure (Minimal Changes)
**Pros**: No migration needed
**Cons**: Split data across multiple tables

**Tables**:
- `market_size_growth`: Quarterly/yearly market sizes
- `market_subsegments`: Segment shares

### Option 2: Consolidate to Single Table (RECOMMENDED)
**Pros**: Simpler queries, single source of truth
**Cons**: Requires data migration

**Migration Steps**:
1. Create new `market_data` table
2. Migrate data from existing tables
3. Update frontend to use new table
4. Deprecate old tables

**Recommendation**: Start with Option 1, migrate to Option 2 later if needed

---

## 📈 Future Enhancements

1. **Import from Excel** (in addition to JSON)
2. **Data Validation Rules** (custom business rules)
3. **Approval Workflow** (draft → review → publish)
4. **Data Versioning** (track changes over time)
5. **Bulk Edit** (edit multiple records at once)
6. **Data Quality Checks** (anomaly detection)
7. **Auto-Refresh from External Sources** (API integration)
8. **Forecasting** (predict future market sizes using ML)

---

## ✅ Ready to Implement

This analysis provides a complete blueprint for implementation. Next steps:

1. **Review & Approve** this implementation plan
2. **Implement Phase 1** (Data Processing Engine)
3. **Implement Phase 2** (Upload Interface)
4. **Test with sample files**
5. **Iterate based on feedback**

---

**Analysis Completed**: December 11, 2024  
**Estimated Implementation Time**: 8-12 hours  
**Complexity**: High  
**Priority**: High (Core Feature)
