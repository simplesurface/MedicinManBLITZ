# Quick Test Checklist ✅

## Pre-Test: Clear Cache
- [ ] Hard refresh browser: **Ctrl+Shift+R** (Windows/Linux) or **Cmd+Shift+R** (Mac)

---

## Test 1: Open Dashboard
- [ ] Open `dashboard.html`
- [ ] Login if required (use standard user account)
- [ ] Dashboard loads without errors

---

## Test 2: Verify Data Loaded
**Open Console (F12)** and check for:

- [ ] ✅ `getMarketSubsegments for "Cardiac/Cardiology": 81 records`
- [ ] ✅ `Subsegments loaded: 81`
- [ ] ✅ `getMarketShares for "Cardiac/Cardiology": 81 records`
- [ ] ✅ `Market shares loaded: 81`
- [ ] ✅ `Charts initialized`
- [ ] ✅ `App initialized successfully`
- [ ] ❌ No error messages in red

---

## Test 3: Market Size and Growth Chart

### Visual Check:
- [ ] Chart displays (not "Loading...")
- [ ] Shows 6 colored lines (subsegments)
- [ ] Shows 1 black dashed line (Total Market)
- [ ] Range label shows: "Showing quarters: Q2-2020 to Q2-2025"

### Interaction:
- [ ] Hover over chart points → tooltip shows value in ₹ Crores
- [ ] Click "Yearly" button → chart updates to yearly view
- [ ] Range updates to "Showing years: 2020 to 2025"
- [ ] Click "Quarterly" button → chart returns to quarterly view

---

## Test 4: Market Shares Chart

### Visual Check:
- [ ] Chart displays (not "Loading...")
- [ ] Shows pie chart with 6 segments
- [ ] Legend shows segment names and percentages
- [ ] Range label shows: "Showing quarters: Q2-2020 to Q2-2025"

### Interaction:
- [ ] Hover over pie slices → tooltip shows percentage
- [ ] Click "Yearly" button → chart updates to yearly view
- [ ] Click "Quarterly" button → chart returns to quarterly view

---

## Test 5: Console Verification

**Check Console Output** (F12):

### Expected Data Counts:
```
createMarketSizeChart called: {
  therapyArea: "Cardiac/Cardiology",
  periodType: "Quarter",
  subsegmentsCount: 21,     ← Should be > 0
  periodsCount: 21,         ← Should be > 0
  segmentsCount: 6          ← Should be 6
}
```

- [ ] `subsegmentsCount > 0`
- [ ] `periodsCount > 0`
- [ ] `segmentsCount = 6`

---

## Test 6: Reports Tab (Optional)

- [ ] Click "Reports" tab
- [ ] Reports load (or show "No reports available")
- [ ] PDF viewer works if reports exist

---

## Test 7: Therapy Area Switching (Optional)

- [ ] Search for different therapy area (if available)
- [ ] Click to switch
- [ ] Charts update or show "No data available" message

---

## Success Criteria

### ✅ PASS if:
- All charts render within 2-3 seconds
- Toggle buttons work smoothly
- Console shows no errors
- Data counts > 0

### ❌ FAIL if:
- Charts show "Loading..." forever
- Console shows errors in red
- Data counts = 0
- Browser console shows `API.getMarketShares is not a function`

---

## If Tests Pass ✅

**Congratulations!** The Market Snapshot feature is working correctly.

**Next Steps:**
1. ✅ Mark feature as Production Ready
2. 📄 Create user documentation
3. 📊 Prepare data for other therapy areas
4. 🎓 Train administrators on data upload process

---

## If Tests Fail ❌

**Immediate Actions:**

1. **Verify Hard Refresh**:
   - Open DevTools (F12)
   - Right-click refresh button → "Empty Cache and Hard Reload"

2. **Check File Updates**:
   - Console → Sources → `js/data.js`
   - Search for `async getMarketShares(`
   - Should find function definition around line 30

3. **Run Diagnostic**:
   - Open `test-data.html`
   - Should show "✅ Data loaded successfully!"
   - Should show 162 subsegments + 162 market shares

4. **Share Debug Info**:
   - Console output (all messages)
   - Network tab (XHR requests)
   - Screenshot of dashboard
   - Results from `test-data.html`

---

## Quick Reference

### Key Files:
- `dashboard.html` - Main user interface
- `js/data.js` - Contains `API.getMarketShares()` fix
- `js/charts.js` - Chart rendering logic
- `test-data.html` - Diagnostic tool

### Console Commands:
```javascript
// Check if function exists
console.log(typeof API.getMarketShares); // Should output: "function"

// Check loaded data
console.log(AppState.subsegmentsData.length); // Should output: 81
console.log(AppState.marketSharesData.length); // Should output: 81

// Force chart refresh
ChartManager.createMarketSizeChart();
ChartManager.updateMarketShareChart();
```

---

## Estimated Testing Time

- ⏱️ **Quick Test**: 2-3 minutes (just verify charts load)
- ⏱️ **Full Test**: 5-10 minutes (test all interactions)
- ⏱️ **Comprehensive Test**: 15-20 minutes (test everything + edge cases)

---

**Ready to test?** Start with clearing cache and opening `dashboard.html`! 🚀
