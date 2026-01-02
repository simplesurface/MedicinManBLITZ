# Zone Cards Alignment Fix - Quick Reference

## Problem
Zone and state cards were **bottom-aligned** and would sink down when they had less content.

## Solution
Added explicit **top-alignment** using flexbox properties.

## CSS Changes

### 1. Container (`.regional-insights-content`)
```css
/* Added */
display: flex;
flex-direction: column;
align-items: stretch;
```

### 2. Cards (`.state-details-card`, `.zone-summary-card`)
```css
/* Added */
align-self: flex-start;  /* Top align */
width: 100%;             /* Full width */
margin-top: 0;           /* Changed from 10px */
```

## Visual Fix

### Before ❌
```
┌────────────┐
│            │
│  (empty)   │
│            │
│ ┌────────┐ │
│ │ Card   │ │ ← Sinks to bottom
│ └────────┘ │
└────────────┘
```

### After ✅
```
┌────────────┐
│ ┌────────┐ │
│ │ Card   │ │ ← Stays at top
│ └────────┘ │
│            │
│  (empty)   │
└────────────┘
```

## Result
- ✅ Cards always start at the top
- ✅ Consistent positioning
- ✅ No sinking or floating
- ✅ Better UX

## File Modified
- `css/style.css`
