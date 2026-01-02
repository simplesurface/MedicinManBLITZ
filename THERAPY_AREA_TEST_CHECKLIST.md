# Therapy Area Management - Testing Checklist

## 🧪 Complete Testing Guide

Use this checklist to verify the Therapy Area Management system is working correctly. Test in order from top to bottom.

---

## ✅ Pre-Testing Setup

- [ ] Log in as Administrator
- [ ] Navigate to Admin Dashboard
- [ ] Verify you can see "Manage Therapy Areas" in Quick Actions
- [ ] Verify "Advanced Therapy Areas" link in sidebar
- [ ] Open browser console (F12) to monitor for errors

---

## 📋 Test Suite 1: Basic Access & Display

### Test 1.1: Access the Tool
- [ ] Click "Manage Therapy Areas" button in Quick Actions
- [ ] Page loads successfully at `therapy-area-modal.html`
- [ ] Header shows "Therapy Area Management"
- [ ] "Back to Dashboard" button visible
- [ ] Blue "Add New Therapy Area" button visible

### Test 1.2: View Existing Therapy Areas
- [ ] Therapy areas list loads (may take a few seconds)
- [ ] Each therapy area shows:
  - [ ] Therapy area name
  - [ ] Total Records count
  - [ ] Statistics grid (4 boxes)
  - [ ] Blue Edit button
  - [ ] Red Delete button
- [ ] Statistics are accurate (verify against Database tab)

### Test 1.3: Expand Details
- [ ] Click "View detailed breakdown" on a therapy area
- [ ] Shows per-table record counts
- [ ] Numbers match total
- [ ] Click again to collapse

**Pass Criteria**: All therapy areas display correctly with accurate statistics

---

## 📋 Test Suite 2: Create New Therapy Area

### Test 2.1: Open Add Modal
- [ ] Click "Add New Therapy Area" button
- [ ] Modal appears with backdrop blur
- [ ] Modal title: "Add New Therapy Area"
- [ ] Input field is empty and focused
- [ ] Yellow warning box visible
- [ ] "Save Therapy Area" button enabled

### Test 2.2: Validation - Empty Name
- [ ] Leave name field empty
- [ ] Click "Save Therapy Area"
- [ ] Red error message appears: "Therapy area name cannot be empty"
- [ ] Modal stays open

### Test 2.3: Validation - Too Short
- [ ] Enter "AB" (2 characters)
- [ ] Click "Save Therapy Area"
- [ ] Red error message: "Must be at least 3 characters"

### Test 2.4: Validation - Invalid Characters
- [ ] Enter "Test@Area!" (special characters)
- [ ] Click "Save Therapy Area"
- [ ] Red error message: "Can only contain letters, numbers..."

### Test 2.5: Validation - Reserved Name
- [ ] Enter "All" or "None"
- [ ] Click "Save Therapy Area"
- [ ] Red error message: "This is a reserved name"

### Test 2.6: Validation - Duplicate Name
- [ ] Enter name of existing therapy area (e.g., "Cardiac/Cardiology")
- [ ] Click "Save Therapy Area"
- [ ] Red error message: "A therapy area with this name already exists"

### Test 2.7: Successful Creation
- [ ] Enter "Test Therapy Area"
- [ ] Click "Save Therapy Area"
- [ ] Modal closes
- [ ] Green success message appears
- [ ] "Test Therapy Area" appears in the list
- [ ] Shows 0 total records
- [ ] No JavaScript errors in console

### Test 2.8: Verify in User Dashboard
- [ ] Navigate to User Dashboard (`dashboard.html`)
- [ ] Click therapy area dropdown (top-left)
- [ ] "Test Therapy Area" appears in the list
- [ ] Can select it (even though no data exists yet)

**Pass Criteria**: Can create therapy area with proper validation and it appears across platform

---

## 📋 Test Suite 3: Edit Therapy Area

### Test 3.1: Edit New Therapy Area (No Data)
- [ ] Go back to Therapy Area Manager
- [ ] Find "Test Therapy Area"
- [ ] Click blue Edit button
- [ ] Modal opens with title "Edit Therapy Area"
- [ ] Input field pre-filled with "Test Therapy Area"
- [ ] Change to "Test Therapy Area - Updated"
- [ ] Click "Save Therapy Area"
- [ ] Modal closes immediately (no cascade needed, 0 records)
- [ ] Name updated in list
- [ ] Green success message appears

### Test 3.2: Edit Therapy Area with Data (If Available)
- [ ] Find a therapy area with data (e.g., "Cardiac/Cardiology")
- [ ] Note the "Total Records" count (e.g., 2,895)
- [ ] Click Edit button
- [ ] Change name slightly (e.g., add " - TEST" at end)
- [ ] Click "Save Therapy Area"
- [ ] **Progress modal appears**:
  - [ ] Shows title "Updating Therapy Area"
  - [ ] Shows spinning loader
  - [ ] Progress bar starts at 0%
  - [ ] Progress bar increases
  - [ ] Stats update: "X / 2,895 records processed"
- [ ] Wait for completion (may take 1-5 minutes for large datasets)
- [ ] Progress modal closes
- [ ] Green success message confirms update
- [ ] Name updated in list
- [ ] Total records count unchanged

### Test 3.3: Verify Cascade Update
- [ ] Go to Database tab in admin panel
- [ ] Check `market_size_growth` table
- [ ] Filter/search for updated therapy area name
- [ ] Records show NEW name (not old name)
- [ ] Repeat check for other tables if desired

### Test 3.4: Verify in User Dashboard
- [ ] Navigate to User Dashboard
- [ ] Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
- [ ] Therapy area dropdown shows UPDATED name
- [ ] Old name no longer appears
- [ ] Selecting therapy area loads correct data

### Test 3.5: Edit Back (Undo)
- [ ] Return to Therapy Area Manager
- [ ] Edit the therapy area again
- [ ] Change name back to original
- [ ] Wait for cascade update
- [ ] Verify reverted successfully

**Pass Criteria**: Editing updates therapy area name and cascades to all data tables

---

## 📋 Test Suite 4: Delete Therapy Area

### Test 4.1: Open Delete Modal
- [ ] Find "Test Therapy Area - Updated" (or your test therapy area)
- [ ] Click red Delete button
- [ ] Delete modal appears with red warning header
- [ ] Shows therapy area name
- [ ] Shows associated data statistics
- [ ] Two checkboxes visible (both unchecked by default)
- [ ] "Delete Therapy Area" button enabled

### Test 4.2: Delete Without Confirmation
- [ ] Leave both checkboxes unchecked
- [ ] Click "Delete Therapy Area"
- [ ] Error message appears: "Please confirm you understand this action is permanent"
- [ ] Modal stays open

### Test 4.3: Delete Therapy Area Only (Keep Data)
- [ ] Leave "Also delete all associated data" UNCHECKED
- [ ] Check "I understand this action is permanent"
- [ ] Click "Delete Therapy Area"
- [ ] Progress modal appears (if records exist)
- [ ] Wait for completion
- [ ] Success message appears
- [ ] Therapy area removed from list

### Test 4.4: Verify Deletion
- [ ] Therapy area no longer in list
- [ ] Go to User Dashboard
- [ ] Hard refresh browser
- [ ] Therapy area dropdown does NOT show deleted therapy area
- [ ] Go to Database tab
- [ ] Check data tables - records still exist (orphaned)

### Test 4.5: Create Test Therapy Area Again
- [ ] Add "Test Therapy Area For Complete Delete"
- [ ] Go to Database tab
- [ ] Manually add a test record to `benchmarks` table:
  ```json
  {
    "therapy_area": "Test Therapy Area For Complete Delete",
    "metric_name": "Test Metric",
    "metric_value": "100",
    "metric_unit": "%",
    "category": "test"
  }
  ```
- [ ] Return to Therapy Area Manager
- [ ] Verify "Test Therapy Area For Complete Delete" shows 1 total record

### Test 4.6: Delete Everything (Therapy Area + Data)
- [ ] Click Delete on "Test Therapy Area For Complete Delete"
- [ ] Check "Also delete all associated data"
- [ ] Check "I understand this action is permanent"
- [ ] Click "Delete Therapy Area"
- [ ] Progress modal appears
- [ ] Wait for completion
- [ ] Success message confirms deletion

### Test 4.7: Verify Complete Deletion
- [ ] Therapy area removed from list
- [ ] Go to Database tab
- [ ] Check `benchmarks` table
- [ ] Test record is GONE (deleted, not orphaned)
- [ ] Go to User Dashboard
- [ ] Therapy area not in dropdown

**Pass Criteria**: Delete operations work correctly with both keep-data and delete-data options

---

## 📋 Test Suite 5: Statistics & Monitoring

### Test 5.1: Accurate Counts
- [ ] Pick any therapy area with data
- [ ] Note "Total Records" count
- [ ] Go to Database tab
- [ ] Manually count records for that therapy area across tables
- [ ] Counts match between tool and database

### Test 5.2: Refresh Statistics
- [ ] Click "Refresh" button in Therapy Area Manager
- [ ] List reloads
- [ ] Statistics update
- [ ] No errors occur

### Test 5.3: Real-time Updates After Operations
- [ ] Create new therapy area
- [ ] List updates automatically (shows 0 records)
- [ ] Edit therapy area
- [ ] List updates automatically (record count unchanged)
- [ ] Delete therapy area
- [ ] Removed from list automatically

**Pass Criteria**: Statistics are accurate and update in real-time

---

## 📋 Test Suite 6: Error Handling

### Test 6.1: Network Error Simulation
- [ ] Open browser DevTools → Network tab
- [ ] Set throttling to "Offline"
- [ ] Try to save therapy area
- [ ] Error message appears
- [ ] Modal stays open
- [ ] Can retry after going back online

### Test 6.2: Invalid Data Response
- [ ] (Advanced) Modify API response to return invalid data
- [ ] Tool handles gracefully
- [ ] Error message shown
- [ ] No JavaScript crashes

### Test 6.3: Concurrent Edits
- [ ] Open Therapy Area Manager in two browser tabs
- [ ] Edit same therapy area in both tabs
- [ ] Save in first tab → succeeds
- [ ] Save in second tab → should succeed (last-write-wins)
- [ ] Refresh both tabs to see final state

**Pass Criteria**: Errors handled gracefully without crashes

---

## 📋 Test Suite 7: Integration Testing

### Test 7.1: Reports Assignment Integration
- [ ] Create new therapy area "Integration Test TA"
- [ ] Go to Admin Dashboard → Reports
- [ ] Click Edit on any report
- [ ] Scroll to "Therapy Area Assignment"
- [ ] "Integration Test TA" appears in checkboxes
- [ ] Can assign report to it
- [ ] Save report
- [ ] Go to User Dashboard
- [ ] Select "Integration Test TA" from dropdown
- [ ] Report appears in Reports tab

### Test 7.2: Data Upload Integration
- [ ] Go to Admin Dashboard → Data Upload
- [ ] Select any upload type (Market Data, HCP Locations, etc.)
- [ ] Therapy area dropdown includes your test therapy area
- [ ] Can select it for data upload

### Test 7.3: Data Management Tool Integration
- [ ] Go to Admin Dashboard
- [ ] Click "Database Admin Tool" (in Quick Actions or sidebar)
- [ ] Go to "Advanced Operations" → "Delete by Therapy Area"
- [ ] Therapy area dropdown includes your test therapy areas
- [ ] Can select them for filtering

**Pass Criteria**: New therapy areas integrate seamlessly with all admin tools

---

## 📋 Test Suite 8: UI/UX Testing

### Test 8.1: Responsive Design
- [ ] Resize browser window to mobile size (375px width)
- [ ] Layout adapts properly
- [ ] All buttons remain clickable
- [ ] Modals fit on screen
- [ ] Statistics grid stacks vertically

### Test 8.2: Keyboard Navigation
- [ ] Press Tab to navigate between buttons
- [ ] Press Enter to activate buttons
- [ ] Press Escape to close modals
- [ ] In add/edit modal, press Enter in text field to save

### Test 8.3: Visual Feedback
- [ ] Buttons show hover effects
- [ ] Therapy area cards elevate on hover
- [ ] Progress bar animates smoothly
- [ ] Success/error messages are clearly visible
- [ ] Color coding is consistent (blue=edit, red=delete, green=success)

### Test 8.4: Loading States
- [ ] Initial page load shows spinner
- [ ] Statistics load shows spinner per therapy area
- [ ] Modal operations show disabled button state
- [ ] Progress modal shows during long operations

**Pass Criteria**: UI is polished, responsive, and provides clear feedback

---

## 📋 Test Suite 9: Performance Testing

### Test 9.1: Large Dataset Handling
- [ ] If you have therapy area with 2,000+ records:
  - [ ] Edit operation completes within 5 minutes
  - [ ] Progress bar updates smoothly
  - [ ] Browser remains responsive
  - [ ] No memory leaks (check DevTools → Memory)

### Test 9.2: Multiple Therapy Areas
- [ ] If you have 20+ therapy areas:
  - [ ] List loads within 10 seconds
  - [ ] All statistics calculated
  - [ ] No pagination issues
  - [ ] Smooth scrolling

### Test 9.3: Rapid Operations
- [ ] Create therapy area quickly
- [ ] Immediately edit it
- [ ] No race conditions
- [ ] Operations complete successfully

**Pass Criteria**: Performs acceptably even with large datasets

---

## 📋 Test Suite 10: Browser Compatibility

### Test 10.1: Chrome/Edge
- [ ] All features work
- [ ] UI renders correctly
- [ ] No console errors

### Test 10.2: Firefox
- [ ] All features work
- [ ] UI renders correctly
- [ ] No console errors

### Test 10.3: Safari (if available)
- [ ] All features work
- [ ] UI renders correctly
- [ ] No console errors

**Pass Criteria**: Works across modern browsers

---

## 📊 Final Checklist Summary

### Critical Tests (Must Pass)
- [x] Can create therapy area
- [x] Can edit therapy area (with cascade)
- [x] Can delete therapy area
- [x] Statistics are accurate
- [x] Integrates with user dashboard
- [x] Validation prevents errors

### Important Tests (Should Pass)
- [ ] Performance acceptable with large data
- [ ] Error handling works
- [ ] Integration with other admin tools
- [ ] UI/UX is polished

### Nice-to-Have Tests (May Defer)
- [ ] Advanced concurrent editing scenarios
- [ ] Edge case network conditions
- [ ] Memory leak testing

---

## 🐛 Bug Reporting Template

If you find issues, document them with:

```
**Issue**: Brief description
**Steps to Reproduce**:
1. Step one
2. Step two
3. Step three

**Expected Behavior**: What should happen
**Actual Behavior**: What actually happened
**Browser**: Chrome 120 / Firefox 121 / etc.
**Screenshots**: (if applicable)
**Console Errors**: (copy from F12 console)
**Severity**: Critical / High / Medium / Low
```

---

## ✅ Sign-Off

Once all critical and important tests pass:

- [ ] Functionality verified by: _________________ Date: _________
- [ ] Documentation reviewed by: _________________ Date: _________
- [ ] Ready for production deployment

---

**Testing Duration**: Estimated 2-3 hours for complete suite  
**Quick Smoke Test**: ~15 minutes (Test Suites 1, 2.7, 3.1, 4.3 only)

**Last Updated**: December 11, 2024
