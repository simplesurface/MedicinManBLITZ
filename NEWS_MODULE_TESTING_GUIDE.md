# News & Updates Module - Testing Guide

## What to Expect After Fix

### Visual State: BEFORE (Broken)
```
┌─────────────────────────────┐
│ News & Updates          🔄  │
├─────────────────────────────┤
│ Loading...                  │
│                             │
│     ⟳ Loading news...       │
│                             │
│   (Stuck in loading state)  │
└─────────────────────────────┘
```

### Visual State: AFTER (Fixed) ✅
```
┌─────────────────────────────┐
│ News & Updates          🔄  │
├─────────────────────────────┤
│ Last updated: 2 min ago     │
│ [Search news...]        🔍  │
│                             │
│ [All][News][Regulator]...   │
│ [All Regions ▼] ☐ Important │
├─────────────────────────────┤
│ ⭐ New FDA Approval...      │
│   Medical News Today • 1d   │
│   [global] [news]           │
├─────────────────────────────┤
│ Indian Cardiology Summit... │
│   Cardiology India • 2d     │
│   [india] [press]           │
├─────────────────────────────┤
│ ⭐ Clinical Study: Statin...│
│   Journal of Cardiology • 3d│
│   [india] [study]           │
├─────────────────────────────┤
│        (7 more items)       │
└─────────────────────────────┘
```

---

## Step-by-Step Testing

### 1. Initial Load ✅
**Action:** Reload `dashboard.html`  
**Expected:**
- Left sidebar shows "News & Updates"
- 10 news items appear immediately
- No "Loading..." spinner stuck
- Last updated timestamp shows

**If it fails:** Check browser console for errors

---

### 2. Filter by Content Type ✅
**Action:** Click each chip button at the top

| Chip | Expected Count | Types Shown |
|------|----------------|-------------|
| **All** | 10 items | All types |
| **News** | 3 items | General news articles |
| **Regulator** | 2 items | FDA, EMA, CDSCO items |
| **Study** | 1 item | Clinical research |
| **Press** | 2 items | Press releases |
| **Video** | 1 item | Video content |
| **Blog** | 1 item | Blog posts |
| **Social** | 1 item | Social media |

---

### 3. Filter by Geography ✅
**Action:** Click "All Regions" dropdown

| Selection | Expected Count |
|-----------|----------------|
| **All Regions** | 10 items |
| **India** | 6 items |
| **Global** | 4 items |

**Verify:** India items have [india] pill, Global items have [global] pill

---

### 4. Filter by Importance ✅
**Action:** Check "Important only" checkbox

**Expected:**
- 4 items remain visible
- All have ⭐ star badge
- Titles: "New FDA Approval", "Clinical Study: Statin", "EMA Approves", "CDSCO Issues"

---

### 5. Search Functionality ✅
**Action:** Type in search box

| Search Term | Expected Matches | Reason |
|-------------|------------------|---------|
| `FDA` | 1-2 items | Searches title + source |
| `india` | 6 items | Geo label + text |
| `statin` | 1 item | In title |
| `surgery` | 1 item | "Minimally Invasive" |

**Note:** Search is case-insensitive, debounced (300ms delay)

---

### 6. Combined Filters ✅
**Action:** Use multiple filters together

**Example Test:**
1. Select "Regulator" chip
2. Select "India" geo
3. Check "Important only"

**Expected:** 1 item - "CDSCO Issues New Guidelines..."

---

### 7. Click to Open Articles ✅
**Action:** Click any news item card

**Expected:**
- Opens URL in new browser tab
- Original page loads
- Dashboard remains open in original tab

**Note:** Sample URLs are example.com placeholders - they won't load real content

---

### 8. Refresh Button ✅
**Action:** Click 🔄 refresh button in header

**Expected:**
- Button spins briefly
- News reloads (may see brief flash)
- Same 10 items appear
- "Last updated" timestamp updates

---

### 9. Therapy Area Switching ✅
**Action:** Switch to different therapy area

**Test Steps:**
1. Click therapy search at top center
2. Type "Diabetes" or "Oncology"
3. Select different therapy

**Expected:**
- News panel shows empty state
- Message: "No news items found"
- Sub-message: "Try adjusting your filters or check back later"

**Action:** Switch back to "Cardiac/Cardiology"

**Expected:** 10 news items reappear

---

## Visual Elements Checklist

### Layout
- [ ] Left sidebar takes ~300px width
- [ ] Scrollable when more than viewport height
- [ ] Fixed header with title + refresh button
- [ ] Last updated timestamp below header

### News Items
- [ ] Clean card design with hover effect
- [ ] Title in bold (14px font)
- [ ] Source + time in gray small text
- [ ] Pills at bottom (geo + content type)
- [ ] Important items have ⭐ badge in top-right
- [ ] Cursor changes to pointer on hover

### Filters
- [ ] Search bar with magnifying glass icon
- [ ] Chip buttons with rounded corners
- [ ] Active chip has blue background
- [ ] Dropdown styled consistently
- [ ] Checkbox with custom styling

### States
- [ ] Loading: Spinner with "Loading news..."
- [ ] Empty: Newspaper icon + "No news items found"
- [ ] Error: Warning icon + error message
- [ ] Loaded: List of news items

---

## Common Issues & Solutions

### Issue: Still showing "Loading..."
**Causes:**
1. Table not created properly
2. Browser cache not cleared
3. API endpoint issue

**Solutions:**
```javascript
// Check in browser console:
fetch('tables/news_items?limit=10')
  .then(r => r.json())
  .then(d => console.log('Data:', d));

// Should return: { data: [...10 items], total: 10 }
```

### Issue: Empty state shows
**Causes:**
1. No data for current therapy area
2. All items filtered out
3. Status not "published"

**Solutions:**
- Clear all filters
- Check therapy area is "Cardiac/Cardiology"
- Verify data has status="published"

### Issue: Filters not working
**Causes:**
1. JavaScript error (check console)
2. Data fields don't match schema
3. Browser cache issue

**Solutions:**
- Hard refresh (Ctrl+Shift+R)
- Check console for errors
- Verify data field names match exactly

---

## Data Structure Reference

### Sample Item Structure
```json
{
  "id": "abc123",
  "therapy_area": "Cardiac/Cardiology",
  "status": "published",
  "title": "New FDA Approval for Heart Failure Treatment",
  "snippet": "The FDA has approved...",
  "source_name": "Medical News Today",
  "canonical_url": "https://example.com/...",
  "published_at": "2025-12-16T10:30:00Z",
  "geo_label": "global",
  "content_type": "news",
  "final_score": 0.92,
  "is_important": true
}
```

### Required Fields
- ✅ `therapy_area` - Must match current therapy (case-insensitive)
- ✅ `status` - Must be "published" to appear
- ✅ `title` - Displayed as card title
- ✅ `source_name` - Displayed in meta line
- ✅ `published_at` - Used for sorting and relative time
- ✅ `geo_label` - Must be "india" or "global" (lowercase)
- ✅ `content_type` - One of: news, regulator, study, press, video, blog, social

### Optional Fields
- `snippet` - Used in search, not displayed
- `final_score` - Not used in UI (0-1 float)
- `is_important` - Boolean, shows ⭐ if true

---

## Performance Expectations

### Load Time
- Initial load: < 1 second
- Filter change: Instant (client-side)
- Search: 300ms debounce + instant filter
- Refresh: < 500ms

### Data Volume
- Current: 10 items
- Max recommended: 100 items per therapy
- Load more: Shows 30 initially, +20 per click

---

## Browser Console Commands

### Check News Data
```javascript
// View loaded news items
console.log('News items:', AppState.newsItems);

// View filtered items
console.log('Filtered:', NewsFeed.filtered);

// View current filters
console.log('Filters:', NewsFeed.filters);
```

### Debug Issues
```javascript
// Check if feature is enabled
console.log('Feature enabled:', FEATURE_NEWS_FEED);

// Check DOM elements
console.log('Elements:', NewsFeed.elements);

// Manually trigger reload
NewsFeed.reloadForTherapy('Cardiac/Cardiology');
```

### Add More Test Data
```javascript
// Add a new item via console
fetch('tables/news_items', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    therapy_area: 'Cardiac/Cardiology',
    status: 'published',
    title: 'Test News Item',
    source_name: 'Test Source',
    canonical_url: 'https://example.com',
    published_at: new Date().toISOString(),
    geo_label: 'global',
    content_type: 'news',
    is_important: false
  })
}).then(r => r.json()).then(d => console.log('Added:', d));

// Then refresh
NewsFeed.refresh();
```

---

## Success Criteria

✅ All 10 items display immediately  
✅ Filters work independently and combined  
✅ Search is responsive and accurate  
✅ Items open in new tabs when clicked  
✅ Refresh button updates timestamp  
✅ Empty state shows for other therapies  
✅ Therapy switching updates news correctly  
✅ No console errors  
✅ Performance is smooth and fast  
✅ Mobile responsive (if applicable)

---

**Status:** Ready for comprehensive testing
**Estimated Test Time:** 5-10 minutes for full validation
