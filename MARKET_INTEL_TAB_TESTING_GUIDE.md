# Market Intel Tab Fix - Testing Guide

## Quick Test (2 minutes)

### Step 1: Hard Reload
**IMPORTANT**: Press `Ctrl + Shift + R` (Windows/Linux) or `Cmd + Shift + R` (Mac) to clear cache and load updated files.

### Step 2: Basic Tab Switching Test
1. Load dashboard.html
2. Verify Market Intel tab is active and shows 2 charts
3. Click "Reports" tab → should switch tabs
4. Click "Market Intel" tab → **charts should reappear** ✅
5. Repeat for all tabs (Benchmarks, Competitors, HCP)

### Step 3: Check Console
Open browser console (F12) and verify:
- ✅ No errors about "Cannot read properties of null"
- ✅ No warnings about "targetTab not found"
- ✅ Charts log "Creating Market Size Chart" when tab becomes active

## Comprehensive Test (5 minutes)

### Test 1: Tab Navigation
1. Start on Market Intel tab → ✅ Both charts visible
2. Navigate to each tab in sequence:
   - Market Intel → Reports → ✅
   - Reports → Benchmarks → ✅
   - Benchmarks → Competitors → ✅
   - Competitors → HCP Database → ✅
   - HCP Database → Market Intel → ✅ **Charts reappear**

### Test 2: Random Tab Jumping
1. Market Intel → Benchmarks → ✅
2. Benchmarks → Market Intel → ✅ Charts visible
3. Market Intel → HCP → ✅
4. HCP → Market Intel → ✅ Charts visible
5. Market Intel → Reports → Market Intel → ✅ Charts visible

### Test 3: Therapy Area Switching
1. On Market Intel tab, select different therapy area
2. ✅ Charts should update with new data
3. Switch to Reports tab
4. Switch back to Market Intel tab
5. ✅ Charts should still show the selected therapy area

### Test 4: Expand/Collapse
1. On Market Intel tab, click expand button (top right)
2. ✅ Charts should resize and use full width
3. Switch to Reports tab
4. Switch back to Market Intel tab
5. ✅ Charts should remain expanded
6. Click collapse button
7. ✅ Charts should resize back to normal

### Test 5: Multiple Cycles
Repeat tab switching 10+ times rapidly:
- Market Intel → Reports → Market Intel → Benchmarks → Market Intel
- ✅ Charts should consistently reappear
- ✅ No console errors

## Expected Behaviors

### ✅ Success Indicators
- Charts render on first load
- Charts reappear when returning to Market Intel tab
- No JavaScript errors in console
- Tab switching is smooth and instant
- Charts update when therapy area changes
- Expand/collapse works correctly

### ❌ Failure Indicators (Should NOT happen)
- Blank Market Intel tab after switching
- Console errors about "null" or "classList"
- Charts fail to update
- Tab switching stops working
- Console warnings about "targetTab not found"

## Diagnostic Console Messages

### What You Should See
```
Creating Market Size Chart - isExpanded: false
Market Size Chart - Container dimensions: {width: 800, height: 400}
createMarketSizeChart called: {therapyArea: "...", periodType: "Quarter"}
Creating Market Shares Chart - isExpanded: false
Switching to Market Intel tab, updating charts...
Canvas elements found: {marketSize: true, marketShare: true}
```

### What You Should NOT See
```
[tabs] targetTab not found
Cannot read properties of null (reading 'classList')
Market Size Chart canvas not found
Market Size Chart canvas is not visible
```

## What to Do If Tests Fail

### If Charts Don't Reappear
1. Check browser console for errors
2. Look for "[tabs] targetTab not found" warning
3. Verify you did a hard reload (Ctrl+Shift+R)
4. Check if JavaScript files are cached

### If Console Shows Errors
1. Note the exact error message
2. Check which file and line number
3. Verify all 3 files were updated:
   - js/app.js
   - dashboard.html
   - js/charts.js

### If Specific Tab Doesn't Work
1. Check data-target attribute in dashboard.html
2. Verify matching ID in tab content
3. Look for console warnings

## Browser Compatibility Test

Test in multiple browsers:
- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)

All should work identically.

## Mobile/Responsive Test

1. Open browser DevTools (F12)
2. Toggle device toolbar (mobile view)
3. Test tab switching on mobile
4. ✅ Should work the same as desktop

## Performance Test

1. Open browser DevTools → Performance tab
2. Start recording
3. Switch tabs 10 times rapidly
4. Stop recording
5. ✅ No performance issues or long tasks

## Automated Test Checklist

Copy and test each scenario:

```
[ ] Market Intel loads on first visit
[ ] Switch to Reports → back to Market Intel (charts appear)
[ ] Switch to Benchmarks → back to Market Intel (charts appear)
[ ] Switch to Competitors → back to Market Intel (charts appear)
[ ] Switch to HCP → back to Market Intel (charts appear)
[ ] Change therapy area on Market Intel (charts update)
[ ] Expand charts (charts resize)
[ ] Collapse charts (charts resize back)
[ ] No console errors throughout testing
[ ] Tab switching works smoothly 10+ times
```

## Sign-Off

After completing all tests:

**Tester Name**: ___________________  
**Date**: ___________________  
**Browser(s) Tested**: ___________________  
**All Tests Passed**: ☐ YES  ☐ NO  
**Notes**: ___________________

---

## Quick Reference

**Files Changed**: 
- `js/app.js`
- `dashboard.html` 
- `js/charts.js`

**Key Fix**: Added `data-target` attributes to tab buttons + null-safety checks

**Documentation**: `MARKET_INTEL_TAB_FIX_DEC17.md`
