# Report Filtering Troubleshooting Guide

**Issue:** Reports showing up in wrong therapy areas  
**Date:** December 10, 2025  
**Status:** 🔍 Investigating with debug logging

---

## Bug Fixed

### Issue Identified
The initial data load was loading **all reports** before filtering was applied, causing reports to appear in all therapy areas.

### Fix Applied
Modified `js/data.js` - `AppState.initialize()` method:

**Before:**
```javascript
async initialize() {
    const therapyResult = await API.getTherapyAreas();
    this.therapyAreas = therapyResult.data || [];

    // BUG: Loads ALL reports before filtering
    const reportsResult = await API.getReports();
    this.reportsData = reportsResult.data || [];

    await this.loadTherapyData(this.currentTherapy);
}
```

**After:**
```javascript
async initialize() {
    const therapyResult = await API.getTherapyAreas();
    this.therapyAreas = therapyResult.data || [];

    // FIX: Start with empty reports, let loadTherapyData filter
    this.reportsData = [];

    await this.loadTherapyData(this.currentTherapy);
}
```

---

## Debug Logging Added

To help diagnose the issue, extensive console logging has been added to:

### 1. `getReportsForTherapyArea(therapyAreaId)`
Logs:
- Therapy area ID being filtered for
- Total number of reports
- Total number of associations
- For each report:
  - Whether it "applies to all"
  - Whether it's associated with the therapy area
  - Which associations it has

### 2. `loadTherapyData(therapyArea)`
Logs:
- Therapy area name being loaded
- Therapy area ID found
- List of all available therapy areas with their IDs

---

## How to Diagnose the Issue

### Step 1: Open Browser Console
1. Open your dashboard in the browser
2. Press `F12` or `Ctrl+Shift+I` (Windows) / `Cmd+Option+I` (Mac)
3. Go to the **Console** tab

### Step 2: Load a Therapy Area
1. Select "Gynaecology/Women's Health" from the dropdown
2. Watch the console output

You should see logs like:
```
Loading therapy data for: Gynaecology/Women's Health
Therapy area ID: ta_002
Available therapy areas: [
  "Cardiac/Cardiology (ta_001)",
  "Gynaecology/Women's Health (ta_002)",
  ...
]
```

### Step 3: Check Report Filtering
Look for logs like:
```
Filtering reports for therapy area: ta_002
Total reports: 9
Total associations: 5

Report "Cardiology 2026: Where Indian Pharma Can Win" NOT associated - associations: [
  { report_id: 'rep_001', therapy_area_id: 'ta_001' }
]
```

---

## What to Look For

### ✅ Good Signs
- Therapy area ID is found correctly
- Report filtering logs show "NOT associated" for wrong therapy areas
- Only relevant reports are INCLUDED

### ❌ Bad Signs

#### Issue 1: Therapy Area ID is `null`
```
Therapy area ID: null
```

**Cause:** Therapy area name doesn't match database  
**Solution:** Check `therapy_areas` table - ensure names match exactly

#### Issue 2: Report shows "applies to all"
```
Report "Cardiology 2026" applies to all - INCLUDED
```

**Cause:** Report has `applies_to_all = true` in database  
**Solution:** Edit the report and uncheck "Applies to all", select specific therapy areas

#### Issue 3: Wrong therapy_area_id in associations
```
associations: [{ therapy_area_id: "Cardiac/Cardiology" }]
```

**Cause:** Therapy area **name** stored instead of **ID**  
**Solution:** Associations should store IDs like `ta_001`, not names

---

## Common Issues & Solutions

### Issue 1: Report appears in all therapy areas

**Diagnosis Steps:**
1. Check console when viewing the "wrong" therapy area
2. Look for the report's log entry
3. Check if it says "applies to all"

**Solution A: If "applies to all" = true**
```javascript
// Edit the report in admin dashboard
// Uncheck "Applies to all therapy areas"
// Select specific therapy areas
// Save
```

**Solution B: If associations are wrong**
```javascript
// Check report_therapy_areas table
// Verify therapy_area_id contains ID (ta_001) not name (Cardiac/Cardiology)
// If wrong, delete associations and re-edit report to reassign
```

---

### Issue 2: Report doesn't appear anywhere

**Diagnosis:**
- Report has `applies_to_all = false`
- Report has no entries in `report_therapy_areas` table

**Solution:**
```javascript
// Edit the report
// Check at least one therapy area
// OR check "Applies to all"
// Save
```

---

### Issue 3: Therapy area ID is null

**Diagnosis:**
```
Loading therapy data for: Gynaecology/Women's Health
Therapy area ID: null
```

**Cause:** Therapy area name mismatch

**Solution:**
1. Check exact therapy area name in `therapy_areas` table
2. Common issues:
   - Extra spaces: `"Gynaecology/Women's Health "` vs `"Gynaecology/Women's Health"`
   - Different punctuation: `"Women's"` vs `"Womens"`
   - Case sensitivity: `"women's health"` vs `"Women's Health"`

---

## Data Structure Verification

### Therapy Areas Table
Should contain:
```javascript
[
  { id: "ta_001", therapy_name: "Cardiac/Cardiology" },
  { id: "ta_002", therapy_name: "Gynaecology/Women's Health" },
  { id: "ta_003", therapy_name: "Respiratory" },
  // ... etc
]
```

### Reports Table
Should contain:
```javascript
{
  id: "rep_001",
  title: "Cardiology 2026: Where Indian Pharma Can Win",
  applies_to_all: false,  // ← Should be false if specific to therapy areas
  // ... other fields
}
```

### Report-Therapy Area Associations
Should contain:
```javascript
[
  { 
    id: "rta_001",
    report_id: "rep_001",
    therapy_area_id: "ta_001",  // ← Should be ID, not name!
    created_at: "2025-12-10T..."
  }
]
```

**Critical:** `therapy_area_id` must be the **ID** (e.g., `ta_001`), not the **name** (e.g., `Cardiac/Cardiology`)

---

## Testing Checklist

After making changes, test:

- [ ] Upload a new report assigned to "Cardiac/Cardiology" only
- [ ] View in Cardiac/Cardiology → Report should appear ✅
- [ ] View in Respiratory → Report should NOT appear ✅
- [ ] Edit report and add "Respiratory"
- [ ] View in Respiratory → Report should now appear ✅
- [ ] Edit report and check "Applies to all"
- [ ] View in any therapy area → Report should appear everywhere ✅

---

## Quick Fix Script (If Data is Wrong)

If you discover that `report_therapy_areas` has names instead of IDs, you'll need to:

1. **Delete all current associations:**
   - Go to Admin Dashboard
   - Edit each report
   - This will recreate associations with correct IDs

2. **Or manually fix in database** (if you have direct access):
   ```javascript
   // Find therapy area IDs
   const idMap = {
     "Cardiac/Cardiology": "ta_001",
     "Gynaecology/Women's Health": "ta_002",
     // ... etc
   };
   
   // Update associations
   // (This would require direct database access)
   ```

---

## Removing Debug Logs (Production)

Once the issue is resolved, you may want to remove console.log statements:

**In `js/data.js`:**
1. Remove all `console.log()` lines from `getReportsForTherapyArea()`
2. Remove all `console.log()` lines from `loadTherapyData()`

Or keep them for future debugging (they don't affect functionality).

---

## Next Steps

1. **Test with debug logs** - Open console and switch therapy areas
2. **Share console output** - Copy the logs to identify the exact issue
3. **Apply appropriate fix** based on diagnosis above
4. **Verify fix works** - Test all therapy areas
5. **Remove debug logs** (optional, once working)

---

**Status:** 🔍 Debug mode enabled  
**Next Action:** Test in browser with console open  
**Expected Result:** Console logs will reveal exact filtering behavior
