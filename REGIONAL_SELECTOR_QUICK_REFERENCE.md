# Regional Selector - Quick Reference

## What Changed?
The State/UT and Zone selector now uses the same styling as the Therapy Area search box.

## Key Improvements

### ✅ Visual Consistency
- Matches therapy area selector styling exactly
- Gray italic placeholder text
- Black normal text when a value is selected
- Same border, padding, and focus effects

### ✅ Better UX
- Custom dropdown with 6-item limit (scrollable)
- Click chevron icon to open/close dropdown
- Type to search and filter options
- Clear visual separation between states and zones

### ✅ Enhanced Search
- Real-time filtering as you type
- Shows matching states and zones
- Dropdown appears automatically when typing

## How to Use

1. **Click the input** or **chevron icon** → Dropdown opens
2. **Type to search** → Options filter in real-time
3. **Click an option** → Selects and updates map
4. **Click outside** → Dropdown closes

## Technical Details

- **Width**: 320px (increased from 260px)
- **Max visible items**: 6 items
- **Item height**: 44px each
- **Max dropdown height**: 264px (44px × 6)
- **Scrollable**: Yes, when more than 6 items

## Styling Classes

- `.regional-selector` - The input field
- `.regional-selector.has-value` - When a value is selected
- `.regional-dropdown` - The dropdown container
- `.regional-option` - Individual dropdown items
- `.regional-option.zone-group` - Zone separator header

## Files Changed

1. `dashboard.html` - HTML structure
2. `css/style.css` - Styling rules
3. `js/regional-insights.js` - Dropdown logic

## Testing

All functionality working:
- ✅ Search and filter
- ✅ Select states
- ✅ Select zones
- ✅ View switching
- ✅ Map updating
- ✅ 6-item scroll limit
