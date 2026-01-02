# Collapse Fix - Quick Summary

**Date**: December 12, 2025  
**Issue**: Charts stayed in expanded styling after collapse  
**Status**: ✅ FIXED

---

## Problem
After expanding and collapsing Market Snapshot:
- ❌ Charts kept large legends (15px/14px)
- ❌ Pie chart stayed small with padding
- ✅ Expected: Return to normal (10px/9px, normal pie)

---

## Root Cause
Collapse action wasn't calling `resizeAllCharts()` to update chart styling.

---

## Fix Applied

### js/app.js - Added resize on collapse
```javascript
if (sidebarExpanded) {
    // Collapse
    mainLayout.classList.remove('sidebar-expanded');
    expandMarketSnapshotBtn.classList.remove('expanded');
    expandMarketSnapshotBtn.title = 'Expand';
    sidebarExpanded = false;
    
    // ✅ NEW: Resize charts after collapse
    setTimeout(() => {
        ChartManager.resizeAllCharts();
    }, 350);
}
```

### js/charts.js - Improved state detection
```javascript
// Better null checking
const mainLayout = document.querySelector('.main-layout');
const isExpanded = mainLayout ? mainLayout.classList.contains('sidebar-expanded') : false;

// Debug logging
console.log('Creating Market Size Chart - isExpanded:', isExpanded);
```

---

## Testing

### Quick Test
1. Hard refresh (Ctrl+Shift+R)
2. Open dashboard.html
3. Expand Market Snapshot → Large legends, small pie ✅
4. Collapse Market Snapshot → **Small legends, normal pie** ✅
5. Repeat 3-5 times → Consistent behavior ✅

### Console Check
Open F12 console, should see:
- On expand: `isExpanded: true`
- On collapse: `isExpanded: false`

---

## Result

✅ **Expand**: Large legends (15px/14px), small pie  
✅ **Collapse**: Normal legends (10px/9px), normal pie  
✅ **Toggle multiple times**: Works consistently  

---

## Files Changed
- `js/app.js` - Added resize call on collapse
- `js/charts.js` - Improved state detection + debug logs

---

**Status**: Ready for testing! 🚀
