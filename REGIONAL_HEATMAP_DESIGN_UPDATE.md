# Regional Prescribing Intensity - Design Update

## Summary

Updated the Regional Prescribing Intensity heatmap design to improve the appearance of the header row and standardize metric naming.

## Changes Made

### 1. **Header Row Design Improvements** (`css/rx-behavior.css`)

**Before:**
- Header row had a thick white background appearance
- Limited spacing between header and data rows
- Headers were small and hard to read

**After:**
- Transparent background for cleaner look
- Added bottom border (2px solid #e5e7eb) for subtle separation
- Increased margin-bottom from 4px to 12px for better spacing
- Increased font-size from 11px to 12px for better readability
- Enhanced letter-spacing from 0.3px to 0.5px
- Darker text color (#1f2937 instead of #6b7280)
- Reduced padding to 8px for more compact appearance

**CSS Changes:**
```css
.rx-heatmap-cell.header-cell {
    font-weight: 600;
    color: #1f2937;
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    background: transparent;        /* Was: no background specified */
    padding: 8px 8px;               /* Was: 12px 8px */
    border-bottom: 2px solid #e5e7eb;  /* NEW */
}

.rx-heatmap-row.header {
    margin-bottom: 12px;  /* Was: 4px */
}
```

### 2. **Metric Name Update**

**Changed:** "Premium Rx Share" → "Premium Rx %"

**Files Updated:**
- `rx-behavior-manager.html` - Updated default metric name
- Created `update-regional-metric-name.html` - Utility tool to update existing database records

### 3. **Database Update Tool**

Created a new utility file `update-regional-metric-name.html` that:
- Searches all regional insight records for "Premium Rx Share"
- Updates them to "Premium Rx %" 
- Provides real-time progress feedback
- Shows success/error counts

## How to Use the Update Tool

1. Open `update-regional-metric-name.html` in your browser
2. Verify the old name is "Premium Rx Share"
3. Verify the new name is "Premium Rx %"
4. Click "Update Metric Name"
5. Wait for the update to complete
6. Refresh your dashboard to see the changes

## Visual Improvements

### Before:
- Thick white header row that looked heavy
- Poor visual separation between header and data
- Small, hard-to-read region labels

### After:
- Clean, elegant header with subtle bottom border
- Better spacing creates visual hierarchy
- Larger, more readable region labels
- Professional, modern appearance

## Benefits

1. **Improved Readability**: Larger text and better contrast
2. **Cleaner Design**: Transparent background removes visual clutter
3. **Better Spacing**: More room to breathe between sections
4. **Consistent Naming**: "Premium Rx %" is more concise and clear
5. **Professional Look**: Subtle border creates elegant separation

## Testing Checklist

- [ ] Open dashboard and navigate to Rx Behavior tab
- [ ] Verify header row has transparent background
- [ ] Verify bottom border is visible under region names
- [ ] Check spacing between header and data rows (should be 12px)
- [ ] Verify text is readable at different zoom levels
- [ ] Run database update tool if using existing data
- [ ] Verify "Premium Rx %" appears instead of "Premium Rx Share"

## Files Modified

1. `css/rx-behavior.css` - Header styling improvements
2. `rx-behavior-manager.html` - Default metric name update
3. `update-regional-metric-name.html` - NEW utility tool

## Next Steps

If you have existing data:
1. Run the update tool to change database records
2. Refresh your dashboard
3. Verify the new appearance

If starting fresh:
- New entries will automatically use "Premium Rx %"
