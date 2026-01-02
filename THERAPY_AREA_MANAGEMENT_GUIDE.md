# Therapy Area Management Guide

## 📚 Table of Contents
1. [Overview](#overview)
2. [Accessing the Tool](#accessing-the-tool)
3. [Understanding Therapy Areas](#understanding-therapy-areas)
4. [Adding New Therapy Areas](#adding-new-therapy-areas)
5. [Editing Therapy Areas](#editing-therapy-areas)
6. [Deleting Therapy Areas](#deleting-therapy-areas)
7. [Best Practices](#best-practices)
8. [Troubleshooting](#troubleshooting)
9. [Technical Details](#technical-details)

---

## Overview

The **Therapy Area Management Tool** is a comprehensive admin interface for managing therapy areas across the Market Monitoring platform. Therapy areas are the **primary organizational structure** that filters and organizes all data in the system.

### Key Features
- ✅ **Create** new therapy areas to expand platform coverage
- ✅ **Edit** therapy area names with automatic cascade updates
- ✅ **Delete** therapy areas with optional data cleanup
- ✅ **View statistics** showing dependent record counts
- ✅ **Real-time validation** to prevent errors
- ✅ **Progress tracking** for long operations

---

## Accessing the Tool

### From Admin Dashboard

There are **three ways** to access the Therapy Area Management Tool:

#### Option 1: Quick Actions (Recommended)
1. Log in as Administrator
2. Go to **Admin Dashboard**
3. In the **Quick Actions** section, click **"Manage Therapy Areas"**

#### Option 2: Therapy Areas Section
1. Go to **Admin Dashboard**
2. Click **"Therapy Areas"** in the left sidebar
3. Click the large **"Open Therapy Area Manager"** button

#### Option 3: Sidebar Link
1. Go to **Admin Dashboard**
2. Scroll down in the left sidebar to the divider
3. Click **"Advanced Therapy Areas"**

### Direct URL
You can also bookmark: `therapy-area-modal.html`

---

## Understanding Therapy Areas

### What is a Therapy Area?

A **Therapy Area** is a medical/pharmaceutical category that serves as the **main filter** for all data in the Market Monitoring platform.

**Examples:**
- Cardiac/Cardiology
- Oncology
- Diabetes
- Respiratory
- Neurology
- Gastroenterology

### Where Therapy Areas Are Used

Therapy areas filter data across **every part of the platform**:

#### 1. User Dashboard
- **Therapy Area Dropdown** (top-left header): Users select which therapy area to view
- **All views update** based on the selected therapy area

#### 2. Market Snapshot (Left Sidebar)
- **Market Size Chart**: Shows growth data for selected therapy area
- **Market Shares Chart**: Displays segment/company shares for selected therapy area
- **Data Source Tables**: `market_size_growth`, `market_subsegments`, `market_shares`

#### 3. Reports Tab
- **Filtered Reports**: Only reports assigned to the current therapy area are shown
- **Assignment**: Done via Admin Dashboard → Reports Management
- **Data Source Table**: `report_therapy_areas` (junction table)

#### 4. Benchmarks Tab
- **Commercial Performance**: Benchmark metrics filtered by therapy area
- **Benchmark Tables**: Strategic data tables per therapy area
- **Sales Force Benchmarks**: Role-based coverage metrics per therapy area
- **Data Source Tables**: `benchmarks`, `benchmark_tables`, `sales_force_benchmarks`, `hcp_segmentation`

#### 5. HCP Database Tab
- **Map Markers**: Healthcare facilities filtered by therapy area
- **Location List**: Searchable list filtered by therapy area
- **Data Source Table**: `hcp_locations`

### Database Impact

When you add, edit, or delete a therapy area, the following tables are affected:

| Table | Description | Impact |
|-------|-------------|--------|
| `therapy_areas` | Master therapy area list | Direct CRUD operations |
| `report_therapy_areas` | Report-therapy area associations | Assignments updated |
| `market_size_growth` | Market size and growth data | Filtered by `therapy_area` field |
| `market_subsegments` | Market segment data | Filtered by `therapy_area` field |
| `market_shares` | Company market share data | Filtered by `therapy_area` field |
| `benchmarks` | General benchmarks | Filtered by `therapy_area` field |
| `benchmark_tables` | Structured benchmark data | Filtered by `therapy_area` field |
| `sales_force_benchmarks` | Sales force metrics | Filtered by `therapy_area` field |
| `hcp_segmentation` | HCP tier strategy | Filtered by `therapy_area` field |
| `hcp_locations` | Healthcare facilities | Filtered by `therapy_area` field |

**Total Tables Affected: 10**

---

## Adding New Therapy Areas

### Step-by-Step Instructions

1. **Open the Tool**: Click "Manage Therapy Areas" from Admin Dashboard Quick Actions

2. **Click "Add New Therapy Area"**: Large blue button at the top

3. **Enter Therapy Area Name**:
   - Type the name (e.g., "Oncology", "Diabetes & Endocrinology")
   - Must be 3-100 characters
   - Can contain: Letters, numbers, spaces, slashes (/), hyphens (-), ampersands (&)
   - Cannot use reserved names: "All", "None", "Unassigned"

4. **Review the Warning**:
   - Yellow info box explains the impact
   - New therapy area will appear in all dropdowns

5. **Click "Save Therapy Area"**

6. **Success!**
   - Green success message appears
   - New therapy area is now available across the platform
   - Users can select it from the dashboard dropdown

### What Happens After Adding?

✅ **Immediate Effects:**
- Therapy area added to `therapy_areas` table
- Appears in User Dashboard therapy area dropdown
- Available for report assignment in Admin Reports Management
- Available for data filtering in Admin Data Management Tool
- Can be assigned to new data uploads (Market Data, HCP Locations, etc.)

✅ **No Data Yet:**
- Newly created therapy areas have **0 records**
- You must upload data or assign reports separately
- Use Admin Dashboard → Data Upload to add market data
- Use Admin Dashboard → Reports to assign reports

### Example Use Case

**Scenario**: Your organization wants to expand into the Diabetes market.

**Steps**:
1. Add new therapy area: "Diabetes & Endocrinology"
2. Upload market data: Use Market Data uploader with JSON file
3. Add HCP locations: Use HCP Locations section to add diabetes-focused facilities
4. Assign reports: Tag existing diabetes reports to this therapy area
5. Configure benchmarks: Add sales force and performance benchmarks
6. **Done!** Users can now select "Diabetes & Endocrinology" from the dropdown

---

## Editing Therapy Areas

### Why Edit?

Common reasons to edit therapy area names:
- **Rebrand**: Change "Cardiology" to "Cardiac/Cardiology"
- **Expand Scope**: Change "Oncology" to "Oncology & Hematology"
- **Fix Typos**: Correct spelling errors
- **Standardize**: Align with corporate naming conventions

### ⚠️ Critical Warning

**Editing a therapy area name triggers CASCADE UPDATES across all data tables!**

This means:
- All records in 8 data tables will be updated
- Can take several minutes for large datasets
- Progress bar shows real-time updates
- **Cannot be undone** (except by editing back)

### Step-by-Step Instructions

1. **Open the Tool**: Access Therapy Area Manager

2. **Find the Therapy Area**: Scroll to the therapy area you want to edit

3. **Click the Edit Button** (blue button with pencil icon)

4. **Modify the Name**:
   - Update the name in the text field
   - Same validation rules apply
   - Cannot use a name that already exists

5. **Review the Impact**:
   - Look at "Total Records" count
   - This is how many records will be updated

6. **Click "Save Therapy Area"**

7. **Wait for Cascade Update**:
   - Progress modal appears
   - Shows percentage complete
   - Updates all dependent tables automatically

8. **Success!**
   - All data now uses the new name
   - Dropdowns automatically updated
   - No manual fixes needed

### What Gets Updated?

When you rename "Cardiac/Cardiology" → "Cardiovascular Medicine":

```javascript
Tables Updated:
✅ therapy_areas.therapy_name = "Cardiovascular Medicine"
✅ All records in market_size_growth where therapy_area = "Cardiac/Cardiology"
✅ All records in market_subsegments where therapy_area = "Cardiac/Cardiology"
✅ All records in market_shares where therapy_area = "Cardiac/Cardiology"
✅ All records in benchmarks where therapy_area = "Cardiac/Cardiology"
✅ All records in benchmark_tables where therapy_area = "Cardiac/Cardiology"
✅ All records in sales_force_benchmarks where therapy_area = "Cardiac/Cardiology"
✅ All records in hcp_segmentation where therapy_area = "Cardiac/Cardiology"
✅ All records in hcp_locations where therapy_area = "Cardiac/Cardiology"
```

### Performance Considerations

- **Small datasets** (<500 records): Instant update
- **Medium datasets** (500-2000 records): 30-60 seconds
- **Large datasets** (2000+ records): 1-5 minutes

**Progress bar** shows real-time updates so you can monitor progress.

---

## Deleting Therapy Areas

### ⚠️ EXTREME CAUTION REQUIRED

Deleting a therapy area is a **destructive operation** that can:
- Remove the therapy area from all dropdowns
- Orphan or delete thousands of data records
- Make reports inaccessible to users
- **Cannot be easily undone**

### When to Delete

Only delete therapy areas when:
- ✅ Created by mistake (immediately after creation)
- ✅ Discontinued therapy area with no active users
- ✅ Consolidating duplicate therapy areas
- ✅ Platform cleanup/reorganization

### Two Deletion Options

#### Option 1: Delete Therapy Area Only (Default)
- Deletes the therapy area from `therapy_areas` table
- Removes report associations from `report_therapy_areas`
- **Keeps all data records** (market data, benchmarks, HCP locations)
- Data becomes "orphaned" but remains in database
- **Use when**: Data might be reassigned later

#### Option 2: Delete Therapy Area + All Data
- Deletes the therapy area from `therapy_areas` table
- Removes report associations
- **DELETES ALL ASSOCIATED DATA** from all 8 data tables
- **Permanent and irreversible**
- **Use when**: Complete cleanup required

### Step-by-Step Instructions

1. **Open the Tool**: Access Therapy Area Manager

2. **Find the Therapy Area**: Scroll to the therapy area

3. **Review Statistics**:
   - Look at "Total Records" count
   - Expand "View detailed breakdown" to see per-table counts
   - **Consider the impact carefully**

4. **Click the Delete Button** (red button with trash icon)

5. **Review the Delete Modal**:
   - Shows therapy area name
   - Lists all associated records by table
   - **Red warning box** highlights data loss

6. **Choose Deletion Option**:
   - ☐ **Unchecked** (default): Keep data, delete therapy area only
   - ☑ **Checked**: Delete therapy area AND all associated data

7. **Confirm Understanding**:
   - ☑ Check "I understand this action is permanent"
   - Cannot proceed without this

8. **Click "Delete Therapy Area"**

9. **Wait for Deletion**:
   - Progress modal shows deletion progress
   - All tables are processed

10. **Success!**
    - Therapy area removed from all dropdowns
    - Data deleted or orphaned based on your choice

### Example Deletion Scenarios

#### Scenario A: Accidental Creation
```
Therapy Area: "Test Therapy Area"
Total Records: 0
Action: Delete (no data to lose)
Result: Clean deletion, no impact
```

#### Scenario B: Discontinued Product Line
```
Therapy Area: "Legacy Cardiology Products"
Total Records: 1,245
Action: Delete therapy area only, keep data
Result: Data preserved for historical analysis
```

#### Scenario C: Complete Cleanup
```
Therapy Area: "Outdated Oncology Data"
Total Records: 3,892
Action: Delete therapy area + all data
Result: Complete removal from platform
```

---

## Best Practices

### ✅ Do's

1. **Plan Ahead**
   - Decide on naming conventions before adding therapy areas
   - Use consistent formats (e.g., "Therapy & Subtherapy")

2. **Test First**
   - Add a test therapy area to understand the workflow
   - Upload sample data before real data

3. **Communicate Changes**
   - Notify users before renaming therapy areas
   - Update documentation when therapy areas change

4. **Review Statistics**
   - Always check "Total Records" before editing/deleting
   - Expand detailed breakdown to understand impact

5. **Use Descriptive Names**
   - "Cardiac/Cardiology" is better than "Cardio"
   - "Diabetes & Endocrinology" is clearer than "Diabetes"

6. **Backup Before Major Changes**
   - Consider exporting data before large renames
   - Document current state before deletions

### ❌ Don'ts

1. **Don't Use Vague Names**
   - Avoid: "Other", "Miscellaneous", "Various"
   - Use specific therapy area names

2. **Don't Create Duplicates**
   - Check existing therapy areas before adding new ones
   - "Cardiology" vs "Cardiac/Cardiology" creates confusion

3. **Don't Delete Without Review**
   - Never delete without checking statistics
   - Never delete therapy areas with active data (unless intentional cleanup)

4. **Don't Edit During Peak Hours**
   - Cascade updates can take time
   - Edit during maintenance windows or low-traffic periods

5. **Don't Rush**
   - Take time to review warnings and confirmations
   - Therapy area changes affect the entire platform

---

## Troubleshooting

### Problem: Can't Add Therapy Area

**Symptoms**: Error message when trying to save

**Possible Causes**:
1. Name too short (<3 characters)
2. Name too long (>100 characters)
3. Duplicate name already exists
4. Using reserved name ("All", "None", etc.)
5. Invalid characters (special symbols)

**Solution**:
- Check validation message in red text
- Adjust name according to requirements
- Use only: letters, numbers, spaces, /, -, &

### Problem: Edit Operation Takes Too Long

**Symptoms**: Progress bar stuck or slow

**Possible Causes**:
1. Large dataset (thousands of records)
2. Network connectivity issues
3. Server processing load

**Solution**:
- Wait patiently - operation will complete
- Check browser console for errors
- Refresh page and try again if truly stuck
- Contact support if issue persists

### Problem: Therapy Area Not Appearing in Dropdown

**Symptoms**: New therapy area not visible in User Dashboard

**Possible Causes**:
1. Browser cache not refreshed
2. User dashboard not reloaded
3. JavaScript error preventing dropdown load

**Solution**:
- Hard refresh browser: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
- Clear browser cache
- Check browser console for JavaScript errors
- Log out and log back in

### Problem: Accidental Deletion

**Symptoms**: Therapy area deleted but need it back

**Possible Causes**:
- Confirmed deletion without reviewing
- Clicked wrong button

**Solution**:
- **If data was preserved**: Re-create therapy area with same name
- **If data was deleted**: No automated recovery (permanent loss)
- Contact database administrator for manual recovery (if backups exist)
- **Prevention**: Always review statistics before deleting

---

## Technical Details

### Database Schema

#### `therapy_areas` Table
```sql
id (text, PRIMARY KEY, UUID)
therapy_name (text, UNIQUE, NOT NULL)
created_at (timestamp)
updated_at (timestamp)
```

### API Endpoints Used

| Operation | Method | Endpoint | Description |
|-----------|--------|----------|-------------|
| List All | GET | `/tables/therapy_areas?limit=100` | Get all therapy areas |
| Get One | GET | `/tables/therapy_areas/{id}` | Get single therapy area |
| Create | POST | `/tables/therapy_areas` | Add new therapy area |
| Update | PUT | `/tables/therapy_areas/{id}` | Update therapy area name |
| Delete | DELETE | `/tables/therapy_areas/{id}` | Remove therapy area |

### Cascade Update Algorithm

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
        // Fetch all records (paginated)
        for each page {
            for each record {
                if (record.therapy_area === oldName) {
                    PATCH /tables/{table}/{record.id}
                    {therapy_area: newName}
                }
            }
        }
    }
}
```

### Validation Rules

| Rule | Requirement | Error Message |
|------|------------|---------------|
| Length | 3-100 characters | "Must be at least 3 characters" / "Must be less than 100 characters" |
| Characters | Letters, numbers, spaces, /, -, & | "Can only contain letters, numbers, spaces, slashes, hyphens, and ampersands" |
| Required | Cannot be empty | "Therapy area name cannot be empty" |
| Unique | No duplicates (case-insensitive) | "A therapy area with this name already exists" |
| Reserved | Cannot use: all, none, unassigned, select, null, undefined | "This is a reserved name and cannot be used" |

### Files and Structure

```
therapy-area-modal.html         (Main UI)
js/therapy-area-manager.js      (Business logic)
admin-dashboard.html            (Integration point)
THERAPY_AREA_DEPENDENCIES_ANALYSIS.md (Technical analysis)
THERAPY_AREA_MANAGEMENT_GUIDE.md      (This file)
```

---

## Summary

The Therapy Area Management Tool provides comprehensive control over the organizational structure of the Market Monitoring platform. By following this guide and adhering to best practices, administrators can safely and effectively manage therapy areas while maintaining data integrity across the system.

### Quick Reference

| Task | Complexity | Time | Reversible? |
|------|-----------|------|-------------|
| Add New | Low | Instant | Yes (by deleting) |
| Edit Name | Medium | 1-5 min | Yes (edit back) |
| Delete (keep data) | High | 1-3 min | Partial (can re-create) |
| Delete (remove data) | Very High | 3-10 min | **NO** |

### Support

For technical assistance or questions:
- **Check**: This guide and troubleshooting section
- **Review**: Dependency analysis document
- **Test**: In non-production environment first
- **Contact**: Platform administrator or development team

---

**Last Updated**: December 11, 2024  
**Version**: 1.0  
**Author**: Market Monitoring Development Team
