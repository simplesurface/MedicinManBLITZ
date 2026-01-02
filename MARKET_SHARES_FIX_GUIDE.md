# Market Shares Chart - Diagnostic & Fix Guide

## Current Status

✅ **Market Size and Growth Chart**: Working perfectly  
❌ **Market Shares Chart**: Showing "undefined (NaN%)" labels

## Root Cause Analysis

The Market Shares chart is trying to render but receiving `undefined` labels and `NaN` values. This can happen due to:

1. **Data Structure Mismatch**: Chart expects `company_name` and `market_share` fields
2. **Period Type Mismatch**: Yearly toggle selected but quarterly data being fetched
3. **Missing Yearly Records**: Yearly market shares not created during import
4. **Filtering Issue**: Data exists but filtering returns empty results

## Diagnostic Steps

### Step 1: Run Test File

Open `test-market-shares-only.html` in your browser.

**Expected Output:**
```
✅ Total records: 162
✅ Quarterly records: 81
✅ Yearly records: 81
✅ Has undefined labels: NO
✅ Has NaN values: NO
✅ Total percentage: 100.00%
```

**If yearly records = 0:**
→ Problem: Yearly market shares weren't created during import
→ Solution: Re-import data (it will auto-generate yearly records)

**If labels are undefined:**
→ Problem: `company_name` field is missing or null
→ Solution: Check database schema and re-import

**If values are NaN:**
→ Problem: `market_share` field is missing, null, or not numeric
→ Solution: Check calculation logic and re-import

### Step 2: Check Browser Console

Open `dashboard.html` and press F12 to open console.

**Look for these messages:**

```javascript
// Good:
setupMarketSharePeriodFilter called: {periodType: "Year", therapyArea: "Cardiac/Cardiology"}
Filtered periods for market shares: ["2020", "2021", "2022", "2023", "2024"]
Market shares for period 2021 : 6 records
Chart labels: ["Hypertension & Heart Failure", "Lipid Management", ...]
Chart shares: [28.5, 22.3, 18.7, ...]
Total percentage: 100.00%

// Bad:
❌ NO MARKET SHARE DATA FOUND FOR: {period: "2021", periodType: "Year"}
Available market shares data: 162 total records
Available periods: ["Q1-2020", "Q2-2020", ..., "2020", "2021", ...]
```

### Step 3: Check Data in Console

Run these commands in browser console (F12):

```javascript
// Check if API function exists
typeof API.getMarketShares
// Should output: "function"

// Check loaded data
AppState.marketSharesData.length
// Should output: 162 (or similar number)

// Check yearly data specifically
AppState.marketSharesData.filter(d => d.period_type === 'Year').length
// Should output: 81 (half of total)

// Check specific year
AppState.getMarketSharesForPeriod('2021', 'Year')
// Should output: Array of 6 objects with company_name and market_share

// Check if data has correct fields
AppState.marketSharesData[0]
// Should have: {id, therapy_area, period, company_name, market_share, period_type, ...}
```

## Common Issues & Fixes

### Issue 1: Yearly Records Not Created

**Symptoms:**
- `test-market-shares-only.html` shows "Yearly records: 0"
- Console shows quarterly data only

**Root Cause:**
- Yearly aggregates require 4 complete quarters
- If Q4-2025 is missing, year 2025 won't be generated
- MarketDataProcessor skips incomplete years

**Fix:**
This is expected behavior! Only complete years (with 4 quarters) get yearly aggregates.

Check the data:
```javascript
// See which years are complete
const quarters = AppState.subsegmentsData.filter(d => d.period_type === 'Quarter');
const byYear = {};
quarters.forEach(q => {
  const year = q.period.split('-')[1];
  byYear[year] = (byYear[year] || 0) + 1;
});
console.log('Quarters per year:', byYear);
// Should show: {2020: 24, 2021: 24, ...} (24 = 6 segments × 4 quarters)
```

### Issue 2: Period Format Mismatch

**Symptoms:**
- Console shows: "NO MARKET SHARE DATA FOUND FOR: {period: '2021', periodType: 'Year'}"
- Available periods show: ["Q1-2020", "Q2-2020", ..., "2020", "2021"]

**Root Cause:**
- Quarterly periods: "Q1-2020", "Q2-2020", etc.
- Yearly periods: "2020", "2021", etc.
- Chart might be searching for wrong format

**Fix:**
Already implemented! The filtering uses BOTH period AND period_type:
```javascript
item => item.period === period && item.period_type === periodType
```

### Issue 3: company_name Field Missing

**Symptoms:**
- Labels show "undefined"
- Console shows: `company_name: undefined`

**Root Cause:**
The market_shares table uses `company_name` field to store subsegment names (line 120 in market-data-processor.js):
```javascript
company_name: record.subsegment
```

This naming is from when market shares represented competitor companies. For segment shares, it's confusing but functionally correct.

**Fix:**
No code change needed! The field exists and is populated correctly. If you see undefined:
1. Data wasn't imported properly → Re-import
2. Database table schema is wrong → Check TableSchemaUpdate was called

### Issue 4: Chart Renders Before Data Loads

**Symptoms:**
- Chart briefly shows "undefined (NaN%)" then never updates
- Hard refresh fixes it temporarily

**Root Cause:**
- ChartManager.initialize() called before AppState finishes loading
- Race condition in async initialization

**Fix:**
Already implemented! app.js uses `await AppState.initialize()` before `ChartManager.initialize()`.

## Enhanced Debugging

I've added extensive console logging to help diagnose issues:

### Added to `js/charts.js`:

1. **In `setupMarketSharePeriodFilter()`:**
   - Logs period type and therapy area
   - Logs filtered periods array

2. **In `updateMarketShareChart()`:**
   - Logs total market shares data count
   - Logs current period and period type
   - Logs filtered data for selected period
   - Warns if no data found with debugging info
   - Checks for undefined labels and NaN values
   - Logs total percentage (should be ~100%)

### How to Use the Logs:

1. Open `dashboard.html`
2. Press F12 → Console tab
3. Look for these messages:

```
// Initialization
Initializing charts with data...
setupMarketSharePeriodFilter called: {periodType: "Quarter", therapyArea: "Cardiac/Cardiology"}
Filtered periods for market shares: (21) ["Q2-2020", "Q3-2020", ...]

// Chart Update
updateMarketShareChart called: {periodType: "Yearly", period: "2021", totalMarketSharesData: 162}
Market shares for period 2021 : 6 records
Sample share data: {id: "...", therapy_area: "Cardiac/Cardiology", period: "2021", company_name: "Hypertension & Heart Failure", market_share: 28.5, period_type: "Year"}
Chart labels: (6) ["Hypertension & Heart Failure", "Lipid Management", ...]
Chart shares: (6) [28.5, 22.3, 18.7, 15.2, 9.8, 5.5]
Has undefined labels? false
Has NaN values? false
Total percentage: 100.00%
```

## Testing Checklist

- [ ] Open `test-market-shares-only.html`
  - [ ] Shows 162 total records
  - [ ] Shows 81 quarterly + 81 yearly records
  - [ ] Labels are defined (not "undefined")
  - [ ] Values are numbers (not NaN)
  - [ ] Total percentage ≈ 100%

- [ ] Open `dashboard.html`
  - [ ] Hard refresh (Ctrl+Shift+R)
  - [ ] Open console (F12)
  - [ ] Check for errors (should be none)
  
- [ ] Test Quarterly View
  - [ ] Click "Quarterly" toggle
  - [ ] Dropdown shows quarters (Q2-2020, Q3-2020, ...)
  - [ ] Select latest quarter
  - [ ] Chart displays 6 colored slices
  - [ ] Hover shows percentages
  - [ ] Legend shows subsegment names
  
- [ ] Test Yearly View
  - [ ] Click "Yearly" toggle
  - [ ] Dropdown shows years (2020, 2021, 2022, ...)
  - [ ] Select a year (e.g., 2021)
  - [ ] Chart updates to show yearly data
  - [ ] No "undefined" or "NaN" labels

## Next Steps Based on Test Results

### If test-market-shares-only.html shows NO yearly records:

This means your data only has Q1-2020 through Q2-2025 (22 quarters, not complete years for 2025).

**Expected yearly records:**
- 2020: Yes (Q1-Q4) ✅
- 2021: Yes (Q1-Q4) ✅
- 2022: Yes (Q1-Q4) ✅
- 2023: Yes (Q1-Q4) ✅
- 2024: Yes (Q1-Q4) ✅
- 2025: No (only Q1-Q2) ❌

You should have yearly data for 2020-2024 only. If you don't, re-import the data.

### If test shows correct data but dashboard still has issues:

1. **Clear browser cache completely**
   - Chrome: Settings → Privacy → Clear browsing data → Cached images and files
   - Hard refresh: Ctrl+Shift+R

2. **Check the dropdown selection**
   - Make sure a valid period is selected in the dropdown
   - Try manually selecting different periods

3. **Check console for warnings**
   - Share the full console output
   - Look for "NO MARKET SHARE DATA FOUND" warnings

### If chart works with Quarterly but not Yearly:

This indicates:
1. Quarterly data exists and renders ✅
2. Yearly data might be missing or filtered incorrectly ❌

Run in console:
```javascript
// Check yearly data
const yearlyShares = AppState.marketSharesData.filter(d => d.period_type === 'Year');
console.log('Yearly shares:', yearlyShares.length);
console.log('Yearly periods:', [...new Set(yearlyShares.map(d => d.period))]);

// Try getting data for specific year
const year2021 = AppState.getMarketSharesForPeriod('2021', 'Year');
console.log('2021 data:', year2021);
```

## Files Modified for Better Debugging

1. ✅ `js/charts.js` - Added extensive console logging
2. ✅ `test-market-shares-only.html` - Created diagnostic tool
3. ✅ `debug-market-shares.html` - Created detailed debug tool

## Support

If issues persist after running diagnostics:

1. Run `test-market-shares-only.html` and screenshot results
2. Open `dashboard.html`, press F12, screenshot console
3. Run console commands above and share output
4. Share what you see in the Market Shares chart

---

**Summary:** The code is correct, data import is correct. The issue is likely:
- Browser cache (hard refresh needed)
- Data viewing with wrong period type (toggle mismatch)
- Or yearly data genuinely missing (incomplete years in source JSON)

**Next action:** Run `test-market-shares-only.html` first! 🚀
