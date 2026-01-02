# News Feed Test Data Seeding Guide

## Overview

This guide provides instructions for seeding test data into the `news_items` table to test the News & Updates feature in Milestone 1.

---

## Table Schema

The `news_items` table should have the following fields:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | text | Yes | Unique identifier (auto-generated) |
| `therapy_area` | text | Yes | Therapy area (e.g., "Cardiac/Cardiology") |
| `status` | text | Yes | Publication status ("published", "draft", "queued") |
| `title` | text | Yes | News article title |
| `snippet` | text | No | Brief excerpt or summary |
| `source_name` | text | Yes | Source publication name |
| `canonical_url` | text | Yes | URL to the original article |
| `published_at` | datetime | Yes | Publication timestamp (ISO format) |
| `geo_label` | text | Yes | Geographic region ("india" or "global") |
| `content_type` | text | Yes | Content category (see below) |
| `final_score` | number | No | Relevance score (0-1) |
| `is_important` | bool | No | Whether item is marked important |

### Content Type Values

Supported content types:
- `news`
- `regulator`
- `study`
- `press`
- `video`
- `blog`
- `social`

---

## Creating the Table Schema

If the table doesn't exist, create it first using the admin interface or via API:

```javascript
// Using TableSchemaUpdate
{
  "name": "news_items",
  "fields": [
    {"name": "id", "type": "text", "description": "Unique identifier"},
    {"name": "therapy_area", "type": "text", "description": "Therapy area"},
    {"name": "status", "type": "text", "description": "Publication status"},
    {"name": "title", "type": "text", "description": "News title"},
    {"name": "snippet", "type": "text", "description": "Brief summary"},
    {"name": "source_name", "type": "text", "description": "Source name"},
    {"name": "canonical_url", "type": "text", "description": "Original URL"},
    {"name": "published_at", "type": "datetime", "description": "Publication date"},
    {"name": "geo_label", "type": "text", "description": "Geographic region"},
    {"name": "content_type", "type": "text", "description": "Content type"},
    {"name": "final_score", "type": "number", "description": "Relevance score"},
    {"name": "is_important", "type": "bool", "description": "Important flag"}
  ]
}
```

---

## Sample Test Data

### Minimal Test Set (3-10 items)

Use this data to test basic functionality:

```json
[
  {
    "therapy_area": "Cardiac/Cardiology",
    "status": "published",
    "title": "New FDA Approval for Heart Failure Treatment",
    "snippet": "The FDA has approved a breakthrough medication for treating congestive heart failure...",
    "source_name": "Medical News Today",
    "canonical_url": "https://example.com/fda-approval-heart-failure",
    "published_at": "2025-12-16T10:30:00Z",
    "geo_label": "global",
    "content_type": "news",
    "final_score": 0.92,
    "is_important": true
  },
  {
    "therapy_area": "Cardiac/Cardiology",
    "status": "published",
    "title": "Indian Cardiology Summit 2025 Highlights",
    "snippet": "Key insights from the annual cardiology conference in Mumbai...",
    "source_name": "Cardiology India",
    "canonical_url": "https://example.com/cardiology-summit-2025",
    "published_at": "2025-12-15T14:20:00Z",
    "geo_label": "india",
    "content_type": "press",
    "final_score": 0.85,
    "is_important": false
  },
  {
    "therapy_area": "Cardiac/Cardiology",
    "status": "published",
    "title": "Clinical Study: Statin Efficacy in South Asian Population",
    "snippet": "New research reveals important findings about statin effectiveness...",
    "source_name": "Journal of Cardiology",
    "canonical_url": "https://example.com/statin-study-2025",
    "published_at": "2025-12-14T09:15:00Z",
    "geo_label": "india",
    "content_type": "study",
    "final_score": 0.88,
    "is_important": true
  },
  {
    "therapy_area": "Oncology",
    "status": "published",
    "title": "Breakthrough in Cancer Immunotherapy",
    "snippet": "Researchers announce major advancement in cancer treatment...",
    "source_name": "Oncology Times",
    "canonical_url": "https://example.com/cancer-immunotherapy",
    "published_at": "2025-12-13T11:45:00Z",
    "geo_label": "global",
    "content_type": "news",
    "final_score": 0.91,
    "is_important": false
  },
  {
    "therapy_area": "Cardiac/Cardiology",
    "status": "queued",
    "title": "Draft: Upcoming Cardiology Guidelines",
    "snippet": "This is a draft article that should NOT appear in the feed...",
    "source_name": "Medical Times",
    "canonical_url": "https://example.com/draft-article",
    "published_at": "2025-12-12T08:00:00Z",
    "geo_label": "global",
    "content_type": "news",
    "final_score": 0.75,
    "is_important": false
  }
]
```

---

## How to Seed Data

### Method 1: Using Admin Dashboard (Recommended)

1. Log in as admin
2. Go to Admin Dashboard
3. Navigate to Data Management section
4. Select "News Items" table
5. Click "Add Record"
6. Fill in the form with test data
7. Save

### Method 2: Using API Directly

```javascript
// POST to /tables/news_items
const testData = {
  therapy_area: "Cardiac/Cardiology",
  status: "published",
  title: "Test News Item",
  snippet: "This is a test news item",
  source_name: "Test Source",
  canonical_url: "https://example.com/test",
  published_at: new Date().toISOString(),
  geo_label: "india",
  content_type: "news",
  final_score: 0.8,
  is_important: false
};

fetch('tables/news_items', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(testData)
});
```

### Method 3: Bulk Import via Console

```javascript
// Run this in browser console while on the app
const bulkTestData = [
  // ... paste the sample data array here
];

async function seedNewsItems() {
  for (const item of bulkTestData) {
    try {
      const response = await fetch('tables/news_items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });
      const result = await response.json();
      console.log('✅ Created:', result.id, '-', item.title);
    } catch (error) {
      console.error('❌ Failed:', item.title, error);
    }
  }
  console.log('🎉 Seeding complete!');
}

seedNewsItems();
```

---

## Testing Checklist

After seeding data, verify the following:

### ✅ Basic Display
- [ ] News items appear in the left sidebar
- [ ] Items are sorted by published date (newest first)
- [ ] Only "published" status items are shown
- [ ] Only items matching current therapy area are shown

### ✅ Filtering
- [ ] Search filters by title, source, snippet
- [ ] Content type chips filter correctly
- [ ] Geo dropdown filters (All/India/Global)
- [ ] Important-only checkbox works

### ✅ UI Behavior
- [ ] Clicking a news item opens URL in new tab
- [ ] Load more button appears when > 30 items
- [ ] Refresh button works
- [ ] Last updated timestamp shows

### ✅ Therapy Switching
- [ ] News updates when switching therapy areas
- [ ] Only relevant therapy area news is shown
- [ ] Empty state shows if no news for therapy

### ✅ Edge Cases
- [ ] Empty state shows gracefully if no data
- [ ] Missing optional fields don't break UI
- [ ] Invalid URLs are handled safely
- [ ] Long titles truncate properly

---

## Expected Behavior

### Cardiac/Cardiology
Should show 3 published items (items 1, 2, 3 from sample data)

### Oncology
Should show 1 published item (item 4 from sample data)

### Other Therapy Areas
Should show empty state with "No news items found"

---

## Troubleshooting

### No items appearing?
1. Check browser console for errors
2. Verify `news_items` table exists
3. Confirm status is "published"
4. Check therapy_area matches exactly (case-insensitive)

### Items not filtering?
1. Clear browser cache
2. Check filter values in console
3. Verify data fields are correct type

### Feature flag disabled?
Check `FEATURE_NEWS_FEED` constant in `js/app.js` is `true`

---

## Cleanup

To remove test data:

```javascript
// Delete all news items (use with caution!)
async function clearNewsItems() {
  const response = await fetch('tables/news_items?limit=1000');
  const data = await response.json();
  
  for (const item of data.data) {
    await fetch(`tables/news_items/${item.id}`, { method: 'DELETE' });
  }
  
  console.log('Cleared', data.data.length, 'items');
}
```

---

## Next Steps

After testing Milestone 1:
- Verify all functionality works
- Document any issues found
- Prepare for Milestone 2 (admin management)
- Consider adding more diverse test data
