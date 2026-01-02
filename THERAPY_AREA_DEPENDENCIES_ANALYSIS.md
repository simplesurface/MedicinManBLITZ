# Therapy Area Dependencies Analysis

## Executive Summary
Therapy Area is the **PRIMARY FILTER** for the entire Market Monitoring application. Every data entity, view, and chart is filtered/pivoted by therapy area. This document maps all dependencies before implementing the Therapy Area Management modal.

---

## 🗄️ Database Dependencies

### 1. **Primary Table: `therapy_areas`**
- **Schema**: `id` (text), `therapy_name` (text)
- **Purpose**: Master list of all therapy areas
- **Current Data**: Cardiac/Cardiology (and potentially others)

### 2. **Direct Foreign Key References**

#### `report_therapy_areas` (Junction Table)
- **Purpose**: Many-to-many relationship between reports and therapy areas
- **Fields**: `id`, `report_id`, `therapy_area_id`, `created_at`
- **Impact**: When a therapy area is added, reports can be assigned to it
- **Impact**: When a therapy area is deleted, all associations must be removed

### 3. **Indirect References (therapy_area field)**

The following tables have a `therapy_area` field (string) that matches `therapy_areas.therapy_name`:

#### Market Data Tables:
- **`market_size_growth`**: Market size and growth data per therapy area
  - Fields: `id`, `therapy_area`, `period`, `market_size`, `growth_rate`, `period_type`
  - Impact: Data uploaded via Market Data JSON files

- **`market_subsegments`**: Market subsegments and shares
  - Fields: `id`, `therapy_area`, `subsegment`, `period`, `market_size`, `period_type`
  - Impact: Drives Market Shares chart in Market Snapshot

- **`market_shares`**: Company market share data
  - Fields: `id`, `therapy_area`, `period`, `company_name`, `market_share`, `period_type`
  - Impact: Drives Market Shares chart (alternative data structure)

#### Benchmarks Tables:
- **`benchmarks`**: General benchmark metrics
  - Fields: `id`, `therapy_area`, `metric_name`, `metric_value`, `metric_unit`, `category`, `last_updated`
  
- **`benchmark_tables`**: Structured benchmark data tables
  - Fields: `id`, `therapy_area`, `subcategory`, `table_data`, `last_updated`, `display_order`

- **`sales_force_benchmarks`**: Sales force coverage metrics
  - Fields: `id`, `therapy_area`, `role_type`, `coverage_target`, `hcp_count`, `calls_per_day`, `current_india`, `target_india`, `global_best_practice`, `last_updated`, `display_order`

- **`hcp_segmentation`**: HCP tier segmentation strategy
  - Fields: `id`, `therapy_area`, `tier`, `description`, `hcp_count`, `coverage_priority`, `call_frequency`, `channel_mix`, `revenue_contribution`, `last_updated`, `display_order`

#### HCP Database:
- **`hcp_locations`**: Healthcare provider facilities
  - Fields: `id`, `therapy_area`, `facility_name`, `facility_type`, `address`, `city`, `state`, `region`, `latitude`, `longitude`, `contact`, `specialties`, `hcp_count`
  - Impact: HCP map and location list filtered by therapy area

---

## 🎯 Frontend Impact Analysis

### 1. **User Dashboard (`dashboard.html`)**

#### A. Therapy Area Selector (Header)
- **Location**: Top-left header dropdown
- **Functionality**: Search and select therapy area
- **Data Source**: `API.getTherapyAreas()` → `tables/therapy_areas`
- **State Management**: `AppState.currentTherapyArea`
- **Impact**: Changes current context for all views

#### B. Market Snapshot (Left Sidebar)
- **Market Size Chart**: Filtered by `currentTherapyArea`
  - Data: `market_size_growth` table
  - Toggle: Quarterly ↔ Yearly
- **Market Shares Chart**: Filtered by `currentTherapyArea`
  - Data: `market_subsegments` or `market_shares` table
  - Dropdown: Period selection (Q1-2024, 2022, etc.)

#### C. Reports Tab
- **Filtering**: Shows only reports assigned to current therapy area
- **Data Source**: `reports` JOIN `report_therapy_areas`
- **Assignment**: Via Admin Dashboard → Reports Management

#### D. Benchmarks Tab
- **Sub-tabs**:
  1. **Commercial Performance**: From `benchmarks` table
  2. **Benchmark Tables**: From `benchmark_tables` table
  3. **Sales Force Benchmarks**: From `sales_force_benchmarks` and `hcp_segmentation` tables
- **All filtered by**: `currentTherapyArea`

#### E. HCP Database Tab
- **Map Markers**: Filtered by `currentTherapyArea`
- **Location List**: Filtered by `currentTherapyArea`
- **Data Source**: `hcp_locations` table

### 2. **Admin Dashboard (`admin-dashboard.html`)**

#### A. Data Upload Section
- **Market Data Upload**: Assigns uploaded data to selected therapy area
- **Impact**: Creates records in `market_size_growth` and `market_subsegments`

#### B. Reports Management
- **Therapy Area Assignment**: Checkboxes to assign reports to therapy areas
- **Data Source**: `therapy_areas` table populates checkboxes
- **Junction Table**: Creates/deletes records in `report_therapy_areas`

#### C. Data Management
- **Admin Data Management Tool**: Allows filtering/deleting by therapy area
- **Dropdown**: Populated from `therapy_areas` table

---

## 🔧 Implementation Requirements

### 1. **Therapy Area CRUD Operations**

#### **CREATE (Add New Therapy Area)**
```
Input: Therapy Area Name (e.g., "Oncology", "Diabetes")
Process:
  1. Validate: No duplicates, non-empty
  2. Insert into `therapy_areas` table
  3. Refresh dropdowns across application
Output: New therapy area appears in:
  - User dashboard therapy area selector
  - Admin reports management checkboxes
  - Admin data management filters
```

#### **READ (View All Therapy Areas)**
```
Process: Fetch all from `therapy_areas` table
Display: Table with id, name, created date, record counts
```

#### **UPDATE (Edit Therapy Area Name)**
```
Input: New therapy area name
Process:
  1. Validate: No duplicates, non-empty
  2. Update `therapy_areas.therapy_name`
  3. Update all related tables' `therapy_area` field (CASCADE UPDATE)
     - market_size_growth
     - market_subsegments
     - market_shares
     - benchmarks
     - benchmark_tables
     - sales_force_benchmarks
     - hcp_segmentation
     - hcp_locations
  4. Refresh all dropdowns
Output: Name updated across entire system
```

#### **DELETE (Remove Therapy Area)**
```
Input: Therapy area ID
Process:
  1. Warn: Show counts of dependent records
  2. Confirm: User must acknowledge data loss
  3. Delete from `report_therapy_areas` (junction table)
  4. OPTIONAL: Delete or orphan dependent records
     - Option A: Delete all records (destructive)
     - Option B: Keep records but mark as "Unassigned" (safer)
  5. Delete from `therapy_areas`
  6. Refresh all dropdowns
Output: Therapy area removed from system
```

### 2. **Cascade Update Logic**

When a therapy area name is changed, the following tables must be updated:

```javascript
async function cascadeUpdateTherapyAreaName(oldName, newName) {
  const tables = [
    'market_size_growth',
    'market_subsegments',
    'market_shares',
    'benchmarks',
    'benchmark_tables',
    'sales_force_benchmarks',
    'hcp_segmentation',
    'hcp_locations'
  ];
  
  for (const table of tables) {
    // Fetch all records with oldName
    // Update each record's therapy_area field to newName
  }
}
```

### 3. **Validation Rules**

- **Name**: 3-100 characters, alphanumeric + spaces + slashes
- **Uniqueness**: Case-insensitive duplicate check
- **Reserved Names**: Cannot use "All", "None", "Unassigned"
- **Delete Check**: Cannot delete if last therapy area

---

## 🚨 Critical Considerations

### 1. **Data Integrity**
- Therapy area name changes MUST cascade to all dependent tables
- Deleting a therapy area with data should warn about data loss
- Consider soft delete (is_active flag) vs hard delete

### 2. **Performance**
- Cascade updates may be slow for large datasets
- Consider batch operations with progress indicators
- Update dropdowns asynchronously to prevent UI blocking

### 3. **User Experience**
- Clear visual feedback during operations
- Show dependent record counts before deletion
- Confirm destructive operations multiple times
- Refresh UI components automatically after changes

### 4. **Backward Compatibility**
- Existing reports/data must remain functional
- Therapy area selector should handle missing/orphaned data gracefully

---

## 📋 Implementation Checklist

- [ ] Create Therapy Area Management Modal UI
  - [ ] Add new therapy area form
  - [ ] Edit therapy area form
  - [ ] Delete therapy area with confirmation
  - [ ] List view with statistics

- [ ] Implement CRUD API Calls
  - [ ] Create: POST to `tables/therapy_areas`
  - [ ] Read: GET from `tables/therapy_areas`
  - [ ] Update: PUT to `tables/therapy_areas/{id}` + cascade
  - [ ] Delete: DELETE from `tables/therapy_areas/{id}` + cleanup

- [ ] Implement Cascade Logic
  - [ ] cascadeUpdateTherapyAreaName()
  - [ ] cascadeDeleteTherapyArea()
  - [ ] Progress tracking for large updates

- [ ] Update Admin Dashboard
  - [ ] Add "Manage Therapy Areas" button
  - [ ] Integrate modal into admin-dashboard.html
  - [ ] Refresh dropdowns after changes

- [ ] Update User Dashboard
  - [ ] Auto-refresh therapy area dropdown
  - [ ] Handle therapy area changes gracefully

- [ ] Testing
  - [ ] Test add new therapy area
  - [ ] Test edit therapy area name (cascade)
  - [ ] Test delete therapy area (with/without data)
  - [ ] Test dropdown refresh across views
  - [ ] Test data integrity after operations

- [ ] Documentation
  - [ ] User guide for therapy area management
  - [ ] Admin guide with best practices
  - [ ] Technical documentation for developers

---

## 🎯 Recommended Implementation Approach

1. **Phase 1: Read-Only View** ✅
   - Display existing therapy areas with statistics
   - Show dependent record counts

2. **Phase 2: Create Functionality** ✅
   - Add new therapy area form
   - Validation and error handling

3. **Phase 3: Update Functionality** ✅
   - Edit therapy area name
   - Cascade updates to all dependent tables

4. **Phase 4: Delete Functionality** ✅
   - Delete with warnings and confirmations
   - Clean up junction tables

5. **Phase 5: Integration & Testing** ✅
   - Integrate into admin dashboard
   - End-to-end testing
   - Documentation

---

## 📝 Notes

- Therapy area is stored as **text string** in most tables (not foreign key ID)
- This means cascade updates require iterating through all records
- Consider adding indexes on `therapy_area` fields for performance
- Future enhancement: Migrate to proper foreign key relationships

---

**Last Updated**: December 11, 2024  
**Status**: Analysis Complete - Ready for Implementation
