# 📊 Benchmarks Feature - Implementation Analysis

**Date**: December 11, 2025  
**Status**: 🔍 **PLANNING PHASE**  
**Complexity**: HIGH  

---

## 🎯 Requirements Summary

### Core Requirements
1. ✅ Benchmarks aligned to **Therapy Areas** (like Market Data)
2. ✅ Multiple JSON files per therapy area (different schemas)
3. ✅ **7 vertical tabs** (Topics) to replace current 6
4. ✅ First 2 columns always: `Therapy Area` + `Topic`
5. ✅ Remaining columns vary by Topic
6. ✅ Frontend filters by selected Therapy Area
7. ✅ Admin upload & management (like Market Data system)

---

## 📋 Data Structure Analysis

### Common Structure (All Files)
```json
{
  "Therapy Area": "Cardiac/Cardiology",  // Column 1 - ALWAYS
  "Topic": "Market Overview",            // Column 2 - ALWAYS (maps to vertical tab)
  // ... Additional columns vary by Topic
}
```

### Topic → Vertical Tab Mapping

| Current Vertical Tab | New Vertical Tab | JSON Topic Value | Sample File |
|---------------------|------------------|------------------|-------------|
| Sales Force Benchmarks | **Field Force Productivity** | `"Field Force Productivity"` | Cardiology_Field_Force_Productivity.json |
| ~~KPIs & Targets~~ | **Field Force Coverage** | `"Field Force Coverage"` | Cardiology_Field_Force_Coverage.json |
| ~~Training & Capability~~ | **Other Field Force KPIs** | `"Other Field Force KPIs"` | Cardiology_Other_Field_Force_KPIs.json |
| Patient Support Programs | **Patient Support** | `"Patient Support"` | Cardiology_Patient_Support.json |
| Investment & ROI | **Investment and ROI** | `"Investment and ROI"` | Cardiology_Investment_ROI.json |
| Capability Gaps | **Capability Gap** | `"Capability Gap"` | Cardiology_Capability_Gaps.json |
| *(NEW)* | **Market Overview** | `"Market Overview"` | Cardiology_Market_Overview.json |

---

## 📊 Schema Variations by Topic

### 1. Market Overview
**Columns**: `Therapy Area`, `Topic`, `Metric`, `Value`

```json
{
  "Therapy Area": "Cardiac/Cardiology",
  "Topic": "Market Overview",
  "Metric": "CVD Deaths (% of total)",
  "Value": 0.281
}
```

**Schema**: Simple metric-value pairs  
**Display**: 2-column table (Metric | Value)  
**Record Count**: 11 metrics

---

### 2. Field Force Productivity
**Columns**: `Therapy Area`, `Topic`, `Role Type`, `Coverage Target`, `HCP Count`, `Calls per Day`, `Current (India)`, `Target (India)`, `Global Best Practice`

```json
{
  "Therapy Area": "Cardiac/Cardiology",
  "Topic": "Field Force Productivity",
  "Role Type": "Medical Representative",
  "Coverage Target": "Tier 3-4 HCPs",
  "HCP Count": "180-220",
  "Calls per Day": "7-9",
  "Current (India)": "8-10",
  "Target (India)": "7-9",
  "Global Best Practice": "5-6"
}
```

**Schema**: Role-based benchmarks with India vs Global comparison  
**Display**: 8-column table  
**Record Count**: 5 roles

---

### 3. Field Force Coverage
**Columns**: `Therapy Area`, `Topic`, `HCP Tier`, `Description`, `HCP Count`, `Coverage Priority`, `Call Frequency`, `Channel Mix`, `Revenue Contribution`

```json
{
  "Therapy Area": "Cardiac/Cardiology",
  "Topic": "Field Force Coverage",
  "HCP Tier": "Tier 1 - KOLs",
  "Description": "Top opinion leaders, institutional heads",
  "HCP Count": "150-200",
  "Coverage Priority": "100%",
  "Call Frequency": "Weekly",
  "Channel Mix": "MSL + KAM",
  "Revenue Contribution": "High influence"
}
```

**Schema**: HCP tiering with coverage strategy  
**Display**: 8-column table  
**Record Count**: 4 tiers

---

### 4. Other Field Force KPIs
**Columns**: `Therapy Area`, `Topic`, `Metric`, `Current (India)`, `Target (India)`, `Global Best Practice`, `Measurement Frequency`

```json
{
  "Therapy Area": "Cardiac/Cardiology",
  "Topic": "Other Field Force KPIs",
  "Metric": "Guideline Discussion Rate",
  "Current (India)": 0.25,
  "Target (India)": 0.6,
  "Global Best Practice": 0.8,
  "Measurement Frequency": "Monthly"
}
```

**Schema**: KPI metrics with benchmarks  
**Display**: 6-column table  
**Record Count**: 20+ KPIs

---

### 5. Patient Support
**Columns**: `Therapy Area`, `Topic`, `Metric`, `Current (India)`, `Target (India)`, `Global Best Practice`

```json
{
  "Therapy Area": "Cardiac/Cardiology",
  "Topic": "Patient Support",
  "Metric": "PSP Enrollment Rate (Pilot Phase)",
  "Current (India)": "N/A",
  "Target (India)": 0.35,
  "Global Best Practice": 0.55
}
```

**Schema**: Patient program metrics with benchmarks  
**Display**: 5-column table  
**Record Count**: 12 metrics

---

### 6. Investment and ROI
**Columns**: `Therapy Area`, `Topic`, `Metric`, `Year 1`, `Year 2`, `Year 3`, `3-Year Total`

```json
{
  "Therapy Area": "Cardiac/Cardiology",
  "Topic": "Investment and ROI",
  "Metric": "Technology & CRM",
  "Year 1": "0.60-0.80",
  "Year 2": "2.5-3.5",
  "Year 3": "1.5-2.0",
  "3-Year Total": "4.6-6.3"
}
```

**Schema**: Multi-year investment projection  
**Display**: 6-column table  
**Record Count**: 12+ investment categories

---

### 7. Capability Gap
**Columns**: `Therapy Area`, `Topic`, `Metric`, `Current State Gap`, `Expected Impact`, `Implementation Timeline`

```json
{
  "Therapy Area": "Cardiac/Cardiology",
  "Topic": "Capability Gap",
  "Metric": "HCP Segmentation & Targeting",
  "Current State Gap": "Limited data-driven segmentation",
  "Expected Impact": "18-25% productivity gain",
  "Implementation Timeline": "6-12 months"
}
```

**Schema**: Gap analysis with impact and timeline  
**Display**: 5-column table  
**Record Count**: 8 capability gaps

---

## 🏗️ Database Schema Design

### Option 1: Single Flexible Table (RECOMMENDED)
**Table Name**: `benchmarks`

**Fixed Fields**:
- `id` (UUID, primary key)
- `therapy_area` (text, indexed)
- `topic` (text, indexed)
- `gs_project_id` (system)
- `created_at` (timestamp)
- `updated_at` (timestamp)

**Dynamic Fields** (JSON object):
- `data` (JSON) - Stores all other columns as key-value pairs

**Example Record**:
```json
{
  "id": "uuid-123",
  "therapy_area": "Cardiac/Cardiology",
  "topic": "Market Overview",
  "data": {
    "Metric": "CVD Deaths (% of total)",
    "Value": 0.281
  },
  "created_at": 1702300000000,
  "updated_at": 1702300000000
}
```

**Advantages**:
- ✅ Handles variable schemas elegantly
- ✅ Simple upload process (any JSON structure works)
- ✅ Easy filtering by therapy_area + topic
- ✅ No schema changes needed per topic type

**Disadvantages**:
- ❌ Can't query individual data fields easily
- ❌ Frontend must parse JSON for display

---

### Option 2: Separate Table Per Topic
**Tables**: 
- `benchmarks_market_overview`
- `benchmarks_field_force_productivity`
- `benchmarks_field_force_coverage`
- etc. (7 tables total)

**Advantages**:
- ✅ Type-safe columns
- ✅ Easy SQL queries

**Disadvantages**:
- ❌ 7 separate tables to manage
- ❌ Complex upload logic (route to correct table)
- ❌ Admin management needs to handle all tables

---

### 🎯 DECISION: Option 1 (Single Flexible Table)

**Rationale**:
1. User explicitly stated columns vary by topic
2. Simpler admin upload (no routing logic)
3. Easier to add new topics in future
4. Frontend already handles dynamic table rendering
5. Filtering by (therapy_area, topic) is straightforward

---

## 🔧 Implementation Plan

### Phase 1: Database Schema
1. ✅ Create `benchmarks` table with flexible schema
   ```javascript
   TableSchemaUpdate({
     name: 'benchmarks',
     fields: [
       { name: 'id', type: 'text', description: 'Unique ID' },
       { name: 'therapy_area', type: 'text', description: 'Therapy Area' },
       { name: 'topic', type: 'text', description: 'Topic (vertical tab mapping)' },
       { name: 'data', type: 'rich_text', description: 'Dynamic data as JSON' }
     ]
   });
   ```

### Phase 2: Admin Upload System
1. ✅ Create benchmark JSON processor (similar to market data)
2. ✅ Validation:
   - Check for "Therapy Area" and "Topic" columns
   - Validate therapy area exists
   - Map Topic to known vertical tabs
3. ✅ Transform: Separate fixed fields from dynamic data
4. ✅ Upload: Batch insert to `benchmarks` table

### Phase 3: Admin Management
1. ✅ List view: Filter by therapy area + topic
2. ✅ Edit: Allow editing dynamic data fields
3. ✅ Delete: Remove records by therapy area / topic
4. ✅ CSV Export: Export filtered benchmarks

### Phase 4: Frontend Display
1. ✅ Update vertical tabs (7 new topics)
2. ✅ Load benchmarks filtered by:
   - Current therapy area
   - Selected vertical tab (topic)
3. ✅ Dynamic table rendering:
   - Extract column names from first record's `data` keys
   - Render table with variable columns
4. ✅ Handle data types (numbers, percentages, text, ranges)

### Phase 5: Integration
1. ✅ Update AppState to load benchmarks
2. ✅ Filter benchmarks by therapy area on change
3. ✅ Cache benchmarks data for performance

---

## 📊 Data Flow

```
JSON Files
    ↓
Admin Upload
    ↓
Validation (Therapy Area + Topic exist)
    ↓
Transformation:
  - Extract: therapy_area, topic
  - Package remaining fields as: data JSON
    ↓
Database Insert → benchmarks table
    ↓
Frontend Load → Filter by therapy_area
    ↓
Vertical Tab Click → Filter by topic
    ↓
Dynamic Table Render → Parse data JSON
    ↓
Display with variable columns
```

---

## 🎨 UI Changes Required

### Dashboard (dashboard.html)

#### Current Vertical Tabs:
```html
<button class="vertical-tab-btn active" data-subtab="sales-force">
    Sales Force Benchmarks
</button>
<button class="vertical-tab-btn" data-subtab="kpis-targets">
    KPIs & Targets
</button>
<button class="vertical-tab-btn" data-subtab="patient-support">
    Patient Support Programs
</button>
<button class="vertical-tab-btn" data-subtab="investment-roi">
    Investment & ROI
</button>
<button class="vertical-tab-btn" data-subtab="capability-gaps">
    Capability Gaps
</button>
<button class="vertical-tab-btn" data-subtab="training-capability">
    Training & Capability
</button>
```

#### NEW Vertical Tabs:
```html
<button class="vertical-tab-btn active" data-subtab="market-overview">
    Market Overview
</button>
<button class="vertical-tab-btn" data-subtab="field-force-productivity">
    Field Force Productivity
</button>
<button class="vertical-tab-btn" data-subtab="field-force-coverage">
    Field Force Coverage
</button>
<button class="vertical-tab-btn" data-subtab="other-field-force-kpis">
    Other Field Force KPIs
</button>
<button class="vertical-tab-btn" data-subtab="patient-support">
    Patient Support
</button>
<button class="vertical-tab-btn" data-subtab="investment-roi">
    Investment and ROI
</button>
<button class="vertical-tab-btn" data-subtab="capability-gap">
    Capability Gap
</button>
```

**Mapping**:
```javascript
const topicMapping = {
  'market-overview': 'Market Overview',
  'field-force-productivity': 'Field Force Productivity',
  'field-force-coverage': 'Field Force Coverage',
  'other-field-force-kpis': 'Other Field Force KPIs',
  'patient-support': 'Patient Support',
  'investment-roi': 'Investment and ROI',
  'capability-gap': 'Capability Gap'
};
```

---

## 🚨 Key Challenges & Solutions

### Challenge 1: Variable Column Count
**Problem**: Each topic has different number/types of columns  
**Solution**: Dynamic table generation based on first record's keys

### Challenge 2: Data Type Handling
**Problem**: Values can be numbers, percentages, text, ranges ("180-220")  
**Solution**: Smart detection and formatting in frontend

### Challenge 3: Multiple Files per Therapy Area
**Problem**: Unlike market data (single file), benchmarks have 7 files  
**Solution**: Allow multi-file upload or sequential uploads for same therapy

### Challenge 4: Topic Name Consistency
**Problem**: JSON "Topic" must exactly match expected values  
**Solution**: Validation with friendly error messages + mapping

### Challenge 5: Backward Compatibility
**Problem**: Existing benchmark data (if any) uses old structure  
**Solution**: Migration script or fresh start (clear old tables)

---

## ✅ Success Criteria

### Admin Side
- [ ] Upload JSON files for any topic
- [ ] Validation catches mismatched therapy areas
- [ ] Can view/edit/delete by therapy area + topic
- [ ] Export filtered benchmarks to CSV

### User Side
- [ ] 7 vertical tabs display correctly
- [ ] Clicking tab loads correct topic data
- [ ] Table columns match JSON structure
- [ ] Switching therapy areas updates benchmarks
- [ ] Empty state when no data exists

### Data Integrity
- [ ] No duplicate records (therapy_area + topic + metric)
- [ ] All records have therapy_area and topic
- [ ] Data JSON properly structured

---

## 📁 Files to Create/Modify

### New Files
1. `js/benchmark-processor.js` - Upload validation & transformation
2. `benchmark-data-manager.html` - Admin management interface
3. `BENCHMARKS_IMPLEMENTATION_GUIDE.md` - Complete guide

### Modified Files
1. `dashboard.html` - Update vertical tabs (7 new topics)
2. `admin-dashboard.html` - Add benchmark upload UI
3. `js/app.js` - Update benchmark loading logic
4. `js/data.js` - Add benchmark data methods
5. `css/style.css` - Styling for dynamic tables (if needed)

---

## 🎯 Next Steps

1. **Confirm Approach**: Verify single flexible table vs separate tables
2. **Create Database Schema**: Define `benchmarks` table
3. **Build Upload Processor**: Handle JSON validation & transformation
4. **Update Frontend**: Change vertical tabs + dynamic rendering
5. **Test with Sample Data**: Use provided Cardiology JSON files
6. **Documentation**: Create user guide

---

## ❓ Open Questions

1. **Unique Constraint**: Should (therapy_area + topic + metric) be unique?
   - Likely YES for most topics (avoid duplicates)
   
2. **Bulk Upload**: Upload all 7 files at once or one-by-one?
   - Suggest: One-by-one with clear topic indication
   
3. **Old Data**: What to do with existing `benchmarks` / `sales_force_benchmarks` tables?
   - Suggest: Migration or deprecation
   
4. **Edit Capability**: Should admin be able to edit individual records?
   - Suggest: YES (like market data manager)

---

## ✅ Status: READY FOR IMPLEMENTATION

This analysis provides a complete blueprint for implementing the Benchmarks feature. Once confirmed, implementation can proceed in phases with clear success criteria.

**Estimated Implementation Time**: 4-6 hours  
**Complexity**: HIGH (variable schemas, multiple files, dynamic rendering)  
**Risk**: MEDIUM (new flexible schema approach)
