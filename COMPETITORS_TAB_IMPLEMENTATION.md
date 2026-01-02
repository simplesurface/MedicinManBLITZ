# Competitors Tab Implementation

**Date**: December 12, 2025  
**Status**: ✅ Basic Structure Complete (Ready for Data Structure Definition)

## Overview

A new **Competitors** tab has been added to the Market Monitoring App frontend, positioned between the Benchmarks and HCP Database tabs. This tab is therapy-area-specific and will display competitor data relevant to the selected therapy area.

## Current Status

### ✅ Completed
1. **Frontend Tab Created**
   - New "Competitors" tab button added to navigation
   - Tab content area with empty state placeholder
   - Therapy area alignment (updates when user changes therapy)
   - Professional empty state design

2. **Backend Upload Interface**
   - New "Competitors" option in Admin Dashboard → Data Upload
   - Upload instructions placeholder
   - Alert system for setup guidance

3. **Database Table Setup Tool**
   - `setup-competitors-table.html` created
   - Flexible schema design (therapy_area, category, data, metadata)
   - Table creation and verification interface

4. **Integration**
   - Tab switching functionality works
   - Therapy area selection updates Competitors tab
   - Consistent with existing tabs (Reports, Benchmarks, HCP Database)

### ⏸️ Pending (To Be Implemented Later)
1. Data structure definition (based on business requirements)
2. Frontend data display/visualization
3. Upload processing logic
4. Data management interface
5. API integration for competitors data

---

## Implementation Details

### 1. Frontend Tab (dashboard.html)

#### Navigation Button
```html
<nav class="tabs">
    <button class="tab-btn active" data-tab="reports">Reports</button>
    <button class="tab-btn" data-tab="benchmarks">Benchmarks</button>
    <button class="tab-btn" data-tab="competitors">Competitors</button>
    <button class="tab-btn" data-tab="hcp">HCP Database</button>
    ...
</nav>
```

#### Tab Content
```html
<div id="competitorsTab" class="tab-content">
    <div class="tab-inner">
        <div class="competitors-container">
            <div class="empty-state">
                <i class="fas fa-chart-line fa-3x"></i>
                <h3>Competitors Coming Soon</h3>
                <p>Competitors data for <strong id="competitorsTherapyArea">Cardiac/Cardiology</strong> will be displayed here.</p>
                <p>Use the Admin Dashboard to upload and manage competitors data.</p>
            </div>
        </div>
    </div>
</div>
```

### 2. CSS Styling (css/style.css)

```css
/* Competitors Tab */
.competitors-container {
    min-height: 500px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.competitors-container .empty-state {
    text-align: center;
    max-width: 500px;
    padding: 40px;
}

.competitors-container .empty-state h3 {
    font-size: 20px;
    font-weight: 600;
    color: #2c2c2c;
    margin-bottom: 10px;
}

.competitors-container .empty-state p {
    font-size: 14px;
    line-height: 1.6;
}
```

### 3. JavaScript Integration (js/app.js)

#### Therapy Area Update
```javascript
// Select a therapy area
async selectTherapy(therapyName) {
    // ... existing code ...
    
    this.updateCompetitorsTab(therapyName); // NEW: Update Competitors tab
    
    // ... rest of code ...
}

// Update Competitors tab with current therapy area
updateCompetitorsTab(therapyName) {
    const competitorsTherapyEl = document.getElementById('competitorsTherapyArea');
    if (competitorsTherapyEl) {
        competitorsTherapyEl.textContent = therapyName;
    }
}
```

### 4. Admin Dashboard (admin-dashboard.html)

#### Upload Tab Button
```html
<div class="upload-tabs">
    <button class="upload-tab active" data-upload-type="market-data">Market Data</button>
    <button class="upload-tab" data-upload-type="hcp-data">HCP Locations</button>
    <button class="upload-tab" data-upload-type="benchmark-data">Benchmarks</button>
    <button class="upload-tab" data-upload-type="competitors-data">Competitors</button>
    <button class="upload-tab" data-upload-type="report-data">Reports</button>
</div>
```

#### Upload Instructions
```html
<div id="competitorsDataInstructions" class="upload-type-instructions" style="display: none;">
    <ul>
        <li>Upload JSON files containing competitors data for a therapy area</li>
        <li>File must contain: "Therapy Area" column</li>
        <li>Data structure can be customized based on requirements</li>
        <li>Existing competitors data for that therapy area will be replaced</li>
        <li>Maximum file size: 10MB per file</li>
    </ul>
    <p><strong>Note:</strong> Competitors data structure will be defined based on business requirements.</p>
</div>
```

### 5. Admin JavaScript (js/admin.js)

```javascript
async handleFileUpload(files) {
    // ... existing code ...
    
    } else if (uploadType === 'competitors-data') {
        // Handle Competitors Data upload (JSON files)
        alert(`Competitors data upload is ready!\n\nPlease note:\n- First run setup-competitors-table.html to create the database table\n- Data structure is flexible and can be customized\n- Full upload implementation coming soon\n\nFor now, you can use the Competitors tab in the frontend to see the placeholder.`);
    } else {
        // Other upload types...
    }
}
```

### 6. Database Table Setup (setup-competitors-table.html)

#### Table Schema
```javascript
{
    name: 'competitors',
    fields: [
        {
            name: 'id',
            type: 'text',
            description: 'Unique identifier (auto-generated)'
        },
        {
            name: 'therapy_area',
            type: 'text',
            description: 'Therapy area this competitors data belongs to'
        },
        {
            name: 'category',
            type: 'text',
            description: 'Category or type of competitors (e.g., performance, trends, forecasts)'
        },
        {
            name: 'data',
            type: 'text',
            description: 'JSON object containing the competitors data (flexible structure)'
        },
        {
            name: 'metadata',
            type: 'text',
            description: 'Optional JSON metadata for tags, labels, or additional info'
        }
    ]
}
```

---

## User Experience

### Frontend User Flow

1. **Access Competitors Tab**
   - User clicks "Competitors" tab in main navigation
   - Empty state is displayed with therapy area name

2. **Change Therapy Area**
   - User selects different therapy from dropdown
   - Competitors tab updates to show new therapy name
   - Ready for when data is available

3. **Future: View Competitors Data**
   - Once data is uploaded, tab will display competitors
   - Visualizations, charts, tables based on data structure

### Admin User Flow

1. **Setup Database Table** (One-time)
   - Admin opens `setup-competitors-table.html`
   - Clicks "Create Competitors Table"
   - Table is created in database

2. **Upload Competitors Data** (When Ready)
   - Admin goes to Admin Dashboard → Data Upload
   - Selects "Competitors" tab
   - Uploads JSON file(s) with competitors data
   - System validates and stores data

3. **Manage Competitors Data** (Future)
   - View uploaded competitors by therapy area
   - Edit/delete records
   - Export data

---

## Flexible Design

### Why Flexible?

The Competitors tab is intentionally designed with a **flexible structure** because:

1. **Unknown Requirements**: The exact data structure hasn't been defined yet
2. **Easy Customization**: Can adapt to any competitors data format
3. **Future-Proof**: Won't need major refactoring when requirements are clear
4. **Minimal Changes**: Only need to update display logic, not core structure

### Current Schema Benefits

The `competitors` table schema supports:
- **therapy_area**: Links to specific therapy (required for filtering)
- **category**: Organizes different types of competitors (e.g., "Sales Performance", "Market Trends")
- **data**: Stores any JSON structure (complete flexibility)
- **metadata**: Optional tags, labels, timestamps, or other info

### Example Data Structures

Once requirements are defined, the data field can contain:

#### Example 1: Sales Competitors
```json
{
  "therapy_area": "Cardiac/Cardiology",
  "category": "Sales Performance",
  "data": {
    "quarter": "Q2-2025",
    "total_sales": 1250000,
    "growth_rate": 15.5,
    "top_products": [
      {"name": "Product A", "sales": 500000},
      {"name": "Product B", "sales": 350000}
    ]
  }
}
```

#### Example 2: Market Trends
```json
{
  "therapy_area": "Cardiac/Cardiology",
  "category": "Market Trends",
  "data": {
    "year": 2025,
    "market_size": 5000,
    "growth_forecast": 8.2,
    "key_drivers": ["Aging Population", "New Treatments"]
  }
}
```

---

## Next Steps (When Requirements Are Defined)

### Phase 1: Define Data Structure
- [ ] Determine what competitors to display
- [ ] Define data schema for each category
- [ ] Create sample data files

### Phase 2: Implement Upload Logic
- [ ] Create competitors data processor (similar to `MarketDataProcessor`, `BenchmarkProcessor`)
- [ ] Add validation for required fields
- [ ] Implement database upload

### Phase 3: Build Frontend Display
- [ ] Design visualization layout (charts, tables, KPIs)
- [ ] Implement data fetching from API
- [ ] Create dynamic rendering based on category
- [ ] Add filtering, sorting, export features

### Phase 4: Admin Management
- [ ] Create `competitors-data-manager.html` (similar to market-data-manager.html)
- [ ] Add view, filter, edit, delete functionality
- [ ] Implement bulk operations

---

## Files Modified/Created

### Created Files
1. **setup-competitors-table.html** - Database table setup tool
2. **ANALYTICS_TAB_IMPLEMENTATION.md** - This documentation

### Modified Files
1. **dashboard.html**
   - Added Competitors tab button
   - Added Competitors tab content with empty state

2. **css/style.css**
   - Added `.competitors-container` styles
   - Added `.empty-state` styles

3. **js/app.js**
   - Added `updateCompetitorsTab()` function
   - Updated `selectTherapy()` to call competitors update

4. **admin-dashboard.html**
   - Added Competitors upload tab button
   - Added competitors upload instructions

5. **js/admin.js**
   - Added competitors upload handling (placeholder alert)

---

## Testing Checklist

### Frontend Testing
- [ ] Competitors tab is visible in navigation
- [ ] Tab is positioned between Benchmarks and HCP Database
- [ ] Clicking Competitors tab shows empty state
- [ ] Empty state displays therapy area name
- [ ] Changing therapy area updates Competitors tab
- [ ] Tab switching works smoothly

### Admin Testing
- [ ] Competitors option visible in Data Upload
- [ ] Clicking Competitors tab shows instructions
- [ ] Upload attempt shows setup guidance alert
- [ ] Instructions are clear and helpful

### Database Setup Testing
- [ ] Open `setup-competitors-table.html` in browser
- [ ] Click "Check if Table Exists" - should show not found
- [ ] Click "Create Competitors Table" - should succeed
- [ ] Click "Check if Table Exists" again - should show exists

---

## Design Principles

### 1. **Consistency**
- Follows same pattern as Reports, Benchmarks, HCP Database tabs
- Uses existing CSS classes and styles
- Maintains therapy area alignment

### 2. **User-Friendly**
- Clear empty state with guidance
- Shows current therapy area context
- Professional appearance

### 3. **Maintainability**
- Minimal code changes required
- Well-documented structure
- Easy to extend when requirements are known

### 4. **Flexibility**
- Database schema supports any data structure
- Easy to customize display logic
- No hardcoded assumptions about data

---

## API Endpoints (When Implemented)

Future API calls will likely include:

```javascript
// Get competitors for a therapy area
GET tables/competitors?therapy_area=Cardiac/Cardiology

// Get competitors by category
GET tables/competitors?therapy_area=Cardiac/Cardiology&category=Sales Performance

// Create competitors record
POST tables/competitors
Body: { therapy_area, category, data, metadata }

// Update competitors record
PUT tables/competitors/{id}

// Delete competitors record
DELETE tables/competitors/{id}
```

---

## Summary

✅ **Basic Structure Complete**: The Competitors tab is now integrated into the application with:
- Frontend tab with empty state
- Therapy area alignment
- Admin upload interface placeholder
- Database table setup tool
- Clear documentation

⏸️ **Ready for Next Phase**: When competitors data requirements are defined, implementation can proceed quickly with:
- Data structure definition
- Upload processing
- Frontend visualization
- Admin management

**Status**: Production-ready placeholder, awaiting data structure requirements. 🚀
