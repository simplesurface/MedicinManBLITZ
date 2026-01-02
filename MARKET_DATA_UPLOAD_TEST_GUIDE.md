# Market Data Upload System - Testing Guide

**Comprehensive Testing Checklist**

---

## 🧪 Test Environment Setup

### Prerequisites

- [ ] Admin account credentials
- [ ] Sample JSON files available (`data/Market_Data_Cardiac_Cardiology.json`, `data/Market_Data_Urology_test.json`)
- [ ] Browser with developer tools (Chrome, Firefox, Safari recommended)
- [ ] Clean database state (or documented existing data)

### Test Accounts

1. **Administrator Account**
   - Username: [Your admin username]
   - Role: admin/owner
   - Access: Full (upload, edit, delete)

2. **Standard User Account** (for access control testing)
   - Username: [Your standard username]
   - Role: user
   - Access: View only

---

## 📤 Upload Functionality Tests

### TEST-UPLOAD-001: Valid JSON Upload

**Objective:** Verify successful upload of valid JSON file

**Steps:**
1. Login as admin
2. Navigate to `admin-dashboard.html` → Data Upload section
3. Upload `data/Market_Data_Cardiac_Cardiology.json`
4. Observe preview modal

**Expected Results:**
- ✅ File accepted (no errors)
- ✅ Preview modal displays:
  - Summary: "81 records (4 segments, 20 quarters)"
  - Therapy Area: "Cardiac/Cardiology"
  - Date Range: "2020-Q1 to 2024-Q4"
  - Segments list shown
- ✅ "Upload Data" button enabled

**Pass Criteria:** All expected results achieved

---

### TEST-UPLOAD-002: Invalid JSON Format

**Objective:** Verify error handling for malformed JSON

**Steps:**
1. Create file `test-invalid.json` with content: `{ invalid json }`
2. Upload this file

**Expected Results:**
- ✅ Error message: "Invalid JSON format"
- ✅ Upload blocked
- ✅ Helpful message suggesting to check syntax

**Pass Criteria:** Error caught and displayed correctly

---

### TEST-UPLOAD-003: Missing Required Fields

**Objective:** Verify validation of required fields

**Steps:**
1. Create JSON file missing "Quarter" field:
```json
[
  {
    "Year": 2024,
    "Therapy Area": "Test",
    "Segment": "Segment A",
    "INR Crores": 100
  }
]
```
2. Upload this file

**Expected Results:**
- ✅ Error message: "Missing required fields: Quarter"
- ✅ Upload blocked
- ✅ Lists all missing fields

**Pass Criteria:** Validation catches missing fields

---

### TEST-UPLOAD-004: Non-Existent Therapy Area

**Objective:** Verify therapy area validation

**Steps:**
1. Create JSON with therapy area "NonExistentTherapyArea123"
2. Upload this file

**Expected Results:**
- ✅ Error message: "Therapy area 'NonExistentTherapyArea123' not found in database"
- ✅ Upload blocked
- ✅ Suggestion to add therapy area first

**Pass Criteria:** Therapy area validation works

---

### TEST-UPLOAD-005: Duplicate Data Warning

**Objective:** Verify duplicate detection

**Steps:**
1. Upload `data/Market_Data_Cardiac_Cardiology.json`
2. Wait for success
3. Upload the same file again

**Expected Results:**
- ✅ Warning message: "Existing data found for Cardiac/Cardiology (2020-2024)"
- ✅ Preview shows "existing data will be replaced"
- ✅ Upload still allowed (replace mode)

**Pass Criteria:** Duplicate warning displayed

---

### TEST-UPLOAD-006: Progress Tracking

**Objective:** Verify real-time progress feedback

**Steps:**
1. Upload a valid JSON file
2. Click "Upload Data"
3. Observe progress modal

**Expected Results:**
- ✅ Progress modal appears
- ✅ Steps shown in sequence:
  - "Validating data structure..."
  - "Checking therapy area..."
  - "Processing X segments..."
  - "Generating yearly aggregates..."
  - "Calculating market shares..."
  - "Computing growth rates..."
  - "Saving to database..."
- ✅ Success message with statistics

**Pass Criteria:** All progress steps display correctly

---

### TEST-UPLOAD-007: Large File Upload

**Objective:** Verify handling of large datasets

**Steps:**
1. Create or use JSON file with 500+ records
2. Upload this file

**Expected Results:**
- ✅ Upload completes successfully
- ✅ Progress shows record count
- ✅ No timeout errors
- ✅ Success message accurate

**Pass Criteria:** Large files handled without errors

**Note:** If file > 10 MB, should show error: "File too large (max 10 MB)"

---

## 📊 Data Manager Tests

### TEST-MANAGER-001: Data Load

**Objective:** Verify data manager loads records correctly

**Steps:**
1. Navigate to `market-data-manager.html`
2. Wait for page load

**Expected Results:**
- ✅ Statistics dashboard shows correct counts
  - Total Records: [Expected number]
  - Therapy Areas: [Expected number]
  - Segments: [Expected number]
  - Periods: [Expected number]
- ✅ Data table displays first 50 records
- ✅ Pagination info shows "Showing 1-50 of X records"

**Pass Criteria:** All data loads correctly

---

### TEST-MANAGER-002: Filter by Therapy Area

**Objective:** Verify therapy area filtering

**Steps:**
1. Open data manager
2. Select "Cardiac/Cardiology" from therapy area dropdown
3. Click "Apply Filters"

**Expected Results:**
- ✅ Only Cardiac/Cardiology records shown
- ✅ Statistics update to reflect filtered data
- ✅ Table subtitle shows "Showing records for Cardiac/Cardiology"
- ✅ Segment dropdown updates with segments from this therapy area

**Pass Criteria:** Filtering works correctly

---

### TEST-MANAGER-003: Filter by Multiple Criteria

**Objective:** Verify combined filtering

**Steps:**
1. Open data manager
2. Set filters:
   - Therapy Area: "Cardiac/Cardiology"
   - Period Type: "Quarter"
   - Year: "2024"
3. Click "Apply Filters"

**Expected Results:**
- ✅ Only records matching ALL criteria shown
- ✅ Statistics update correctly
- ✅ Pagination resets to page 1

**Pass Criteria:** Multiple filters work together

---

### TEST-MANAGER-004: Reset Filters

**Objective:** Verify filter reset functionality

**Steps:**
1. Apply multiple filters (therapy area, year, period type)
2. Click "Reset" button

**Expected Results:**
- ✅ All filter dropdowns return to "All" / default
- ✅ All records displayed again
- ✅ Statistics return to full dataset totals

**Pass Criteria:** Reset works correctly

---

### TEST-MANAGER-005: Edit Record

**Objective:** Verify record editing and recalculation

**Steps:**
1. Find a quarterly record (e.g., "2024-Q1, Hypertension & Heart Failure")
2. Note current values:
   - Market Size: [Original value]
   - Market Share: [Original %]
   - Total Market for that period: [Original total]
3. Click edit icon (pencil)
4. Change market size from 1554 → 1600
5. Click "Save & Recalculate"
6. Wait for success message
7. Verify updates:
   - Record's market size: 1600
   - Record's market share: [Recalculated %]
   - Total Market: [Recalculated sum]

**Expected Results:**
- ✅ Edit modal opens with current values
- ✅ Market size is editable
- ✅ Period and Segment are read-only
- ✅ Save triggers recalculation
- ✅ Success message: "Record updated successfully! Recalculating aggregates..."
- ✅ All dependent values updated correctly
- ✅ Data table refreshes with new values

**Pass Criteria:** Edit and recalculation work correctly

---

### TEST-MANAGER-006: Delete Single Record

**Objective:** Verify single record deletion

**Steps:**
1. Find a test record
2. Click trash icon (delete)
3. Observe confirmation modal
4. Click "Delete" button
5. Wait for success message

**Expected Results:**
- ✅ Confirmation modal shows warning
- ✅ Record details displayed
- ✅ "This action cannot be undone" warning shown
- ✅ Record deleted from database
- ✅ Success message: "Record deleted successfully"
- ✅ Data table refreshes (record gone)
- ✅ Statistics update (total records decreased by 1)

**Pass Criteria:** Single deletion works correctly

---

### TEST-MANAGER-007: Bulk Delete

**Objective:** Verify bulk deletion functionality

**Steps:**
1. Select checkboxes for 3 records
2. Click "Delete Selected" button
3. Confirm in popup dialog
4. Wait for success message

**Expected Results:**
- ✅ "Delete Selected" button enabled when records selected
- ✅ Confirmation dialog shows count: "delete 3 record(s)"
- ✅ All 3 records deleted
- ✅ Success message: "3 records deleted successfully"
- ✅ Data table refreshes
- ✅ Statistics update (total decreased by 3)

**Pass Criteria:** Bulk delete works correctly

---

### TEST-MANAGER-008: Select All Checkbox

**Objective:** Verify select all functionality

**Steps:**
1. Click "Select All" checkbox in table header
2. Verify all visible checkboxes checked
3. Click "Select All" again
4. Verify all checkboxes unchecked

**Expected Results:**
- ✅ Clicking select all checks all visible record checkboxes
- ✅ Clicking again unchecks all
- ✅ Individual record checkboxes sync with "Select All"

**Pass Criteria:** Select all works correctly

---

### TEST-MANAGER-009: Pagination

**Objective:** Verify pagination controls

**Steps:**
1. Ensure dataset has > 50 records
2. Verify "Next" button enabled, "Previous" disabled on page 1
3. Click "Next"
4. Verify page 2 loads (records 51-100)
5. Verify "Previous" now enabled
6. Click "Previous"
7. Verify back on page 1

**Expected Results:**
- ✅ Shows 50 records per page
- ✅ Pagination info updates: "Showing 1-50 of X", "Showing 51-100 of X", etc.
- ✅ Next button disabled on last page
- ✅ Previous button disabled on first page
- ✅ Navigation works smoothly

**Pass Criteria:** Pagination works correctly

---

### TEST-MANAGER-010: CSV Export

**Objective:** Verify data export functionality

**Steps:**
1. Apply filter (e.g., therapy area = "Cardiac/Cardiology", year = "2024")
2. Click "Export CSV" button
3. Observe file download
4. Open CSV file in Excel/text editor

**Expected Results:**
- ✅ CSV file downloads
- ✅ Filename format: `market_data_YYYY-MM-DD.csv`
- ✅ Contains all filtered records (not just current page)
- ✅ Headers included: Period, Period Type, Therapy Area, Segment, Market Size, Market Share, Growth Rate, Year, Quarter
- ✅ Data formatted correctly (commas, quotes as needed)
- ✅ Success message: "Data exported successfully"

**Pass Criteria:** Export works and file is valid

---

## 🔢 Calculation Accuracy Tests

### TEST-CALC-001: Yearly Aggregate Calculation

**Objective:** Verify yearly aggregates calculated correctly

**Setup:**
Upload quarterly data:
- 2024-Q1: 1554 Cr
- 2024-Q2: 1598 Cr
- 2024-Q3: 1643 Cr
- 2024-Q4: 1687 Cr

**Expected Result:**
- ✅ Yearly record created: 2024 = (1554 + 1598 + 1643 + 1687) / 4 = **1620.5 Cr**

**Verification:**
1. Open data manager
2. Filter: Period Type = "Year", Year = "2024"
3. Check market size value

**Pass Criteria:** Yearly value = 1620.5 Cr

---

### TEST-CALC-002: Total Market Calculation

**Objective:** Verify total market calculated correctly

**Setup:**
Upload quarterly data for 2024-Q1:
- Segment A: 1554 Cr
- Segment B: 890 Cr
- Segment C: 1120 Cr

**Expected Result:**
- ✅ Total Market for 2024-Q1 = 1554 + 890 + 1120 = **3564 Cr**

**Verification:**
1. Open data manager
2. Filter: Period = "2024-Q1", Segment = "Total Market"
3. Check market size value

**Pass Criteria:** Total Market = 3564 Cr

---

### TEST-CALC-003: Market Share Calculation

**Objective:** Verify market shares calculated correctly

**Setup:**
Total Market 2024-Q1 = 3564 Cr
Segment A = 1554 Cr

**Expected Result:**
- ✅ Market Share = (1554 / 3564) × 100 = **43.60%**

**Verification:**
1. Open data manager
2. Filter: Period = "2024-Q1", Segment = "Segment A"
3. Check market share value

**Pass Criteria:** Market Share = 43.60%

---

### TEST-CALC-004: Growth Rate Calculation

**Objective:** Verify growth rates calculated correctly

**Setup:**
- 2023-Q1, Segment A: 1450 Cr
- 2024-Q1, Segment A: 1554 Cr

**Expected Result:**
- ✅ YoY Growth = ((1554 - 1450) / 1450) × 100 = **+7.17%**

**Verification:**
1. Open data manager
2. Filter: Period = "2024-Q1", Segment = "Segment A"
3. Check growth rate value

**Pass Criteria:** Growth Rate ≈ +7.17% (allow ±0.1% for rounding)

---

### TEST-CALC-005: Recalculation After Edit

**Objective:** Verify recalculation cascade works

**Setup:**
1. Note current values for 2024-Q1:
   - Segment A: 1554 Cr (43.60% share)
   - Total Market: 3564 Cr

2. Edit Segment A → Change to 1600 Cr

**Expected Results:**
- ✅ Segment A market size: 1600 Cr
- ✅ Total Market: (3564 - 1554 + 1600) = **3610 Cr**
- ✅ Segment A market share: (1600 / 3610) × 100 = **44.32%**
- ✅ Segment B market share: Recalculated with new total
- ✅ Segment C market share: Recalculated with new total
- ✅ Yearly 2024 value: Recalculated with new Q1 value

**Verification:**
1. Edit record (as described)
2. After save, check all affected records

**Pass Criteria:** All dependent values updated correctly

---

## 🎨 Frontend Integration Tests

### TEST-FRONTEND-001: Dashboard Charts Display

**Objective:** Verify uploaded data appears in charts

**Steps:**
1. Upload `data/Market_Data_Cardiac_Cardiology.json`
2. Navigate to `dashboard.html`
3. Select "Cardiac/Cardiology" from therapy area dropdown
4. Observe Market Size and Growth chart
5. Observe Market Shares chart

**Expected Results:**
- ✅ Market Size chart renders with data
- ✅ Multiple lines shown (one per segment)
- ✅ X-axis shows periods (e.g., "Q1-2020", "Q2-2020", etc.)
- ✅ Y-axis shows market size in Cr
- ✅ Market Shares chart renders with data
- ✅ Segment labels with percentages (e.g., "Hypertension & Heart Failure (43.60%)")
- ✅ No "undefined (NaN%)" labels

**Pass Criteria:** Charts display correctly with uploaded data

---

### TEST-FRONTEND-002: Quarterly/Yearly Toggle

**Objective:** Verify toggle switches data view

**Steps:**
1. Open `dashboard.html` with uploaded data
2. Default view: Quarterly
3. Click "Yearly" toggle button
4. Observe charts update
5. Click "Quarterly" again
6. Observe charts revert

**Expected Results:**
- ✅ Quarterly view shows quarterly data (Q1-Q4)
- ✅ Yearly view shows yearly aggregated data (2020, 2021, etc.)
- ✅ Charts re-render smoothly
- ✅ Toggle button highlights active view
- ✅ Data ranges update (e.g., "Showing: 2020 to 2024" in yearly view)

**Pass Criteria:** Toggle works correctly, data switches properly

---

### TEST-FRONTEND-003: Therapy Area Filter

**Objective:** Verify therapy area filtering in dashboard

**Steps:**
1. Upload data for multiple therapy areas (Cardiac/Cardiology, Urology)
2. Open `dashboard.html`
3. Select "Cardiac/Cardiology" from header dropdown
4. Note chart data
5. Switch to "Urology"
6. Note chart data changes

**Expected Results:**
- ✅ Charts show only data for selected therapy area
- ✅ Data switches when therapy area changed
- ✅ No mix of therapy areas in same chart
- ✅ Chart labels update correctly

**Pass Criteria:** Therapy area filter works correctly

---

## 🔐 Access Control Tests

### TEST-ACCESS-001: Admin Upload Access

**Objective:** Verify admins can upload

**Steps:**
1. Login as admin user
2. Navigate to `admin-dashboard.html`

**Expected Results:**
- ✅ Data Upload section visible
- ✅ Upload zone functional
- ✅ Can upload files
- ✅ Can access market-data-manager.html

**Pass Criteria:** Admin has full access

---

### TEST-ACCESS-002: Standard User Upload Restriction

**Objective:** Verify standard users cannot upload

**Steps:**
1. Login as standard user
2. Try to access `admin-dashboard.html`

**Expected Results:**
- ✅ Redirected to login or denied access
- ✅ Cannot access upload interface
- ✅ Cannot access `market-data-manager.html`

**Pass Criteria:** Standard users blocked from admin features

---

### TEST-ACCESS-003: Standard User View Access

**Objective:** Verify standard users can view charts

**Steps:**
1. Login as standard user
2. Navigate to `dashboard.html`

**Expected Results:**
- ✅ Can access dashboard
- ✅ Can select therapy area
- ✅ Can view Market Size and Market Shares charts
- ✅ Can toggle Quarterly/Yearly
- ✅ Cannot edit or delete data

**Pass Criteria:** Standard users have read-only access to charts

---

## 🛡️ Edge Case Tests

### TEST-EDGE-001: Zero Market Size

**Objective:** Verify handling of zero values

**Steps:**
1. Create JSON with market size = 0
2. Upload file

**Expected Results:**
- ✅ Upload succeeds (zero is valid)
- ✅ Market share calculates to 0%
- ✅ No division by zero errors
- ✅ Charts handle zero gracefully

**Pass Criteria:** Zero values handled correctly

---

### TEST-EDGE-002: Negative Market Size

**Objective:** Verify rejection of negative values

**Steps:**
1. Create JSON with market size = -100
2. Upload file

**Expected Results:**
- ✅ Validation error: "Market size must be positive"
- ✅ Upload blocked

**Pass Criteria:** Negative values rejected

---

### TEST-EDGE-003: Very Large Numbers

**Objective:** Verify handling of large values

**Steps:**
1. Create JSON with market size = 999999999
2. Upload file

**Expected Results:**
- ✅ Upload succeeds
- ✅ Number stored correctly
- ✅ Calculations accurate
- ✅ Charts display correctly (may use K/M/B notation)

**Pass Criteria:** Large numbers handled correctly

---

### TEST-EDGE-004: Decimal Precision

**Objective:** Verify decimal handling

**Steps:**
1. Create JSON with market size = 1554.789
2. Upload file
3. View in data manager

**Expected Results:**
- ✅ Value stored with decimal precision
- ✅ Calculations use full precision
- ✅ Display rounds to 2 decimal places (1554.79)

**Pass Criteria:** Decimals handled correctly

---

### TEST-EDGE-005: Incomplete Year (Missing Quarters)

**Objective:** Verify handling when not all quarters present

**Steps:**
1. Upload data with only Q1 and Q2 for 2024 (missing Q3, Q4)
2. Check yearly aggregate

**Expected Results:**
- ✅ Yearly aggregate calculates from available quarters only
- ✅ Yearly = (Q1 + Q2) / 2 (not /4)
- ✅ No errors for missing quarters

**Pass Criteria:** Partial year handled correctly

---

### TEST-EDGE-006: No Data (Empty Table)

**Objective:** Verify empty state handling

**Steps:**
1. Start with empty market_subsegments table
2. Open data manager

**Expected Results:**
- ✅ Statistics show 0 for all counts
- ✅ Table shows empty state message: "No records found"
- ✅ Filters disabled or show "(0)" counts
- ✅ No JavaScript errors

**Pass Criteria:** Empty state handled gracefully

---

## 📋 Test Report Template

### Test Session Information

- **Date:** [YYYY-MM-DD]
- **Tester:** [Your Name]
- **Environment:** [Browser + Version, OS]
- **Database State:** [Clean / Has existing data]

### Test Results Summary

| Category | Tests Run | Passed | Failed | Skipped |
|----------|-----------|--------|--------|---------|
| Upload Functionality | 7 | | | |
| Data Manager | 10 | | | |
| Calculations | 5 | | | |
| Frontend Integration | 3 | | | |
| Access Control | 3 | | | |
| Edge Cases | 6 | | | |
| **TOTAL** | **34** | | | |

### Failed Tests (if any)

| Test ID | Test Name | Failure Reason | Severity | Notes |
|---------|-----------|----------------|----------|-------|
| | | | | |

### Issues Found

1. **Issue #1:**
   - Description:
   - Steps to Reproduce:
   - Expected Behavior:
   - Actual Behavior:
   - Severity: Critical / High / Medium / Low

### Recommendations

1. 
2. 
3. 

### Sign-Off

- [ ] All critical tests passed
- [ ] All high-severity issues documented
- [ ] System ready for production use

**Tester Signature:** _________________  
**Date:** _________________

---

## ✅ Quick Test Run (5 Minutes)

**For quick validation:**

1. **Upload Test**
   - [ ] Upload `data/Market_Data_Cardiac_Cardiology.json`
   - [ ] Verify success message
   - [ ] Check statistics: 162 records

2. **View Test**
   - [ ] Open `market-data-manager.html`
   - [ ] Verify data loads
   - [ ] Apply filter: Cardiac/Cardiology
   - [ ] Verify 162 records shown

3. **Chart Test**
   - [ ] Open `dashboard.html`
   - [ ] Select Cardiac/Cardiology
   - [ ] Verify Market Size chart renders
   - [ ] Verify Market Shares chart renders

4. **Edit Test**
   - [ ] Edit any record in data manager
   - [ ] Verify save success
   - [ ] Verify recalculation message

5. **Export Test**
   - [ ] Export CSV
   - [ ] Verify file downloads
   - [ ] Open file to check contents

**If all 5 pass:** ✅ System working correctly  
**If any fail:** ⚠️ Review detailed tests for that category

---

**Test Guide Version:** 1.0  
**Last Updated:** December 11, 2025
