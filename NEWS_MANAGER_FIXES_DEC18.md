# News Manager Fixes - December 18, 2025

## Latest Fixes (Session 2)

### Issue: Therapy Area Dropdown Showing Blank
**Status: ✅ FIXED**

**Root Cause**: The `therapy_areas` table uses field name `therapy_name`, but the code was looking for `name`.

**Fix**: Updated `NewsEngineService.getTherapyAreas()` to map `therapy_name` to `name` for consistency.

### Feature: "All Therapy Areas" Option
**Status: ✅ IMPLEMENTED**

Added a new option to assign news items to appear in ALL therapy areas:
- Select "📢 All Therapy Areas (shows everywhere)" in the Therapy Area dropdown
- Items with `therapy_area: 'All'` will appear in the News & Updates widget regardless of which therapy area is selected
- Visual indicator: Blue pill with "📢 All Areas" text
- Available in both Edit drawer and Manual Add modal

### Files Modified:
- `js/news-engine-service.js` - Fixed `getTherapyAreas()` field mapping
- `js/news-manager.js` - Added "All Therapy Areas" option to dropdowns, visual indicators
- `js/data.js` - Updated frontend filtering to include items with `therapy_area: 'All'`
- `css/news-admin.css` - Added `.nm-pill-all` styling

---

## Issues Investigated (Session 1)

### Issue 1: Published items showing 'Publish' instead of 'Unpublish' button
**Status: ✅ ALREADY FIXED (verified)**

The `js/news-manager.js` code already has the `getActionButtonsForItem()` function (lines 521-583) that correctly shows context-appropriate buttons based on item status:
- **Published items**: "Unpublish" and "Reject" buttons
- **Needs Review items**: "Publish" and "Reject" buttons  
- **Queued items**: "Publish", "Review", and "Reject" buttons
- **Rejected items**: "Publish" and "To Review" buttons

### Issue 2: Review button not working
**Status: ✅ CODE IS CORRECT (verified)**

The review action at line 606-608 correctly sets `patch = { status: 'needs_review' }` and the API call properly patches the item. The button should work as expected.

### Issue 3: Published articles not appearing in frontend widget
**Status: ⚠️ ROOT CAUSE IDENTIFIED & IMPROVED**

**Root Cause**: The frontend News & Updates widget filters articles by BOTH:
1. `status === 'published'`
2. `therapy_area === currentTherapyArea` (case-insensitive match)

When articles are fetched from RSS feeds:
- They start with `status: 'queued'` (by design - for admin review)
- They get `therapy_area: 'General'` if the source has no therapy_scopes configured

**Result**: When you publish an article with `therapy_area: 'General'`, it won't appear in the frontend widget because the widget filters by the current therapy area (e.g., 'Cardiac/Cardiology').

## Fixes Applied

### 1. Therapy Area Warning on Publish
**File**: `js/news-manager.js`

Added a validation check when publishing articles that have no specific therapy area:
- Shows a warning dialog explaining that articles with 'General' or no therapy area won't appear in the main dashboard widget
- User can choose to:
  - Click "OK" to publish anyway (article will only show in "All" therapy area view)
  - Click "Cancel" to edit the article and assign a proper therapy area first

### 2. Visual Warning Indicator
**Files**: `js/news-manager.js`, `css/news-admin.css`

Added visual indicator in the News Manager item list:
- Therapy area pill shows a warning icon (⚠️) when set to 'General' or empty
- Pill has red dashed border to draw attention
- Helps admins identify articles that need therapy area assignment

## How the News Flow Works

### 1. RSS Feed Fetch
```
[News Sources Manager] → Fetch RSS Feed → Parse Articles → Save to news_items table
                                                            ↓
                                                    status: 'queued'
                                                    therapy_area: from source.therapy_scopes[0] OR 'General'
```

### 2. Admin Curation (News Manager)
```
[News Manager] → View "Queued" tab → Edit article → Set therapy_area → Publish
                                                            ↓
                                                    status: 'published'
                                                    therapy_area: e.g., 'Cardiac/Cardiology'
```

### 3. Frontend Display
```
[Dashboard] → Load News for current therapy area → Filter:
                                                    - status === 'published'
                                                    - therapy_area === currentTherapy (case-insensitive)
                                                            ↓
                                                    Display matching articles
```

## Best Practices for Admins

1. **Configure News Sources Properly**
   - Set `therapy_scopes` on each news source to auto-assign therapy areas
   - This reduces manual work during curation

2. **Always Assign Therapy Area Before Publishing**
   - Articles with 'General' therapy area won't appear in specific therapy views
   - Use the "Edit" button to set the correct therapy area

3. **Use the "Queued" Tab**
   - After fetching RSS feeds, articles appear in the "Queued" tab
   - Review and assign therapy areas before publishing

4. **Monitor Warning Indicators**
   - Articles with ⚠️ need therapy area assignment
   - Red dashed border on therapy pill indicates action needed

## Files Modified

- `js/news-manager.js` - Added publish validation and warning indicator
- `css/news-admin.css` - Added warning pill styling

## Related Documentation

- `NEWS_FEED_MILESTONE_1_COMPLETE.md` - Original News Feed implementation
- `NEWS_ADMIN_COCKPIT_MILESTONE_2_COMPLETE.md` - Admin interface implementation
- `NEWS_WORKER_MILESTONE_3_COMPLETE.md` - Background worker (not deployed)
- `NEWS_RSS_FETCH_FIX_DEC17.md` - RSS fetch button implementation
