# Sticky Header Testing Checklist

**Date**: December 12, 2025  
**Feature**: Sticky Header with Reduced Top Spacing

## Pre-Testing Setup
- [ ] Hard refresh browser (Ctrl+Shift+R or Cmd+Shift+R)
- [ ] Clear browser cache if needed
- [ ] Open `dashboard.html`

## Visual Tests

### 1. Top Spacing Reduction
- [ ] **Measure space** from browser top edge to header top
- [ ] Verify it's **~30px** (previously was 37.5px)
- [ ] Confirm header appears higher on page
- [ ] Check that it looks visually balanced (not too cramped)

### 2. Sticky Positioning
- [ ] **Before scrolling**: Header is in normal position
- [ ] **Start scrolling down**: Header moves with page initially
- [ ] **After scrolling**: Header "sticks" to top of browser window
- [ ] **Keep scrolling**: Header stays fixed at top
- [ ] **Scroll back up**: Header returns to normal flow

### 3. Header Content Visibility
- [ ] **Therapy title** "Cardiac/Cardiology" visible when scrolling
- [ ] **Therapy dropdown** accessible when scrolling
- [ ] **User info** and avatar visible when scrolling
- [ ] **All header buttons** remain functional

## Functional Tests

### 4. Therapy Area Dropdown
- [ ] Click dropdown while page is scrolled down
- [ ] Dropdown appears correctly below sticky header
- [ ] Can select different therapy area while scrolling
- [ ] Dropdown closes properly
- [ ] Page updates with new therapy data

### 5. User Menu
- [ ] Click user menu while page is scrolled down
- [ ] Menu appears correctly below sticky header
- [ ] All menu items clickable
- [ ] Menu closes properly

### 6. Content Interaction
- [ ] Content below header is not covered/hidden
- [ ] Can interact with charts while header is sticky
- [ ] Can expand/collapse Market Snapshot
- [ ] Can expand/collapse main content tabs
- [ ] All tabs (Reports, Benchmarks, HCP Database) work correctly

## Layout Tests

### 7. Header Alignment
- [ ] Header aligns correctly with container
- [ ] Header left edge matches container left edge
- [ ] Header right edge matches container right edge
- [ ] Header maintains proper padding (20px 30px)

### 8. Z-Index Verification
- [ ] Header stays **above** all content when scrolling
- [ ] Dropdown menus appear **above** charts
- [ ] No content overlaps header
- [ ] Tooltips don't overlap header

### 9. Expanded States
- [ ] Expand Market Snapshot → Header stays fixed
- [ ] Expand Reports tab → Header stays fixed
- [ ] Expand Benchmarks tab → Header stays fixed
- [ ] Expand HCP Database → Header stays fixed
- [ ] Collapse back → Header still works correctly

## Cross-Browser Tests

### 10. Browser Compatibility
- [ ] **Chrome**: Sticky header works
- [ ] **Firefox**: Sticky header works
- [ ] **Safari**: Sticky header works
- [ ] **Edge**: Sticky header works

### 11. Responsive Behavior
- [ ] Desktop (1920x1080): Works correctly
- [ ] Laptop (1366x768): Works correctly
- [ ] Large screens: Header doesn't break

## Performance Tests

### 12. Smooth Scrolling
- [ ] No lag when scrolling
- [ ] Header transition is smooth
- [ ] No flickering or jumping
- [ ] Scroll performance is good

## Edge Cases

### 13. Special Scenarios
- [ ] Refresh page while scrolled down → Header still sticky
- [ ] Navigate away and back → Header works
- [ ] Change therapy area → Header remains sticky
- [ ] Open different tabs → Header behaves consistently

### 14. Content Overflow
- [ ] Long content pages → Header stays fixed
- [ ] Short content pages → Header behaves normally
- [ ] No content → Header still displays correctly

## Acceptance Criteria

✅ **All tests must pass before marking as complete**

### Critical Requirements
1. Header reduces top spacing by 20% (7.5px reduction)
2. Header sticks to top when scrolling down
3. Therapy area name always visible during scroll
4. All header functionality works while sticky
5. No content is hidden or covered by header
6. Performance is smooth with no lag

### Success Metrics
- ✅ 0 visual bugs
- ✅ 0 functional issues
- ✅ 0 alignment problems
- ✅ Smooth user experience
- ✅ Works in all major browsers

## Issue Reporting

If any test fails:
1. Document the specific issue
2. Note browser and viewport size
3. Take screenshot if visual issue
4. Check browser console for errors
5. Report in format: `[Test #] [Browser] [Issue Description]`

## Sign-Off

**Tested By**: _________________  
**Date**: _________________  
**Status**: ☐ PASSED / ☐ FAILED  
**Notes**: _________________
