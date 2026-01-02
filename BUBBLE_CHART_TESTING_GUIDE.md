# HCP Bubble Chart - Interactive Testing Guide

**Component:** HCP Segmentation Matrix  
**Tab:** HCP Behavior  
**Fix Date:** December 26, 2025

---

## 🎯 Testing Objective

Verify that bubble chart hover and click interactions now work correctly after fixing the Chart.js interaction mode configuration.

---

## 📋 Pre-Test Setup

### Prerequisites:
- [ ] Dashboard is accessible
- [ ] HCP Behavior tab has data for at least one therapy area
- [ ] Browser: Chrome, Firefox, Safari, or Edge (modern version)
- [ ] Screen size: Desktop or tablet (minimum 1024px width recommended)

### Access Steps:
1. Open the dashboard application
2. Select a therapy area that has HCP Behavior data (e.g., "Cardiac")
3. Navigate to **HCP Behavior** tab
4. Scroll to **HCP Segmentation Matrix** chart (bubble chart)
5. You should see 5 colored bubbles representing different HCP segments

---

## ✅ Test Cases

### **TEST 1: Hover Over Bubble Center** 🎯

**Steps:**
1. Locate the **blue KOL bubble** (usually top-left area)
2. Move mouse cursor to the **exact center** of the bubble
3. Hold cursor still for 1 second

**Expected Result:**
- ✅ Tooltip appears showing segment details
- ✅ Tooltip content includes:
  - Segment name (e.g., "Key Opinion Leaders")
  - Patient Volume: ~XX/day
  - Influence Score: XX
  - Generic Usage: XX%
  - Top Driver: [driver name]
- ✅ Cursor changes to **pointer** (hand icon)

**Pass/Fail:** ⭕ PASS / ❌ FAIL

---

### **TEST 2: Hover Over Bubble Edge** 🎯

**Steps:**
1. Locate the **red Interv bubble**
2. Move mouse cursor to the **edge/perimeter** of the bubble
3. Hold cursor still for 1 second

**Expected Result:**
- ✅ Tooltip appears (same as Test 1)
- ✅ Cursor changes to **pointer**
- ✅ No difference between edge and center behavior

**Pass/Fail:** ⭕ PASS / ❌ FAIL

---

### **TEST 3: Hover Away from Bubble** 🎯

**Steps:**
1. Hover over any bubble to show tooltip
2. Move cursor **away** from the bubble (into empty chart area)
3. Move at least 30 pixels away

**Expected Result:**
- ✅ Tooltip **disappears** smoothly
- ✅ Cursor returns to **default** (arrow icon)
- ✅ No lingering tooltip

**Pass/Fail:** ⭕ PASS / ❌ FAIL

---

### **TEST 4: Click on Bubble Center** 🖱️

**Steps:**
1. Locate the **teal Consult bubble**
2. Position cursor at **center** of bubble
3. Single **left-click**

**Expected Result:**
- ✅ Segment card below chart **highlights** with blue border
- ✅ Clicked bubble gets **thicker border** (4px)
- ✅ Other bubbles **fade** to lower opacity
- ✅ AI insight box updates with segment-specific recommendation

**Pass/Fail:** ⭕ PASS / ❌ FAIL

---

### **TEST 5: Click on Bubble Edge** 🖱️

**Steps:**
1. Click the **purple GP bubble** on its **edge/perimeter**
2. Single left-click

**Expected Result:**
- ✅ Same behavior as Test 4 (segment selects correctly)
- ✅ No difference between edge and center click

**Pass/Fail:** ⭕ PASS / ❌ FAIL

---

### **TEST 6: Click Legend Item** 🏷️

**Steps:**
1. Scroll to bottom of chart where legend shows (KOL, Interv, Consult, etc.)
2. Click on any legend label text or color box
3. Observe chart and segment cards

**Expected Result:**
- ✅ Corresponding segment card highlights
- ✅ Bubble emphasizes (same as clicking bubble directly)
- ✅ Other bubbles fade

**Pass/Fail:** ⭕ PASS / ❌ FAIL

---

### **TEST 7: Deselect Segment** 🖱️

**Steps:**
1. Select any segment (bubble or card should be highlighted)
2. Click the **same segment** again (bubble or card)
3. Observe chart state

**Expected Result:**
- ✅ Segment card **loses** blue highlight
- ✅ All bubbles return to **normal opacity**
- ✅ Bubble borders return to **normal thickness** (2px)
- ✅ AI insight box shows generic message

**Pass/Fail:** ⭕ PASS / ❌ FAIL

---

### **TEST 8: Hover Between Two Bubbles** 🎯

**Steps:**
1. Locate two bubbles that are close together (e.g., Consult and Diab-Card)
2. Position cursor **exactly between** the two bubbles
3. Hold still for 1 second

**Expected Result:**
- ✅ Tooltip shows for the **closest** bubble
- ✅ Only ONE tooltip appears (not two)
- ✅ Correct segment name in tooltip

**Pass/Fail:** ⭕ PASS / ❌ FAIL

---

### **TEST 9: Rapid Hover (Stress Test)** 🎯

**Steps:**
1. Move cursor rapidly across all 5 bubbles
2. Don't pause on any bubble
3. Move cursor in sweeping motion

**Expected Result:**
- ✅ Tooltips appear/disappear **smoothly**
- ✅ No tooltip "sticking" or freezing
- ✅ No JavaScript errors in console
- ✅ Performance is smooth (no lag)

**Pass/Fail:** ⭕ PASS / ❌ FAIL

---

### **TEST 10: Browser Compatibility** 🌐

**Steps:**
1. Repeat Tests 1-5 in **different browser**
2. Test in at least 2 browsers (e.g., Chrome + Firefox)

**Browsers Tested:**
- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge

**Expected Result:**
- ✅ All tests pass in all browsers
- ✅ Consistent behavior across browsers

**Pass/Fail:** ⭕ PASS / ❌ FAIL

---

## 📊 Test Results Summary

### Overall Results:

| Test # | Test Name | Status | Notes |
|--------|-----------|--------|-------|
| 1 | Hover center | ⭕/❌ | |
| 2 | Hover edge | ⭕/❌ | |
| 3 | Hover away | ⭕/❌ | |
| 4 | Click center | ⭕/❌ | |
| 5 | Click edge | ⭕/❌ | |
| 6 | Legend click | ⭕/❌ | |
| 7 | Deselect | ⭕/❌ | |
| 8 | Between bubbles | ⭕/❌ | |
| 9 | Rapid hover | ⭕/❌ | |
| 10 | Browser compat | ⭕/❌ | |

**Tests Passed:** ___ / 10  
**Tests Failed:** ___ / 10  
**Success Rate:** ___%

---

## 🐛 Bug Reporting Template

If any test fails, use this template to report:

```
**Bug Title:** Bubble Chart - [Brief description]

**Test Case:** TEST X - [Test name]

**Expected Behavior:**
[What should happen]

**Actual Behavior:**
[What actually happened]

**Steps to Reproduce:**
1. [Step 1]
2. [Step 2]
3. [Step 3]

**Browser:** [Chrome 120 / Firefox 121 / etc.]
**Screen Size:** [1920x1080 / etc.]
**Therapy Area:** [Cardiac / Diabetes / etc.]

**Screenshots:** [Attach if possible]

**Console Errors:** [Check browser console, paste any errors]

**Severity:** Critical / High / Medium / Low
```

---

## ✨ Success Criteria

**This fix is successful if:**
- ✅ All 10 tests PASS
- ✅ No JavaScript console errors
- ✅ Smooth, intuitive interaction
- ✅ Professional feel that matches user expectations

**Acceptance Threshold:** 10/10 tests must pass ✅

---

## 🔧 Troubleshooting

### Issue: Tooltips still not showing
**Solution:**
1. Clear browser cache (Ctrl+Shift+Delete)
2. Hard refresh page (Ctrl+Shift+R / Cmd+Shift+R)
3. Verify Chart.js library loaded (check browser console)
4. Check if `js/rx-behavior.js` was updated correctly

### Issue: Clicks not working
**Solution:**
1. Verify segment cards exist below chart
2. Check browser console for JavaScript errors
3. Ensure therapy area has HCP behavior data loaded
4. Try different browser

### Issue: Performance lag
**Solution:**
1. Close other browser tabs
2. Check CPU usage
3. Test on different device
4. Verify large dataset isn't causing issue

---

## 📞 Support

**Technical Contact:** Development Team  
**Documentation:** See `BUBBLE_CHART_FIX_INDEX.md` for complete docs  
**Interactive Demo:** Open `test-bubble-hover-fix.html` in browser

---

## ✅ Testing Certification

**Tested By:** _______________________  
**Date:** _______________________  
**Time Spent:** _______ minutes  
**Result:** PASS ✅ / FAIL ❌  
**Signature:** _______________________

**Comments:**
```
[Add any additional observations or feedback here]
```

---

**Document Version:** 1.0  
**Last Updated:** December 26, 2025  
**Status:** Ready for QA Testing
