# HCP Segmentation Matrix - Bubble Chart Hover & Click Fix

**Date:** December 26, 2025  
**Component:** HCP Behavior Tab → HCP Segmentation Matrix (Bubble Chart)  
**Files Modified:** `js/rx-behavior.js`

---

## 🐛 Problem Description

The HCP Segmentation Matrix bubble chart had incorrect hover and click detection:

### Symptoms:
1. **Tooltip displays in wrong location** - Tooltip appeared when cursor was near but NOT directly over a bubble
2. **No tooltip when directly over bubble** - When cursor was precisely over a bubble, the tooltip would disappear
3. **Click detection issues** - Bubbles didn't respond to clicks when cursor was directly on them

### Root Cause:
The chart was using `mode: 'point'` with `intersect: true` for both interaction and tooltip detection. This setting is too strict for bubble charts and causes hit detection to work incorrectly with the bubble's radius.

---

## ✅ Solution Applied

### Changes Made:

**1. Updated Interaction Mode** (Line ~607-611):
```javascript
// BEFORE:
interaction: {
    mode: 'point',
    intersect: true
}

// AFTER:
interaction: {
    mode: 'nearest',
    intersect: false,
    axis: 'xy'
}
```

**2. Updated Tooltip Mode** (Line ~651-654):
```javascript
// BEFORE:
tooltip: {
    enabled: true,
    mode: 'point',
    intersect: true,

// AFTER:
tooltip: {
    enabled: true,
    mode: 'nearest',
    intersect: false,
```

---

## 🎯 How It Works Now

### `mode: 'nearest'`
- Chart.js finds the **closest data point** to the cursor position
- Works much better for bubble charts where the entire circular area should be interactive
- Considers the full radius of the bubble when detecting proximity

### `intersect: false`
- Hover/click detection doesn't require the cursor to be precisely on the data point center
- Instead, it finds the nearest bubble within a reasonable distance
- Much more forgiving and intuitive for users

### `axis: 'xy'`
- Considers both X and Y distances when calculating "nearest" bubble
- Ensures the closest bubble in 2D space is selected, not just along one axis

---

## 🧪 Expected Behavior After Fix

✅ **Hovering over any part of a bubble** → Tooltip appears with segment details  
✅ **Moving cursor away from bubble** → Tooltip disappears  
✅ **Clicking anywhere on a bubble** → Segment card activates and bubble highlights  
✅ **Natural, intuitive interaction** → Works as users expect without confusion  

---

## 📊 Bubble Chart Details

**Chart Type:** Bubble (Scatter with radius)  
**Data Points:** 5 HCP segments (KOL, Interv, Consult, GP, Diab-Card)  
**Bubble Radius:** 18px (uniform for all segments)  
**Axes:**
- X: Patient Volume (per day) - Range: 10-100
- Y: Influence Score - Range: 30-105

**Tooltip Content:**
- Segment Name
- Patient Volume: ~XX/day
- Influence Score: XX
- Generic Usage: XX%
- Top Driver: [driver name]

---

## 📝 Additional Notes

### Why This Matters:
Bubble charts are inherently different from line/bar charts because:
- Data points have **area** (radius), not just position
- Users expect to interact with the **entire circle**, not just the center point
- Visual feedback (cursor change, tooltip) should trigger for the **whole bubble**

### Technical Details:
- Chart.js `intersect: true` checks if cursor is **exactly over** the data point center
- For bubbles, this creates a frustrating UX where hovering over 90% of the bubble area does nothing
- `intersect: false` with `mode: 'nearest'` checks proximity instead, much better for spatial data

---

## 🔗 Related Files

- **Chart Implementation:** `js/rx-behavior.js` (lines 545-741)
- **HTML Structure:** `dashboard.html` (HCP Behavior Tab)
- **Data Manager:** `rx-behavior-manager.html`
- **Documentation:** `README.md` (Latest Updates section)
- **Size Update:** `BUBBLE_SIZE_REDUCTION.md` (30% radius reduction)

---

## ✨ User Experience Improvement

**Before:** 😤 Frustrating - tooltips appear in unexpected locations, clicking bubbles doesn't work  
**After:** 😊 Natural - hover and click work exactly as expected, intuitive interaction

This fix significantly improves the usability of the HCP Segmentation Matrix, making it easier for users to explore segment data and understand the relationship between patient volume and influence scores.
