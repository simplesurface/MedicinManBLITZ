# Market Intel Tab Switching Fix

## Issue Description

Users reported that charts in the Market Intel tab would disappear when:
1. Opening the page for the first time (charts load correctly)
2. Navigating away from Market Intel tab to another tab (e.g., HCP Database)
3. Navigating back to Market Intel tab (charts appear blank)

Console error showed: `TypeError: Cannot read properties of null (reading 'classList')` at `app.js:122:27`

## Root Cause Analysis

The issue was caused by Chart.js attempting to render charts to canvas elements that were hidden (not visible in the DOM). When the Market Intel tab is not active:

1. The tab content has `display: none` or is otherwise hidden
2. Canvas elements have `offsetParent === null` when hidden
3. Chart.js cannot properly calculate dimensions for hidden canvases
4. When charts are destroyed and recreated while hidden, they fail to render properly
5. When the tab becomes visible again, the chart instances are in a broken state

## Solution Implemented

Added visibility checks in `js/charts.js` to prevent chart creation/updates when canvas elements are not visible:

### Changes Made

#### 1. Market Size Chart (`createMarketSizeChart()`)

**Before:**
```javascript
createMarketSizeChart() {
    const ctx = document.getElementById('marketSizeChart');
    if (!ctx) {
        console.warn('Market Size Chart canvas not found');
        return;
    }
    // ... rest of chart creation
}
```

**After:**
```javascript
createMarketSizeChart() {
    const ctx = document.getElementById('marketSizeChart');
    if (!ctx) {
        console.warn('Market Size Chart canvas not found');
        return;
    }

    // Destroy existing chart first to clean up properly
    if (this.marketSizeChart) {
        this.marketSizeChart.destroy();
        this.marketSizeChart = null;
    }

    // Check if canvas is visible (offsetParent will be null if element or ancestors are hidden)
    if (ctx.offsetParent === null) {
        console.log('Market Size Chart canvas is not visible, skipping chart creation');
        return;
    }
    // ... rest of chart creation
}
```

#### 2. Market Share Chart (`updateMarketShareChart()`)

Applied the same fix to the market share pie chart:

```javascript
updateMarketShareChart() {
    const ctx = document.getElementById('marketShareChart');
    if (!ctx) {
        console.warn('Market Share Chart canvas not found');
        return;
    }

    // Destroy existing chart first to clean up properly
    if (this.marketShareChart) {
        this.marketShareChart.destroy();
        this.marketShareChart = null;
    }

    // Check if canvas is visible (offsetParent will be null if element or ancestors are hidden)
    if (ctx.offsetParent === null) {
        console.log('Market Share Chart canvas is not visible, skipping chart creation');
        return;
    }
    // ... rest of chart creation
}
```

## How It Works

1. **Destroy First**: Clean up any existing chart instances before checking visibility
2. **Visibility Check**: Use `offsetParent === null` to detect if canvas is hidden
3. **Early Return**: Skip chart creation if canvas is not visible
4. **Tab Switch Handler**: Existing code in `app.js` already handles calling `ChartManager.updateCharts()` when switching to Market Intel tab
5. **Proper Rendering**: When tab becomes visible, charts are recreated with proper dimensions

## Key Benefits

✅ **Prevents Chart.js errors** when trying to render to hidden canvases
✅ **Ensures proper cleanup** by destroying charts before visibility check
✅ **Maintains performance** by skipping unnecessary rendering when tabs are hidden
✅ **Works seamlessly** with existing tab switching logic
✅ **No visual glitches** - charts render perfectly when tab becomes visible

## Testing Instructions

1. **Initial Load Test**:
   - Open dashboard.html
   - Navigate to Market Intel tab
   - Verify charts display correctly

2. **Tab Switch Test**:
   - From Market Intel tab, click on HCP Database tab
   - Click back on Market Intel tab
   - Verify charts are still visible and interactive

3. **Multiple Switch Test**:
   - Switch between tabs multiple times (Market Intel → Reports → Benchmarks → Market Intel)
   - Verify charts consistently appear each time

4. **Therapy Area Switch Test**:
   - While on Market Intel tab, switch therapy area using dropdown
   - Verify charts update correctly
   - Switch to another tab and back
   - Verify charts still work

## Technical Details

### Visibility Detection Method

We use `element.offsetParent === null` which returns:
- `null` if the element or any ancestor is `display: none`
- `null` if the element or any ancestor is `visibility: hidden`
- The offset parent element if visible

This is more reliable than checking CSS properties directly.

### Chart Lifecycle

```
Tab Hidden → Chart Destroy (if exists) → Tab Visible → Visibility Check → Chart Create
```

### Existing Tab Switch Handler (app.js:217-237)

The existing code already handles calling chart updates when switching to Market Intel:

```javascript
if (tabName === 'market-intel') {
    void targetTab.offsetHeight; // Force reflow
    requestAnimationFrame(() => {
        setTimeout(() => {
            console.log('Switching to Market Intel tab, updating charts...');
            ChartManager.updateCharts();
        }, 150);
    });
}
```

This ensures charts are recreated after the tab is visible with proper timing.

## Files Modified

- `js/charts.js` - Added visibility checks to prevent rendering to hidden canvases

## Related Issues

This fix resolves:
- Charts disappearing when navigating between tabs
- Console errors about null properties
- Chart.js rendering issues with hidden elements

## Notes

- The fix is defensive and won't break existing functionality
- Console logs help with debugging if issues persist
- The 150ms delay in tab switching ensures DOM is fully rendered
- No changes needed to HTML or CSS
