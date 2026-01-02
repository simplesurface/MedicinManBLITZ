# Market Intel Tab Switching Fix - Testing Guide

## Quick Test Checklist

### ✅ Test 1: Initial Page Load
- [ ] Open `dashboard.html` in browser
- [ ] Click on "Market Intel" tab
- [ ] **Expected**: Both Market Size and Market Share charts display correctly
- [ ] **Verify**: No console errors

### ✅ Test 2: Single Tab Switch
- [ ] Start on Market Intel tab (charts visible)
- [ ] Click on "HCP Database" tab
- [ ] Click back on "Market Intel" tab
- [ ] **Expected**: Charts reappear and are fully functional
- [ ] **Verify**: No blank areas, charts are interactive

### ✅ Test 3: Multiple Tab Switches
- [ ] Navigate: Market Intel → Reports → Market Intel
- [ ] Navigate: Market Intel → Benchmarks → Market Intel
- [ ] Navigate: Market Intel → Competitors → Market Intel
- [ ] **Expected**: Charts always reappear correctly
- [ ] **Verify**: Charts maintain their data and state

### ✅ Test 4: Therapy Area Switching
- [ ] On Market Intel tab, change therapy area via dropdown
- [ ] **Expected**: Charts update with new therapy area data
- [ ] Switch to another tab and back
- [ ] **Expected**: Charts still show the selected therapy area data

### ✅ Test 5: Chart Interactions
- [ ] On Market Intel tab, hover over chart data points
- [ ] **Expected**: Tooltips appear correctly
- [ ] Click on toggle buttons (Quarterly/Yearly)
- [ ] **Expected**: Charts update immediately
- [ ] Switch tabs and return
- [ ] **Expected**: Selected view (Quarterly/Yearly) is maintained

### ✅ Test 6: Expand/Collapse Feature
- [ ] On Market Intel tab, click expand button on Market Size chart
- [ ] **Expected**: Chart expands to full width
- [ ] Click collapse button
- [ ] **Expected**: Chart returns to normal size
- [ ] Switch tabs and return
- [ ] **Expected**: Charts in correct size/state

## Console Log Verification

When switching to Market Intel tab, you should see:
```
Switching to Market Intel tab, updating charts...
Canvas elements found: {marketSize: true, marketShare: true, ...}
Creating Market Size Chart - isExpanded: false
Creating Market Shares Chart - isExpanded: false
```

When switching away from Market Intel tab, if charts try to update:
```
Market Size Chart canvas is not visible, skipping chart creation
Market Share Chart canvas is not visible, skipping chart creation
```

## Known Behaviors (Expected)

1. **Chart Updates on Tab Switch**: Charts are recreated when switching to Market Intel tab (this is intentional)
2. **Slight Delay**: 150ms delay before charts render (ensures DOM is ready)
3. **Console Logs**: Debug logs will show chart creation status (helpful for troubleshooting)

## What to Look For (Potential Issues)

❌ **Bad Signs**:
- Blank white areas where charts should be
- Console errors about "Cannot read properties of null"
- Charts flicker or jump when switching tabs
- Charts don't update when changing therapy area

✅ **Good Signs**:
- Smooth transitions between tabs
- Charts render quickly and cleanly
- All chart interactions work correctly
- No console errors

## Quick Fix Verification

Open browser console and check for these logs:

**When tab is hidden** (should skip rendering):
```
Market Size Chart canvas is not visible, skipping chart creation
```

**When tab is visible** (should render):
```
Creating Market Size Chart - isExpanded: false
createMarketSizeChart called: {therapyArea: "Cardiac/Cardiology", periodType: "Quarter", ...}
```

## Browser Testing

Test on multiple browsers:
- [ ] Chrome/Edge (Chromium)
- [ ] Firefox
- [ ] Safari (if available)

## Performance Check

- Charts should render in < 500ms
- No memory leaks when switching tabs multiple times
- CPU usage should be normal (not constantly high)

## If Issues Persist

1. **Clear browser cache** (Ctrl+Shift+Delete)
2. **Hard reload** (Ctrl+Shift+R or Cmd+Shift+R)
3. **Check console** for any new error messages
4. **Verify data exists** (check if therapy area has market data)
5. **Try different therapy area** to rule out data issues

## Success Criteria

✅ All tests pass
✅ No console errors
✅ Charts consistently appear when switching to Market Intel tab
✅ Charts are fully interactive (hover, click, zoom)
✅ Performance is good (no lag or delays)

---

**Fix Applied**: December 17, 2025
**Files Modified**: `js/charts.js`
**Issue**: Charts disappearing when navigating between tabs
**Solution**: Added visibility checks to prevent rendering to hidden canvases
