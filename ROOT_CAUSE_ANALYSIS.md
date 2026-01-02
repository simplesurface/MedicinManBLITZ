# Root Cause Analysis - Market Intel Tab Switching

## Symptoms
- Charts display correctly on initial page load (Market Intel tab is active by default)
- Charts disappear when switching away and back to Market Intel tab
- Console may show errors related to null properties

## Current Implementation

### Tab Switching Flow
```
1. User clicks different tab button
2. Remove 'active' class from all tabs (display: none)
3. Add 'active' class to clicked tab (display: block)
4. If Market Intel tab:
   - Force reflow: void targetTab.offsetHeight
   - requestAnimationFrame() + setTimeout(150ms)
   - Call ChartManager.updateCharts()
```

### Chart Update Flow
```
1. ChartManager.updateCharts() called
2. Calls createMarketSizeChart()
3. Calls setupMarketSharePeriodFilter()
4. Calls updateMarketShareChart()
```

### Chart Creation Flow (Current with my fix)
```
1. Get canvas element
2. Destroy existing chart if exists
3. Check if canvas is visible (offsetParent !== null)
4. If hidden: return early
5. If visible: Create new Chart.js instance
```

## Hypothesis: The Real Problem

### Theory 1: Chart.js Canvas Context Lost
When a canvas is hidden with `display: none`, Chart.js might lose the rendering context. When it becomes visible again, the canvas element exists and is visible, but Chart.js doesn't properly re-render.

**Evidence**:
- Charts work on initial load
- Charts don't work after being hidden and shown

**Solution**: Force canvas resize or use Chart.js update() instead of recreate

### Theory 2: Race Condition
The 150ms delay might not be enough for the browser to fully calculate canvas dimensions after `display: block` is applied.

**Evidence**:
- Timing-dependent behavior
- requestAnimationFrame + setTimeout combination

**Solution**: Use longer delay or different visibility detection method

### Theory 3: Chart.js Instance Not Properly Destroyed
Even though we call `destroy()`, Chart.js might leave behind event listeners or internal state that prevents re-creation.

**Evidence**:
- Multiple tab switches might compound the problem
- Chart instances stored in object properties

**Solution**: Clear all Chart.js references and use a fresh canvas

### Theory 4: Canvas Dimensions Are Zero
When canvas becomes visible, it might have width=0 or height=0 for a brief moment, causing Chart.js to fail silently.

**Evidence**:
- Chart.js requires non-zero dimensions
- CSS transitions might delay proper sizing

**Solution**: Verify canvas dimensions before creating chart

## Most Likely Root Cause

**Theory 4 seems most likely**: Canvas dimensions being zero or invalid when Chart.js tries to initialize.

### Why?
1. Canvas is hidden with `display: none`
2. When switched to `display: block`, browser needs time to calculate layout
3. Even with requestAnimationFrame + 150ms delay, canvas might not have proper dimensions
4. Chart.js creates chart but with invalid dimensions
5. Chart renders but is invisible (0x0 canvas)

## Proposed Solution

Instead of just checking if canvas is visible, we should:
1. Check if canvas exists
2. Check if canvas is visible
3. **Check if canvas has non-zero dimensions**
4. Only then create chart

Additionally:
1. Instead of destroying and recreating, try Chart.js `.update()` method
2. Or, force canvas resize after it becomes visible
3. Or, use `chart.resize()` explicitly

## Testing Plan
1. Add logs to check canvas dimensions when creating charts
2. Verify dimensions are non-zero before Chart.js initialization
3. Test with different delays (50ms, 150ms, 300ms)
4. Test Chart.js update() vs destroy/recreate approach
