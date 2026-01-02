# Chart Expanded Styling - Testing Checklist

**Date**: December 12, 2025  
**Feature**: Dynamic chart styling in expanded Market Snapshot

## Pre-Testing Setup

- [ ] **Hard refresh** browser (Ctrl+Shift+R or Cmd+Shift+R)
- [ ] **Clear cache** if needed
- [ ] Open **dashboard.html**
- [ ] Select **Cardiac/Cardiology** therapy area (or any therapy with data)

---

## Test 1: Normal State (Sidebar View)

### Market Size and Growth Chart
- [ ] Legend text is **small** (~10px)
- [ ] Legend is readable but compact
- [ ] Chart fills container height (~250px)
- [ ] All segments visible in legend

### Market Shares Chart  
- [ ] Legend text is **small** (~9px)
- [ ] Legend shows segment names with percentages
- [ ] Pie chart **fills most of container**
- [ ] Colors match Market Size chart
- [ ] Pie has minimal padding around it

**Expected**: Both charts display in compact sidebar format

---

## Test 2: Expand Market Snapshot

### Action
- [ ] Click **expand button** (↗️) on Market Snapshot header

### Market Size and Growth Chart
- [ ] Legend text is **MUCH LARGER** (~15px) - 150% increase
- [ ] Legend is easy to read from distance
- [ ] Text is bold and prominent
- [ ] Box width increased (18px)
- [ ] Spacing between legend items increased
- [ ] Chart container height increased (~450px)
- [ ] All segments still visible and readable

### Market Shares Chart
- [ ] Legend text is **MUCH LARGER** (~14px) - ~150% increase
- [ ] Legend matches size of Market Size legend
- [ ] Segment names and percentages very clear
- [ ] Box width increased (16px)
- [ ] Pie chart is **SMALLER** (40% reduction)
- [ ] **Large padding** visible around pie (100px left/right)
- [ ] More whitespace around the chart
- [ ] Pie doesn't dominate the space
- [ ] Better visual balance

**Expected**: Both charts show larger legends, pie is appropriately sized

---

## Test 3: Visual Consistency

### In Expanded State
- [ ] Both chart legends are **similar size** (15px vs 14px)
- [ ] Text is equally readable on both charts
- [ ] Visual hierarchy is consistent
- [ ] Pie chart size is balanced with space available
- [ ] Charts don't look "stretched" or "pixelated"
- [ ] Professional appearance maintained

---

## Test 4: Collapse Market Snapshot

### Action
- [ ] Click **collapse button** (↙️) to return to sidebar

### Market Size and Growth Chart
- [ ] Legend returns to **small size** (~10px)
- [ ] Chart returns to sidebar dimensions
- [ ] All functionality preserved

### Market Shares Chart
- [ ] Legend returns to **small size** (~9px)
- [ ] Pie chart **fills container again**
- [ ] Padding reduced back to normal
- [ ] Returns to compact view

**Expected**: Both charts return to original compact styling

---

## Test 5: Toggle Multiple Times

- [ ] Expand → Legends large, pie small ✅
- [ ] Collapse → Legends small, pie large ✅
- [ ] Expand → Legends large, pie small ✅
- [ ] Collapse → Legends small, pie large ✅
- [ ] Repeat 3-5 times to ensure consistency

**Expected**: Smooth transitions, no glitches, consistent behavior

---

## Test 6: Readability Test

### In Expanded View (from 3 feet away)
- [ ] Can easily read segment names in Market Size legend
- [ ] Can easily read segment names in Market Shares legend
- [ ] Can easily read percentages in pie chart legend
- [ ] No squinting required
- [ ] Text is crisp and clear

### In Normal View
- [ ] Legends are readable but smaller
- [ ] Appropriate for sidebar dimensions

**Expected**: Significant improvement in readability when expanded

---

## Test 7: Visual Balance Check

### In Expanded View
- [ ] Pie chart doesn't look **too large** ✅
- [ ] Pie chart has **appropriate whitespace** around it ✅
- [ ] Legend text is **prominent but not overwhelming** ✅
- [ ] Both charts look **professionally balanced** ✅
- [ ] Good use of the expanded space ✅

---

## Test 8: Data Accuracy

### Both States (Normal & Expanded)
- [ ] Segment names unchanged
- [ ] Percentages unchanged
- [ ] Colors unchanged
- [ ] Data values unchanged
- [ ] Only **styling** changes (size, padding)

**Expected**: Data integrity maintained, only visual changes

---

## Test 9: Therapy Area Switch

### Action
- [ ] Expand Market Snapshot
- [ ] Change therapy area (e.g., to Anti-Infectives)

### Verify
- [ ] Charts reload with new data
- [ ] Styling remains **expanded** (large legends, small pie)
- [ ] New data displays correctly
- [ ] Switch back to Cardiac/Cardiology
- [ ] Expanded styling still applies

**Expected**: Expanded styling persists across therapy changes

---

## Test 10: Period Toggle

### In Expanded State
- [ ] Toggle Market Size: Quarterly ↔ Yearly
- [ ] Legend remains **large** (15px)
- [ ] Chart updates with correct data
- [ ] Toggle Market Shares: Quarterly ↔ Yearly
- [ ] Legend remains **large** (14px)
- [ ] Pie remains **small** with padding
- [ ] Dropdown selection updates chart

**Expected**: Styling maintained when toggling period types

---

## Test 11: Browser Console

- [ ] Open browser console (F12)
- [ ] Check for JavaScript errors
- [ ] No errors when expanding
- [ ] No errors when collapsing
- [ ] No errors when toggling periods
- [ ] Charts recreate without warnings

**Expected**: Clean console, no errors

---

## Test 12: Cross-Browser Testing

### Chrome
- [ ] Expand/collapse works
- [ ] Legend sizing correct
- [ ] Pie sizing correct

### Firefox
- [ ] Expand/collapse works
- [ ] Legend sizing correct
- [ ] Pie sizing correct

### Safari (if available)
- [ ] Expand/collapse works
- [ ] Legend sizing correct
- [ ] Pie sizing correct

### Edge
- [ ] Expand/collapse works
- [ ] Legend sizing correct
- [ ] Pie sizing correct

**Expected**: Consistent behavior across all browsers

---

## Test 13: Performance

- [ ] Expand is **smooth** (no lag)
- [ ] Collapse is **smooth** (no lag)
- [ ] Chart recreation is **fast** (<350ms)
- [ ] No flickering during transitions
- [ ] No memory leaks (test 10+ expand/collapse cycles)

**Expected**: Excellent performance, smooth UX

---

## Test 14: Edge Cases

### With No Data
- [ ] Expand Market Snapshot with no data loaded
- [ ] No JavaScript errors
- [ ] Graceful handling

### With Single Segment
- [ ] Load data with only one segment
- [ ] Expand view
- [ ] Legend sizing still correct
- [ ] Pie chart still displays properly

**Expected**: Robust handling of edge cases

---

## Acceptance Criteria

✅ **All tests must pass**

### Critical Requirements
1. ✅ Legend font increases by ~150% when expanded
2. ✅ Pie chart reduces by ~40% when expanded  
3. ✅ Both charts update on expand/collapse
4. ✅ Styling returns to normal on collapse
5. ✅ No data loss or corruption
6. ✅ Smooth user experience

### Success Metrics
- **Readability**: Legends easily readable in expanded view
- **Balance**: Pie chart appropriately sized for space
- **Consistency**: Both chart legends similar size
- **Performance**: Smooth transitions (<350ms)
- **Stability**: No errors, no glitches

---

## Issue Reporting Template

If any test fails, document:

**Test Number**: ___  
**Browser**: ___  
**Issue**: ___  
**Expected**: ___  
**Actual**: ___  
**Screenshot**: (attach if visual issue)  
**Console Errors**: ___  

---

## Sign-Off

**Tested By**: _________________  
**Date**: _________________  
**Browser(s)**: _________________  
**Status**: ☐ PASSED / ☐ FAILED  

**Notes**: _____________________________________
_______________________________________________
_______________________________________________

---

## Quick Visual Check

### ✅ Normal State
- Small legends (10px, 9px)
- Large pie (fills container)

### ✅ Expanded State  
- **LARGE legends (15px, 14px)**
- **SMALL pie (100px padding left/right)**

If you see this, tests passed! 🎉
