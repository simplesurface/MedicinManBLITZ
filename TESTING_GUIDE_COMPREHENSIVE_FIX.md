# Testing Guide - Comprehensive Market Intel Tab Fix

## Quick Verification Test (2 minutes)

### Test 1: Basic Functionality ✅
1. Open `dashboard.html` in browser
2. Market Intel tab should be active by default
3. **Verify**: Both charts (Market Size and Market Share) are visible
4. Open browser console (F12)
5. Click "HCP Database" tab
6. Click "Market Intel" tab
7. **Expected Console Output**:
   ```
   Switching to Market Intel tab, updating charts...
   Canvas elements found: {marketSize: true, marketShare: true, ...}
   Market Size Chart - Container dimensions: {width: XXX, height: 400, ...}
   Creating Market Size Chart - isExpanded: false
   Market Share Chart - Container dimensions: {width: XXX, height: 400, ...}
   ```
8. **Verify**: Charts reappear and look normal

### Test 2: Multiple Switches ✅
1. Quickly switch between tabs 5 times:
   - Market Intel → Reports → Market Intel
   - Market Intel → Benchmarks → Market Intel  
   - Market Intel → Competitors → Market Intel
2. **Verify**: Charts appear every single time
3. **Verify**: No console errors

## Detailed Testing (10 minutes)

### Test 3: Dimension Validation 🔍
**Purpose**: Verify dimension checking works

1. Open browser console (F12)
2. Navigate away from Market Intel tab
3. Navigate back to Market Intel tab
4. **Check Console Logs** for:
   ```
   Market Size Chart - Container dimensions: {width: XXX, height: 400, ...}
   ```
5. **Verify**: Width is greater than 0 (e.g., 600-800px)
6. **Verify**: Height is 400 (as set in HTML)
7. **If you see**: "container has zero dimensions, retrying in 100ms..." followed by successful creation, that's PERFECT - the retry mechanism is working!

### Test 4: Slow Network/Browser Simulation 🐢
**Purpose**: Test retry mechanism

#### Method 1: Browser DevTools Throttling
1. Open DevTools (F12)
2. Go to Performance tab
3. Set CPU throttling to "6x slowdown"
4. Switch tabs multiple times
5. **Verify**: Charts still appear (may take slightly longer)
6. **Check Console**: You might see retry messages - this is expected and correct!

#### Method 2: Rapid Switching
1. Very quickly click: Market Intel → Reports → Market Intel (within 1 second)
2. **Verify**: Charts still render correctly
3. **Verify**: No errors in console

### Test 5: Chart Interactions ✅
**Purpose**: Verify charts are fully functional

1. On Market Intel tab:
   - Hover over chart data points → Tooltips should appear
   - Click "Quarterly" / "Yearly" toggle → Charts update
   - Click period dropdown for Market Shares → Chart updates
2. Switch to another tab and back
3. **Repeat all interactions above** → Everything should still work

### Test 6: Therapy Area Switching 🔄
**Purpose**: Verify data updates work correctly

1. On Market Intel tab, select different therapy area from dropdown
2. **Verify**: Charts update with new data
3. Switch to another tab
4. Switch back to Market Intel tab
5. **Verify**: Charts show the correct therapy area data
6. **Verify**: No blank or broken charts

### Test 7: Expand/Collapse 📐
**Purpose**: Verify expand functionality still works

1. On Market Intel tab, click expand button (↗️)
2. **Verify**: Content expands to full width
3. **Verify**: Charts resize properly
4. Click collapse button
5. **Verify**: Content returns to normal size
6. Switch to another tab and back
7. **Verify**: Charts still work in normal size

## Console Log Verification

### ✅ Expected Logs (Good Signs)

#### When Switching to Market Intel Tab:
```
Switching to Market Intel tab, updating charts...
Canvas elements found: {marketSize: true, marketShare: true, marketSizeVisible: true, marketShareVisible: true}
Market Size Chart - Container dimensions: {width: 750, height: 400, canvasWidth: 750, canvasHeight: 400}
Creating Market Size Chart - isExpanded: false
createMarketSizeChart called: {therapyArea: "Cardiac/Cardiology", periodType: "Quarter", subsegmentsCount: XX, ...}
Market Share Chart - Container dimensions: {width: 750, height: 400, canvasWidth: 750, canvasHeight: 400}
Creating Market Shares Chart - isExpanded: false
```

#### When Retry Mechanism Triggers (Also Good - Means It's Working):
```
Market Size Chart - Container dimensions: {width: 0, height: 0, canvasWidth: 0, canvasHeight: 0}
Market Size Chart container has zero dimensions, retrying in 100ms...
[After 100ms]
Market Size Chart - Container dimensions: {width: 750, height: 400, canvasWidth: 750, canvasHeight: 400}
Creating Market Size Chart - isExpanded: false
```

### ❌ Warning Logs (Need Investigation)

#### Container Dimensions Stuck at Zero:
```
Market Size Chart container has zero dimensions, retrying in 100ms...
Market Size Chart container has zero dimensions, retrying in 100ms...
Market Size Chart container has zero dimensions, retrying in 100ms...
[Continues repeatedly]
```
**Action**: Check CSS - container might have `height: 0` or `display: none` applied incorrectly

#### Canvas Not Found:
```
Market Size Chart canvas not found
```
**Action**: Verify canvas ID matches: `<canvas id="marketSizeChart"></canvas>`

#### Canvas Not Visible:
```
Market Size Chart canvas is not visible, skipping chart creation
```
**Action**: This is expected when tab is hidden. Only an issue if it happens when Market Intel tab is active.

## Browser Compatibility Testing

Test on multiple browsers:

### Chrome/Edge ✅
- [ ] Charts render on tab switch
- [ ] Dimension validation works
- [ ] Retry mechanism functions correctly

### Firefox 🦊
- [ ] Charts render on tab switch
- [ ] Dimension validation works
- [ ] Retry mechanism functions correctly

### Safari 🧭 (if available)
- [ ] Charts render on tab switch
- [ ] Dimension validation works
- [ ] Retry mechanism functions correctly

## Performance Testing

### Check for Memory Leaks 🧠
1. Open DevTools → Memory tab
2. Take heap snapshot
3. Switch tabs 20 times back and forth
4. Take another heap snapshot
5. **Verify**: Memory usage doesn't grow indefinitely

### Check CPU Usage 💻
1. Open Task Manager / Activity Monitor
2. Switch tabs multiple times
3. **Verify**: CPU usage returns to normal after tab switches
4. **Verify**: No constant high CPU usage

## Success Criteria ✅

All tests pass if:
- ✅ Charts appear every time Market Intel tab is activated
- ✅ Charts have proper dimensions (not tiny, not huge)
- ✅ Charts are fully interactive
- ✅ Console shows proper dimension values (width > 0, height > 0)
- ✅ No JavaScript errors in console
- ✅ Retry mechanism works when needed (occasional retry is GOOD)
- ✅ Performance is acceptable (no lag or freezing)

## Troubleshooting

### Problem: Charts Still Don't Appear
**Check**:
1. Console logs - what dimensions are reported?
2. Is retry happening? (If not, might be different issue)
3. Inspect canvas element in DevTools - does it exist?
4. Check CSS - is container styled correctly?

### Problem: Charts Are Tiny
**Check**:
1. Console logs - dimensions should be ~750x400
2. CSS on `.chart-container` - should have `height: 400px`
3. Parent container might have collapsed height

### Problem: Infinite Retry Loop
**Check**:
1. CSS on chart containers
2. Parent elements might have `height: 0` or `display: none`
3. Tab content might not have `display: block` when active

## Report Template

If issues persist, provide:
```
Browser: [Chrome/Firefox/Safari] Version: [XX]
OS: [Windows/Mac/Linux]
Screen Size: [1920x1080]

Console Logs:
[Paste relevant logs here]

Expected: [What should happen]
Actual: [What actually happens]

Screenshots: [If applicable]
```

---

**Fix Version**: Comprehensive Solution with Dimension Validation
**Date**: December 17, 2025
**Expected Result**: 100% reliable chart rendering on tab switches
