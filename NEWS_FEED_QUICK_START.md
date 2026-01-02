# News Feed - Quick Start Guide 🚀

Get the News Feed feature up and running in 5 minutes!

---

## ⚡ 1-Minute Overview

The News & Updates feed is a **read-only sidebar** that displays therapy-area-specific news with filtering capabilities. It's feature-flagged, safe to deploy, and ready to test.

---

## 🏃 Quick Start (3 Steps)

### Step 1: Create the Table (1 minute)

Option A - **Via Console** (fastest):
```javascript
// Paste in browser console while on the app
fetch('tables/news_items/schema', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: "news_items",
    fields: [
      {name: "id", type: "text"},
      {name: "therapy_area", type: "text"},
      {name: "status", type: "text"},
      {name: "title", type: "text"},
      {name: "snippet", type: "text"},
      {name: "source_name", type: "text"},
      {name: "canonical_url", type: "text"},
      {name: "published_at", type: "datetime"},
      {name: "geo_label", type: "text"},
      {name: "content_type", type: "text"},
      {name: "final_score", type: "number"},
      {name: "is_important", type: "bool"}
    ]
  })
});
```

### Step 2: Seed Test Data (1 minute)

```javascript
// Paste in browser console
const testNews = [
  {
    therapy_area: "Cardiac/Cardiology",
    status: "published",
    title: "FDA Approves New Heart Failure Drug",
    snippet: "Breakthrough treatment shows 40% improvement in clinical trials",
    source_name: "Medical News Today",
    canonical_url: "https://medicalnewstoday.com",
    published_at: new Date(Date.now() - 3600000).toISOString(),
    geo_label: "global",
    content_type: "news",
    is_important: true
  },
  {
    therapy_area: "Cardiac/Cardiology",
    status: "published",
    title: "Mumbai Cardiology Conference 2025",
    snippet: "Latest research on cardiac care in India",
    source_name: "Cardiology India",
    canonical_url: "https://example.com",
    published_at: new Date(Date.now() - 86400000).toISOString(),
    geo_label: "india",
    content_type: "press",
    is_important: false
  },
  {
    therapy_area: "Cardiac/Cardiology",
    status: "published",
    title: "Study: Statins in South Asian Patients",
    snippet: "Effectiveness of statin therapy in diverse populations",
    source_name: "Journal of Cardiology",
    canonical_url: "https://example.com",
    published_at: new Date(Date.now() - 172800000).toISOString(),
    geo_label: "india",
    content_type: "study",
    is_important: true
  }
];

async function seedNews() {
  for (const item of testNews) {
    await fetch('tables/news_items', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(item)
    });
    console.log('✅', item.title);
  }
  console.log('🎉 Done! Refresh the page.');
}

seedNews();
```

### Step 3: Test It! (1 minute)

1. **Refresh the dashboard**
2. **Select "Cardiac/Cardiology"** (if not already selected)
3. **Check left sidebar** - You should see 3 news items!

**Try these:**
- 🔍 Type "FDA" in search box
- 🏷️ Click "Press" chip
- 🌍 Select "India" from dropdown
- ⭐ Check "Important only"
- 🔄 Click refresh button

---

## ✅ Verify It Works

### You Should See:
- ✅ News items in left sidebar
- ✅ Search box, filter chips, dropdown
- ✅ "Last updated" timestamp
- ✅ Items sorted newest first

### Test These:
1. **Click a news item** → Opens URL in new tab
2. **Type in search** → Filters instantly
3. **Switch therapy area** → News updates automatically
4. **Click "Important only"** → Shows starred items

---

## 🐛 Troubleshooting

### No news showing?
```javascript
// Check in console:
AppState.newsItems  // Should show array
NewsFeed.items      // Should show array
```

### "Coming Soon" still showing?
```javascript
// Check feature flag (in js/app.js, line 2):
FEATURE_NEWS_FEED  // Should be true
```

### Error in console?
```javascript
// Check table exists:
fetch('tables/news_items?limit=1')
  .then(r => r.json())
  .then(console.log)
```

---

## 🎯 What to Test

### Basic Functionality
- [ ] News items display
- [ ] Click item opens URL
- [ ] Search filters work
- [ ] Chips filter work
- [ ] Geo dropdown works
- [ ] Important checkbox works

### Therapy Switching
- [ ] Switch to another therapy (e.g., "Oncology")
- [ ] News sidebar should show empty or different items
- [ ] Switch back to "Cardiac" - news reappears

### Edge Cases
- [ ] Search for non-existent term → Shows "No items"
- [ ] Select therapy with no news → Shows empty state
- [ ] Uncheck all filters → Shows all items

---

## 📚 Full Documentation

For complete details, see:

1. **[NEWS_FEED_IMPLEMENTATION_SUMMARY.md](NEWS_FEED_IMPLEMENTATION_SUMMARY.md)**  
   Quick reference, files changed, key functions

2. **[NEWS_FEED_MILESTONE_1_COMPLETE.md](NEWS_FEED_MILESTONE_1_COMPLETE.md)**  
   Technical documentation, data flows, deployment

3. **[NEWS_FEED_TEST_DATA_SEEDING.md](NEWS_FEED_TEST_DATA_SEEDING.md)**  
   Complete test data guide, more samples, full checklist

---

## 🚀 Deployment

### Feature Flag
```javascript
// js/app.js, line 2
const FEATURE_NEWS_FEED = true;  // Set to false to disable
```

### Emergency Disable
If issues arise, just set `FEATURE_NEWS_FEED = false` and redeploy `js/app.js`. News sidebar will show "Coming Soon" placeholder.

---

## 💡 Tips

### Add More Test Data
```javascript
// Vary these for testing:
therapy_area: "Oncology" | "Diabetes" | "Respiratory"
status: "published" | "draft" | "queued"
geo_label: "india" | "global"
content_type: "news" | "regulator" | "study" | "press" | "video" | "blog" | "social"
is_important: true | false
```

### Check Data Structure
```javascript
// In console:
fetch('tables/news_items?limit=1')
  .then(r => r.json())
  .then(data => console.log(data.data[0]))
```

### View Current Filters
```javascript
// In console:
NewsFeed.filters  // Shows current filter state
NewsFeed.filtered.length  // Shows filtered count
```

---

## 🎉 Success!

If you see news items in the sidebar and can filter them, **you're all set!** 

The News Feed is now:
- ✅ Displaying therapy-specific news
- ✅ Filtering based on user input
- ✅ Updating when therapy changes
- ✅ Ready for real data

**Next steps:**
1. Add more diverse test data
2. Test with different therapy areas
3. Gather user feedback
4. Plan admin management features (Milestone 2)

---

## 📧 Need Help?

1. Check **[NEWS_FEED_TEST_DATA_SEEDING.md](NEWS_FEED_TEST_DATA_SEEDING.md)** troubleshooting section
2. Review browser console for errors
3. Verify table exists: `fetch('tables/news_items?limit=1')`
4. Confirm feature flag: `FEATURE_NEWS_FEED === true`

---

**Happy Testing! 🚀**
