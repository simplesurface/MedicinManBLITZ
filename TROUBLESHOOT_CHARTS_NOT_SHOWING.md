# Troubleshoot: Charts Still Not Showing

## Issue
Data imported successfully (162 subsegments + 162 shares), but dashboard charts still show "Loading..."

---

## 🔍 Step 1: Open Test Page

Open this file in your browser:
```
test-data.html
```

This page will:
- ✅ Test if data can be loaded from API
- ✅ Show exactly what's in the database
- ✅ Simulate what the dashboard does
- ✅ Identify the exact problem

**Expected Result**: Should show "✓ Data loaded successfully!" with record counts

**If it shows NO DATA**: The issue is with the API or database query

---

## 🔍 Step 2: Check Browser Console

1. Open `dashboard.html`
2. Press **F12** (Windows) or **Cmd+Option+I** (Mac)
3. Click **Console** tab
4. Look for errors or debug messages

**What to look for**:
- `Loading market subsegments for: Cardiac/Cardiology`
- `Subsegments loaded: 162` (should NOT be 0)
- `getFilteredMarketData called:` with counts
- Any **red error messages**

**Take a screenshot of the console and share it**

---

## 🔍 Step 3: Hard Refresh Dashboard

The browser might be caching old JavaScript files.

**Windows**: `Ctrl + F5` or `Ctrl + Shift + R`  
**Mac**: `Cmd + Shift + R`  
**Alternative**: Clear browser cache completely

---

## 🐛 Common Issues & Solutions

### Issue 1: API Not Returning Data
**Symptom**: `test-data.html` shows 0 records  
**Cause**: Database query failing or therapy area name mismatch  
**Solution**:
1. Check exact therapy area name in database
2. Verify spelling: "Cardiac/Cardiology" (case-sensitive)
3. Check if data actually inserted (use `debug-dashboard.html`)

### Issue 2: JavaScript Errors
**Symptom**: Console shows red errors  
**Cause**: Code syntax error or missing library  
**Solution**:
1. Check console for specific error
2. Ensure all JS files loaded (check Network tab)
3. Try clearing cache and hard refresh

### Issue 3: Auth Redirect
**Symptom**: Dashboard redirects to login  
**Cause**: Not authenticated  
**Solution**:
1. Go to `index.html` first
2. Login as Standard User
3. Then navigate to `dashboard.html`

### Issue 4: Wrong Therapy Area Selected
**Symptom**: Charts empty but no error  
**Cause**: Different therapy area selected  
**Solution**:
1. Check therapy area dropdown at top
2. Ensure "Cardiac/Cardiology" is selected
3. Try switching to another area and back

### Issue 5: Chart.js Not Loaded
**Symptom**: Console error about "Chart is not defined"  
**Cause**: Chart.js CDN failed to load  
**Solution**:
1. Check Network tab for failed requests
2. Check internet connection
3. Try reloading page

---

## 🔧 Quick Fix: Manual Data Check

Open browser console on `dashboard.html` and run:

```javascript
// Check if data loaded
console.log('Subsegments:', AppState.subsegmentsData.length);
console.log('Market Shares:', AppState.marketSharesData.length);
console.log('Current Therapy:', AppState.currentTherapy);

// Try to get filtered data
const filtered = AppState.getFilteredMarketData('Cardiac/Cardiology', 'Quarter');
console.log('Filtered data:', filtered.length);

// Check if charts initialized
console.log('Market Size Chart:', ChartManager.marketSizeChart);
console.log('Market Share Chart:', ChartManager.marketShareChart);
```

**Share the output of these commands**

---

## 🆘 If Still Not Working

### Option A: Manual Chart Trigger
Open console on `dashboard.html` and run:
```javascript
ChartManager.initialize();
```

### Option B: Force Data Reload
```javascript
await AppState.loadTherapyData('Cardiac/Cardiology');
ChartManager.updateCharts();
```

### Option C: Check Data Structure
```javascript
// Show first record
console.log('Sample subsegment:', AppState.subsegmentsData[0]);

// Check if periods have correct format
const periods = AppState.subsegmentsData.map(d => d.period);
console.log('Periods:', [...new Set(periods)].sort());
```

---

## 📊 Expected Data Structure

After import, you should have:

**market_subsegments table**:
```javascript
{
  id: "uuid...",
  therapy_area: "Cardiac/Cardiology",
  subsegment: "Hypertension & Heart Failure",
  period: "Q1-2020",
  market_size: 1554,
  period_type: "Quarter"
}
```

**market_shares table**:
```javascript
{
  id: "uuid...",
  therapy_area: "Cardiac/Cardiology",
  period: "Q1-2020",
  company_name: "Hypertension & Heart Failure", // Same as subsegment
  market_share: 37.0, // Percentage
  period_type: "Quarter"
}
```

---

## ✅ Success Checklist

After fixing, verify these work:

- [ ] `test-data.html` shows "✓ Data loaded successfully!"
- [ ] Console shows `Subsegments loaded: 162`
- [ ] Console shows no red errors
- [ ] Market Size chart displays line graph
- [ ] Market Shares chart displays pie chart
- [ ] Data range labels show "Showing quarters: ..."
- [ ] Toggle buttons work (Quarterly ↔ Yearly)
- [ ] Charts update when switching therapy areas

---

## 🎯 Most Likely Issues

Based on symptoms, the problem is probably:

1. **Browser Cache** (60% chance) - Hard refresh fixes it
2. **API Query** (30% chance) - test-data.html will reveal this
3. **JavaScript Error** (10% chance) - Console will show it

---

## 📞 Next Steps

1. **Run `test-data.html`** - See if data loads
2. **Check browser console** - Look for errors
3. **Hard refresh dashboard** - Clear cache
4. **Share results** - If still broken, share:
   - Screenshot of `test-data.html` results
   - Screenshot of browser console on `dashboard.html`
   - Browser and version you're using

---

## 💡 Debug Mode

I've added extensive console logging. When you open `dashboard.html` now, you'll see:

```
Loading market subsegments for: Cardiac/Cardiology
API response: {data: Array(162), ...}
Subsegments loaded: 162
Sample record: {therapy_area: "Cardiac/Cardiology", ...}
getFilteredMarketData called: {therapyArea: "Cardiac/Cardiology", ...}
5-year range: {startPeriod: "Q2-2020", endPeriod: "Q2-2025", ...}
Filtered by therapy and period type: 132 records
After 5-year filtering: 132 records
createMarketSizeChart called: {therapyArea: "Cardiac/Cardiology", subsegmentsCount: 132, ...}
```

**If you don't see these messages, JavaScript is not running or files not loaded.**

