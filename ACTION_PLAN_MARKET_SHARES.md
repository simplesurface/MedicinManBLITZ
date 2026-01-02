# Action Plan: Fix Market Shares Chart

## Current Status

✅ **Market Size Chart**: Working perfectly - shows 6 subsegments + total line  
❌ **Market Shares Chart**: Showing "undefined (NaN%)" - needs diagnosis

## What I've Done

### 1. Fixed Missing API Function ✅
- Added `API.getMarketShares()` to `js/data.js`
- This fixed the initial "Loading..." issue
- Market Size chart now works!

### 2. Added Extensive Debugging Logs ✅
- Enhanced `js/charts.js` with diagnostic console logs
- Logs show: period type, data counts, labels, values, NaN detection
- Helps identify exactly where the problem occurs

### 3. Created Diagnostic Tools ✅
- `test-market-shares-only.html` - Tests market shares data structure
- `debug-market-shares.html` - Comprehensive data flow analysis
- `MARKET_SHARES_FIX_GUIDE.md` - Step-by-step troubleshooting guide

## What You Need to Do

### Step 1: Hard Refresh Browser 🔄
Clear the cached JavaScript files:
```
Windows/Linux: Ctrl + Shift + R
Mac: Cmd + Shift + R
```

### Step 2: Run Diagnostic Test 🔍

**Open: `test-market-shares-only.html`**

This will check:
- ✅ Are market shares records in the database? (should be 162)
- ✅ Are yearly records created? (should be 81)
- ✅ Do records have correct fields (`company_name`, `market_share`)?
- ✅ Are values valid numbers (not NaN)?
- ✅ Do percentages total to 100%?

**Expected Output:**
```
Total records: 162
Quarterly records: 81
Yearly records: 81
Data for year 2024 (6 records)
Labels: ["Hypertension & Heart Failure", "Lipid Management", ...]
Values: [28.5, 22.3, 18.7, 15.2, 9.8, 5.5]
✅ Has undefined labels: NO
✅ Has NaN values: NO
✅ Total percentage: 100.00%
```

### Step 3: Check Dashboard Console 📊

**Open: `dashboard.html` + Press F12**

Look for these logs:
```javascript
// Good signals:
setupMarketSharePeriodFilter called: {periodType: "Year", therapyArea: "Cardiac/Cardiology"}
Filtered periods for market shares: ["2020", "2021", "2022", "2023", "2024"]
updateMarketShareChart called: {periodType: "Year", period: "2021", totalMarketSharesData: 162}
Market shares for period 2021 : 6 records
Chart labels: ["Hypertension & Heart Failure", ...]
Chart shares: [28.5, 22.3, ...]
Total percentage: 100.00%

// Bad signals (if you see these):
❌ NO MARKET SHARE DATA FOUND FOR: {period: "2021", periodType: "Year"}
Has undefined labels? true
Has NaN values? true
```

### Step 4: Test Both Views 🔀

1. **Test Quarterly View:**
   - Click "Quarterly" toggle button
   - Dropdown should show quarters (Q2-2020, Q3-2020, ...)
   - Select a quarter
   - Chart should display 6 colored slices
   - Hover to see percentages

2. **Test Yearly View:**
   - Click "Yearly" toggle button
   - Dropdown should show years (2020, 2021, 2022, 2023, 2024)
   - Select a year (e.g., 2021)
   - Chart should update
   - Should NOT show "undefined (NaN%)"

## Possible Outcomes

### Outcome A: Test Shows NO Yearly Records

**Diagnosis:** Yearly market shares weren't created during import

**Why:** The processor only creates yearly aggregates for complete years (4 quarters)
- Your data: Q1-2020 to Q2-2025
- Complete years: 2020, 2021, 2022, 2023, 2024 (5 years × 6 segments = 30 yearly records)
- Incomplete year: 2025 (only Q1-Q2, won't get yearly aggregate)

**Action:** This might be expected! If you only have 2 quarters of 2025, no yearly aggregate is created.

**Fix:** Re-import data if yearly records are completely missing:
1. Admin Dashboard → Data Upload → Market Data tab
2. Upload `data/Market_Data_Cardiac_Cardiology.json` again
3. Wait for success message
4. Hard refresh dashboard

### Outcome B: Test Shows Correct Data, But Chart Still Broken

**Diagnosis:** Data exists in database but chart rendering has issues

**Possible Causes:**
1. Browser cache - JavaScript files not updated
2. Toggle/dropdown mismatch - Trying to load wrong period type
3. Chart.js not initializing properly

**Actions:**
1. **Clear all browser cache:**
   - Chrome: Settings → Privacy → Clear browsing data
   - Select "Cached images and files"
   - Time range: "All time"

2. **Check console for specific errors:**
   - Share the full console output with me
   - Look for red error messages

3. **Try manual period selection:**
   - Use dropdown to select different periods
   - See if any period works

### Outcome C: Quarterly Works, Yearly Doesn't

**Diagnosis:** Quarterly data is fine, yearly data is missing or filtered incorrectly

**Actions:**
1. Run in console:
   ```javascript
   // Check if yearly data exists
   AppState.marketSharesData.filter(d => d.period_type === 'Year').length
   // Should output a number > 0
   
   // Get yearly periods
   const yearlyShares = AppState.marketSharesData.filter(d => d.period_type === 'Year');
   [...new Set(yearlyShares.map(d => d.period))]
   // Should output: ["2020", "2021", "2022", "2023", "2024"]
   
   // Try getting specific year
   AppState.getMarketSharesForPeriod('2021', 'Year')
   // Should output: Array of 6 objects
   ```

2. If yearly data exists in AppState but chart doesn't show it:
   - There's a filtering bug
   - Share console output and I'll investigate

3. If yearly data doesn't exist in AppState:
   - Re-import the data
   - Check import logs show "Yearly aggregates: X records"

## Why "undefined (NaN%)" Happens

The chart shows this when:

```javascript
// Chart tries to read:
const labels = shareData.map(item => item.company_name);  // → ["undefined", "undefined", ...]
const shares = shareData.map(item => parseFloat(item.market_share));  // → [NaN, NaN, ...]

// This happens when:
shareData = []  // Empty array - no data for selected period
// OR
shareData = [{company_name: null, market_share: null}, ...]  // Bad data structure
```

**Root causes:**
1. ❌ No data in database for that period/period type
2. ❌ Wrong period format (looking for "2021" but data has "Q1-2021")
3. ❌ Wrong period_type filter (looking for "Year" but data is "Quarter")
4. ❌ Field names don't match (expecting `company_name` but field is `subsegment`)

## How to Share Debug Info With Me

If the issue persists, share:

1. **Screenshot of `test-market-shares-only.html` output**
2. **Console output from `dashboard.html` (F12)** - all messages
3. **Screenshot of the Market Shares chart** - showing the error
4. **Result of these console commands:**
   ```javascript
   AppState.marketSharesData.length
   AppState.marketSharesData.filter(d => d.period_type === 'Year').length
   AppState.marketSharesData[0]
   AppState.getMarketSharesForPeriod('2021', 'Year')
   ```

## Timeline

- **Step 1-3**: 5-10 minutes
- **Diagnosis**: Immediate (based on test results)
- **Fix**: Depends on diagnosis:
  - Cache issue: 1 minute (hard refresh)
  - Re-import data: 2-3 minutes
  - Code fix needed: 10-20 minutes (I'll do it)

## Files Reference

### Diagnostic Tools:
- `test-market-shares-only.html` - Quick data structure test
- `debug-market-shares.html` - Detailed data flow analysis
- `MARKET_SHARES_FIX_GUIDE.md` - Comprehensive troubleshooting guide

### Modified Files:
- `js/data.js` - Added `API.getMarketShares()` function
- `js/charts.js` - Added extensive debugging logs
- `js/market-data-processor.js` - (No changes, but contains market share calculation logic)

### Data Files:
- `data/Market_Data_Cardiac_Cardiology.json` - Source data (144 quarterly records)

---

## Summary

**The core fix is applied** (missing API function added).  
**Market Size chart works** as proof.  
**Market Shares chart needs diagnosis** to identify specific issue.

**Next:** Run `test-market-shares-only.html` and share results! 🚀
