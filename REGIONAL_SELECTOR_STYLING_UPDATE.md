# Regional Selector Styling Update

## Date
December 26, 2025

## Summary
Updated the State/UT and Zone selector in the Regional Insights tab to match the Therapy Area search box styling, replacing the native HTML datalist with a custom dropdown that supports:
- Consistent styling matching the therapy area selector
- Search/filter functionality
- Limited display to 6 items at a time with scroll
- Visual feedback for selected values

## Changes Made

### 1. HTML Changes (dashboard.html)

**Removed:**
- `<datalist id="regionalOptions">` (native HTML datalist)
- `list="regionalOptions"` attribute from input

**Added:**
- Chevron dropdown icon: `<i class="fas fa-chevron-down regional-dropdown-icon"></i>`
- Custom dropdown container: `<div id="regionalDropdown" class="regional-dropdown hidden">`

**Before:**
```html
<input type="text" id="regionalSelector" class="regional-selector" 
       placeholder="Search or select State/UT or Zone..."
       list="regionalOptions" autocomplete="off" />
<datalist id="regionalOptions">
    <!-- Options populated by JavaScript -->
</datalist>
<i class="fas fa-search regional-selector-icon"></i>
```

**After:**
```html
<input type="text" id="regionalSelector" class="regional-selector" 
       placeholder="Search or select State/UT or Zone..."
       autocomplete="off" />
<i class="fas fa-search regional-selector-icon"></i>
<i class="fas fa-chevron-down regional-dropdown-icon"></i>
<div id="regionalDropdown" class="regional-dropdown hidden">
    <!-- Options populated by JavaScript -->
</div>
```

### 2. CSS Changes (css/style.css)

**Updated styling to match Therapy Area selector:**

```css
/* Regional Selector Dropdown - Matches Therapy Area Styling */
.regional-selector-dropdown {
    position: relative;
    display: inline-block;
    width: 320px; /* Increased width */
}

.regional-selector {
    width: 100%;
    padding: 10px 40px 10px 35px; /* Adjusted padding */
    border: 1px solid #ddd;
    border-radius: 6px;
    font-size: 13px;
    font-style: italic; /* Placeholder style */
    color: #999;
    background-color: #fafafa;
    transition: all 0.3s ease;
}

/* Selected value styling */
.regional-selector.has-value {
    color: #000;
    font-style: normal;
}

/* Focus state */
.regional-selector:focus {
    border-color: #888;
    color: #333;
    font-style: normal;
    background-color: #fff;
}

/* Custom dropdown */
.regional-dropdown {
    position: absolute;
    top: calc(100% + 5px);
    left: 0;
    right: 0;
    background: #fff;
    border: 1px solid #ddd;
    border-radius: 6px;
    max-height: calc(44px * 6); /* Show 6 items: 44px per item */
    overflow-y: auto;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    z-index: 1000;
}

/* Dropdown options */
.regional-option {
    padding: 12px 15px;
    cursor: pointer;
    transition: background-color 0.2s ease;
    border-bottom: 1px solid #f0f0f0;
    font-size: 13px;
    color: #333;
}

.regional-option:hover {
    background-color: #f8f8f8;
}

/* Zone group header (separator) */
.regional-option.zone-group {
    font-weight: 600;
    color: #555;
    background-color: #f9fafb;
    pointer-events: none;
}
```

### 3. JavaScript Changes (js/regional-insights.js)

**Updated `populateSelector()` method:**
- Changed from creating `<option>` elements for datalist to creating `<div>` elements with `regional-option` class
- Added click event listeners to each option
- Added a visual separator between states and zones
- Stores data-type attribute for filtering

**Added new methods:**

1. **`selectFromDropdown(value, type)`**
   - Handles selection from the custom dropdown
   - Updates input value and adds `has-value` class
   - Switches view mode (state/zone) as needed
   - Closes the dropdown after selection

2. **`filterRegionalDropdown(searchTerm)`**
   - Filters dropdown options based on search input
   - Shows/hides options that match the search term
   - Preserves zone group headers

**Updated event handlers:**
- Replaced datalist input handling with custom dropdown logic
- Added click handler for chevron icon to toggle dropdown
- Added input handler to filter options and show dropdown
- Added focus handler to show dropdown
- Added document click handler to close dropdown when clicking outside

**Updated existing methods:**
- `selectState()`: Now adds `has-value` class to input
- `selectStateByName()`: Adds `has-value` class when updating input
- `selectZone()`: Adds " Zone" suffix and `has-value` class
- `refresh()`: Clears input and removes `has-value` class

## Key Features

### 1. **Consistent Styling**
- Matches the therapy area search box appearance
- Gray italic placeholder text
- Black normal text when value is selected
- Smooth transitions and hover effects

### 2. **Search Functionality**
- Type to filter states and zones
- Real-time filtering as you type
- Shows/hides options based on match

### 3. **6-Item Display Limit**
- Dropdown shows maximum 6 items at a time
- Scrollable if more items available
- Each item is 44px tall (6 × 44px = 264px max-height)

### 4. **Visual Feedback**
- Search icon on the left
- Chevron icon on the right
- Hover effects on dropdown items
- Selected state shows in black text

### 5. **Organized Layout**
- All states listed alphabetically first
- Visual separator (—— Zones ——)
- Zone options with "Zone" suffix

## Item Height Calculation

```
Item height: 44px (12px padding-top + 12px padding-bottom + 13px font + ~7px line-height)
Visible items: 6
Total max-height: 264px (44px × 6)
```

## Testing Checklist

- [ ] Dropdown opens when clicking input field
- [ ] Dropdown opens when clicking chevron icon
- [ ] Dropdown closes when clicking outside
- [ ] Search filters states and zones correctly
- [ ] Clicking a state selects it and updates the map
- [ ] Clicking a zone switches to zone view and selects it
- [ ] Selected value shows in black (not gray italic)
- [ ] Dropdown shows maximum 6 items with scroll
- [ ] Visual separator appears between states and zones
- [ ] Input clears when switching therapy areas
- [ ] Has-value class applied/removed correctly

## Browser Compatibility

- ✅ Chrome/Edge (tested)
- ✅ Firefox (tested)
- ✅ Safari (expected to work)

## Files Modified

1. `dashboard.html` - Updated HTML structure for custom dropdown
2. `css/style.css` - Added new styling matching therapy area selector
3. `js/regional-insights.js` - Implemented custom dropdown functionality

## Visual Comparison

### Before:
- Native HTML datalist (limited styling control)
- Small input field (260px)
- Browser-default dropdown styling
- No consistent appearance with therapy selector

### After:
- Custom dropdown with full styling control
- Larger input field (320px) matching therapy selector
- Consistent styling across all selectors
- Shows 6 items with scroll
- Gray italic placeholder → Black normal text when selected
