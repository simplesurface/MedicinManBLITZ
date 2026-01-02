# Investigation Plan - Market Intel Tab Switching Issue

## Current Status
User reports that charts still disappear when switching tabs. Need to investigate systematically.

## Phase 1: Understand the Current Behavior

### 1.1 Examine the Error Messages
- [x] Analyze console screenshot
- **Finding**: Error is in `map.js:222:4` - "Cannot read properties of null (reading 'classic')"
- **This is NOT about the Market Intel charts** - it's about the HCP Database map!

### 1.2 Check Current Tab Switching Code
- [ ] Read the complete tab switching implementation in app.js
- [ ] Understand what happens when switching TO Market Intel tab
- [ ] Understand what happens when switching AWAY FROM Market Intel tab
- [ ] Check if there are any event listeners that might be causing issues

### 1.3 Check Chart Initialization
- [ ] When are charts first initialized?
- [ ] What triggers chart updates?
- [ ] Are there any global event listeners on charts?

## Phase 2: Identify All Possible Causes

### 2.1 Chart.js Canvas Issues
- [ ] Canvas elements being destroyed and recreated?
- [ ] Canvas context being lost?
- [ ] Chart.js instances not properly destroyed?

### 2.2 Tab Content Visibility Issues
- [ ] CSS display properties affecting canvas rendering?
- [ ] Timing issues with DOM visibility?
- [ ] Race conditions between tab switch and chart render?

### 2.3 State Management Issues
- [ ] AppState not properly maintaining chart state?
- [ ] Chart options/data being lost?
- [ ] Event listeners being removed/not re-attached?

### 2.4 Chart.js Specific Issues
- [ ] Chart.js resize observers not working?
- [ ] Chart.js responsive mode issues?
- [ ] Chart.js destroy/recreate cycle problems?

## Phase 3: Reproduce and Debug

### 3.1 Add Comprehensive Logging
- [ ] Add logs at every step of tab switching
- [ ] Log canvas element state
- [ ] Log Chart.js instance state
- [ ] Log AppState data availability

### 3.2 Test Different Scenarios
- [ ] Direct navigation to Market Intel tab
- [ ] Switch away and back immediately
- [ ] Switch away, wait, then back
- [ ] Multiple rapid switches

## Phase 4: Root Cause Analysis

### 4.1 Canvas Element Investigation
- [ ] Does canvas element exist after tab switch?
- [ ] Does canvas have proper dimensions?
- [ ] Is canvas visible (display, opacity, etc)?

### 4.2 Chart.js Instance Investigation
- [ ] Is chart instance properly destroyed?
- [ ] Is new chart instance created?
- [ ] Does Chart.js have the correct context?

### 4.3 Data Investigation
- [ ] Is chart data available when rendering?
- [ ] Are chart options correct?
- [ ] Are datasets properly formatted?

## Phase 5: Potential Solutions

### 5.1 Canvas Management
- **Option A**: Never destroy canvas, only update chart data
- **Option B**: Completely recreate canvas element on tab switch
- **Option C**: Use Chart.js update() instead of destroy/recreate

### 5.2 Timing Solutions
- **Option A**: Increase delay before chart rendering
- **Option B**: Use MutationObserver to detect when tab is visible
- **Option C**: Use IntersectionObserver for canvas visibility

### 5.3 Chart.js Best Practices
- **Option A**: Use Chart.js resize() method
- **Option B**: Set maintainAspectRatio properly
- **Option C**: Use Chart.js animation callbacks

## Phase 6: Implementation Priority

1. **High Priority**: Fix chart disappearing issue
2. **Medium Priority**: Optimize performance
3. **Low Priority**: Add better error handling

## Next Steps
1. Start with Phase 1.2 - Read complete tab switching code
2. Add comprehensive logging (Phase 3.1)
3. Identify root cause (Phase 4)
4. Implement solution (Phase 5)
5. Test thoroughly

---

**Status**: Investigation Starting
**Date**: December 17, 2025
