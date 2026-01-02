# Therapy Area Reordering Feature

**Date**: December 19, 2024  
**Status**: ✅ COMPLETE

---

## Overview

Added drag-and-drop reordering functionality to the Therapy Area Management utility, allowing administrators to control the order in which therapy areas appear in all dropdowns and filters across the platform.

---

## Features

### 1. Drag-and-Drop Reordering
- Click **"Reorder"** button to enter reorder mode
- Drag therapy areas to change their position
- Changes save automatically
- Visual feedback during drag operations
- Order numbers displayed on each card

### 2. Automatic Sorting
All therapy area dropdowns across the platform now respect the custom order:
- User Dashboard therapy area selector
- Admin Dashboard therapy area filters
- News Manager therapy area dropdown
- Report assignment checkboxes
- HCP Database filters
- And all other locations

---

## How to Use

### Reordering Therapy Areas

1. **Navigate to Therapy Area Management**
   - Go to Admin Dashboard → Therapy Area Management
   - Or open `therapy-area-modal.html` directly

2. **Enter Reorder Mode**
   - Click the **"Reorder"** button (top right of the list)
   - Button changes to **"Done Reordering"**
   - Drag handles appear on each card
   - Blue left border indicates reorder mode is active

3. **Drag to Reorder**
   - Grab the grip icon (⋮⋮) on the left of any card
   - Drag up or down to new position
   - Drop to place in new position
   - Order saves automatically

4. **Exit Reorder Mode**
   - Click **"Done Reordering"** button
   - Or simply navigate away (changes are already saved)

---

## Technical Implementation

### Database Schema Update

Added `display_order` field to `therapy_areas` table:

```
therapy_areas:
  - id (text): Unique identifier
  - therapy_name (text): Name of the therapy area
  - display_order (number): Order in dropdowns (lower = higher priority) ← NEW
```

### Files Modified

| File | Changes |
|------|---------|
| `therapy-area-modal.html` | Added drag-and-drop UI, reorder mode, visual feedback |
| `js/therapy-area-manager.js` | Added sorting by display_order, support for order in createTherapyArea |
| `js/data.js` | Updated `getTherapyAreas()` to sort by display_order |
| `js/news-engine-service.js` | Updated `getTherapyAreas()` to sort by display_order |
| `news-worker/src/config.js` | Updated `loadTherapyAreas()` to sort by display_order |

### Sorting Logic

All locations use the same sorting logic:
```javascript
// Sort by display_order (nulls last), then by name
data.sort((a, b) => {
    const orderA = a.display_order ?? 9999;
    const orderB = b.display_order ?? 9999;
    if (orderA !== orderB) return orderA - orderB;
    return (a.therapy_name || '').localeCompare(b.therapy_name || '');
});
```

---

## User Experience

### Before
- Therapy areas sorted alphabetically or by creation date
- Important therapy areas might be buried in the list
- Users had to scroll to find commonly used areas

### After
- Administrators can prioritize important therapy areas
- Most-used therapy areas appear at the top
- Consistent ordering across the entire platform
- Better user experience for both admins and end users

---

## Affected Dropdowns

The custom ordering now applies to:

1. **User Dashboard**
   - Therapy Area selector (header)
   - HCP Database therapy filter

2. **Admin Dashboard**
   - Data Management therapy filter
   - Report assignment therapy checkboxes
   - Market Data upload therapy selector
   - Benchmark Data therapy selector

3. **News Module**
   - News Manager therapy filter
   - News Queries therapy dropdown
   - News Sources therapy scope

4. **Other**
   - Therapy Area Management list itself
   - Any future features using therapy areas

---

## Migration Notes

### Existing Data
- Existing therapy areas without `display_order` will sort after those with orders
- They will be sorted alphabetically among themselves
- Simply reorder once to assign display_order values to all

### New Therapy Areas
- New therapy areas are automatically assigned the next display_order value
- They appear at the end of the list by default
- Can be reordered immediately after creation

---

## Testing Checklist

- [x] Reorder mode toggle works
- [x] Drag and drop functions correctly
- [x] Order saves to database
- [x] Order persists after page refresh
- [x] User Dashboard dropdown respects order
- [x] Admin Dashboard dropdowns respect order
- [x] News Manager dropdown respects order
- [x] New therapy areas get proper display_order
- [x] Existing therapy areas without order sort correctly

---

**Last Updated**: December 19, 2024
