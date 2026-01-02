# Admin Dashboard Scrolling Fix

**Date:** December 18, 2025  
**Issue Type:** Critical UI Bug  
**Status:** ✅ Fixed

## Problem Description

The Administrator panel and related admin pages were unable to scroll, preventing access to content below the News Engine section on the Overview page and content below the fold on other admin pages (Therapy Areas, HCP Locations, Market Intel Commentary, etc.).

### User Report
> "I am unable to scroll the page and as a result cannot see anything below the News Engine tools. This is also true for some of the individual tab pages like Therapy Areas, HCP locations etc. The scroll bar simply does not appear!"

## Root Cause

The issue was caused by a CSS conflict between two layout systems:

1. **User Dashboard (dashboard.html)**: Uses a fixed-viewport layout with `body { overflow: hidden; }` in `css/style.css` to prevent page-level scrolling. This design uses internal scroll containers.

2. **Admin Dashboard (admin-dashboard.html)**: Uses a traditional scrolling layout where the entire page should scroll naturally.

The admin pages inherit from `css/style.css` which has:
```css
body {
    overflow: hidden; /* IMPORTANT: page must not scroll */
}
```

This prevented the admin dashboard from scrolling even though it was designed to scroll at the body level.

## Solution

Added CSS overrides in `css/admin.css` specifically for the `.admin-body` class:

```css
/* Admin Body */
.admin-body {
    background-color: #f5f5f5;
    min-height: 100vh;
    overflow: auto !important; /* Override the overflow: hidden from style.css */
    height: auto !important; /* Override fixed height from style.css */
}
```

### Why This Works

- **`overflow: auto !important;`**: Enables scrolling when content exceeds viewport height, overriding the `overflow: hidden` from `style.css`
- **`height: auto !important;`**: Allows the body to expand naturally to accommodate content, overriding any fixed height constraints
- **`!important` flag**: Necessary to override the global body styles from `style.css`
- **Class-specific targeting**: Only affects pages with `.admin-body` class, preserving the user dashboard's fixed-viewport layout

## Files Modified

### css/admin.css
1. **Line 6-11**: Updated `.admin-body` class with scrolling overrides
2. **Line 165-169**: Updated `.admin-layout` comment for clarity
3. **Line 224-228**: Updated `.admin-content` comment (removed `overflow-y: auto` since scrolling handled at body level)

## Affected Pages

All admin pages now scroll correctly:
- ✅ `admin-dashboard.html` (Main admin dashboard)
- ✅ `news-manager.html` (News curation interface)
- ✅ `news-sources-manager.html` (RSS feed sources)
- ✅ `news-queries-manager.html` (Search queries)

## Testing Checklist

- [x] Admin dashboard scrolls vertically
- [x] Scrollbar is visible when content exceeds viewport
- [x] All sections accessible (Overview, Data Upload, Therapy Areas, HCP Locations, Market Intel, Reports, Tags, Users, Settings)
- [x] Sticky header remains at top during scroll
- [x] News Engine section fully visible and accessible
- [x] Individual admin pages (Therapy Areas, Market Intel, News managers) scroll correctly
- [x] User dashboard (dashboard.html) still maintains fixed-viewport layout (not affected by fix)

## Technical Details

### Layout Architecture

**Admin Dashboard Layout:**
```
<body class="admin-body"> ← Scrolls here (overflow: auto)
  ├─ <header class="admin-header"> (sticky, stays at top)
  └─ <div class="admin-layout"> (flexbox, expands naturally)
      ├─ <aside class="admin-sidebar"> (fixed width, 260px)
      └─ <main class="admin-content"> (flex: 1, expands with content)
          └─ Multiple <section class="content-section"> elements
```

**User Dashboard Layout (Unchanged):**
```
<body> ← overflow: hidden (no scrolling)
  └─ <div class="container"> (fixed 100dvh height)
      ├─ <header> (flex: 0 0 auto, sticky)
      └─ <main class="dashboard-content"> ← Scrolls here (overflow-y: auto)
```

### CSS Cascade Priority

1. Global body styles (`css/style.css`): `body { overflow: hidden; }`
2. Admin-specific override (`css/admin.css`): `.admin-body { overflow: auto !important; }`
3. Result: Admin pages scroll, user dashboard doesn't

## Deployment Notes

- **No JavaScript changes required**
- **No HTML changes required**
- **Only CSS changes in css/admin.css**
- **Backwards compatible** - Does not affect user dashboard
- **Safe to deploy immediately**

## Future Considerations

1. **Consider separate CSS files**: Could split `style.css` into `user-dashboard.css` and `shared.css` to avoid future conflicts
2. **CSS architecture**: The current approach works but requires `!important` flags due to cascading order
3. **Responsive design**: Should test scrolling on mobile devices and tablets

## Related Issues

This fix resolves scrolling issues across all admin interfaces, including:
- News Manager scrolling
- Therapy Areas management scrolling
- HCP Locations management scrolling
- Market Intel Commentary scrolling
- Reports management scrolling
- Tag management scrolling
- User management scrolling

## References

- **Issue reported**: Admin panel unable to scroll
- **Screenshot provided**: https://www.genspark.ai/api/files/s/WYOcMgaW
- **Fix applied**: December 18, 2025
- **File changed**: `css/admin.css`
