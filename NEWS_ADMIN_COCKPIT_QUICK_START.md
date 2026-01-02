# News Admin Cockpit - Quick Start Guide

## 🚀 5-Minute Setup

### Step 1: Create Database Tables

Use the **Database Admin Tool** (admin-data-management.html) to create these 4 tables:

#### Table 1: `news_ingestion_runs`
```
- id (auto-generated)
- started_at (datetime)
- completed_at (datetime)
- status (text)
- items_fetched (number)
- items_added (number)
- items_updated (number)
- error_summary (text)
```

#### Table 2: `news_sources`
```
- id (auto-generated)
- name (text)
- source_type (text)
- base_url (text)
- feed_url (text)
- geo_scope (text)
- therapy_scopes (array)
- credibility_tier (number)
- weight (number)
- rate_limit_per_day (number)
- notes (text)
- is_active (bool)
- last_fetch_at (datetime)
- last_fetch_status (text)
- last_error (text)
```

#### Table 3: `news_queries`
```
- id (auto-generated)
- therapy_area (text)
- query_name (text)
- include_terms (text)
- exclude_terms (text)
- global_min_pct (number)
- global_max_pct (number)
- india_boost (number)
- priority (text)
- is_enabled (bool)
```

#### Table 4: `news_editor_actions`
```
- id (auto-generated)
- news_item_id (text)
- action_type (text)
- performed_by (text)
- performed_at (datetime)
- before_snapshot (rich_text)
- after_snapshot (rich_text)
```

---

### Step 2: Seed Sample Data

Open **Browser Console** and run:

```javascript
// Create a sample ingestion run
await fetch('tables/news_ingestion_runs', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    started_at: new Date(Date.now() - 3600000).toISOString(),
    completed_at: new Date().toISOString(),
    status: 'completed',
    items_fetched: 45,
    items_added: 12,
    items_updated: 3,
    error_summary: null
  })
});

// Create a sample source
await fetch('tables/news_sources', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'Reuters Health',
    source_type: 'rss',
    feed_url: 'https://www.reuters.com/rss/healthNews',
    base_url: 'https://www.reuters.com',
    geo_scope: 'global',
    therapy_scopes: [],
    credibility_tier: 5,
    weight: 2.0,
    rate_limit_per_day: 1000,
    is_active: true,
    last_fetch_at: new Date().toISOString(),
    last_fetch_status: 'success'
  })
});

// Create a sample query
await fetch('tables/news_queries', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    therapy_area: 'Cardiac/Cardiology',
    query_name: 'Cardiac Clinical Trials',
    include_terms: 'cardiac, cardiology, heart failure, coronary, myocardial',
    exclude_terms: 'pediatric, animal study',
    global_min_pct: 20,
    global_max_pct: 100,
    india_boost: 1.5,
    priority: 'high',
    is_enabled: true
  })
});

console.log('✅ Sample data seeded!');
```

---

### Step 3: Access Admin Cockpit

1. **Login as Admin** to the application
2. Navigate to **Admin Dashboard** (admin-dashboard.html)
3. Scroll to **News Engine** section
4. Click on:
   - **News Manager** - Main curation cockpit
   - **Sources Manager** - Manage RSS/HTML/API sources
   - **Queries Manager** - Configure search queries

---

## 📖 Common Tasks

### How to Curate News Items

1. Open **News Manager**
2. Select queue tab (Published / Needs Review / Queued / Pinned / Rejected)
3. Use filters to find specific items
4. Click quick action buttons:
   - **Publish** - Move to published queue
   - **Review** - Move to needs review
   - **Reject** - Move to rejected
   - **Pin** - Pin to top
   - **Mark** - Mark as important
   - **Edit** - Open full editor drawer

### How to Add News Manually

1. Open **News Manager**
2. Click **Manual Add** button (top right)
3. Fill in form:
   - URL (required)
   - Title (required)
   - Snippet
   - Therapy Area
   - Geography
   - Content Type
   - Source Name
4. Choose status (Published / Needs Review / Queued)
5. Optionally mark as Important or Pin
6. Click **Add Item**

### How to Manage Sources

1. Open **Sources Manager**
2. Click **Add Source**
3. Fill in form:
   - Name (required)
   - Source Type (RSS / HTML / API)
   - Feed URL (for RSS)
   - Base URL (for HTML)
   - Geography Scope
   - Therapy Areas (comma-separated)
   - Credibility Tier (1-5)
   - Weight (0.1-5.0)
4. Click **Add Source**
5. Toggle **Active** switch to enable/disable

### How to Manage Queries

1. Open **Queries Manager**
2. Select therapy area from dropdown (or "All")
3. Click **Add Query**
4. Fill in form:
   - Query Name (required)
   - Therapy Area (required)
   - Include Terms (comma-separated, required)
   - Exclude Terms (comma-separated, optional)
   - Boost settings
   - Priority level
5. Click **Add Query**
6. Toggle **Enabled** switch to activate/deactivate

---

## 🔍 Troubleshooting

### Health Widgets Show "0" or "--"
**Problem:** No data in tables  
**Solution:** Seed test data (see Step 2)

### News Manager Shows "No items found"
**Problem:** No news items in database  
**Solution:** Add items manually or seed from Milestone 1

### Can't Save Source - Validation Error
**Problem:** Missing required fields  
**Solution:** 
- RSS sources need `feed_url`
- HTML scrapers need `base_url`

### Page Redirects Immediately
**Problem:** User is not admin  
**Solution:** Login with admin account

### Audit Logs Not Appearing
**Problem:** `news_editor_actions` table doesn't exist  
**Solution:** Create table (see Step 1, Table 4)

---

## 🎯 Quick Reference

### Queue States
- **Published** 🟢 - Live on user dashboard
- **Needs Review** 🟠 - Requires manual review
- **Queued** 🔵 - Waiting for review
- **Pinned** 🟣 - Pinned items (any status)
- **Rejected** 🔴 - Rejected/archived

### Content Types
- **News** - General news articles
- **Regulator** - Regulatory updates
- **Study** - Clinical studies/research
- **Press** - Press releases
- **Video** - Video content
- **Blog** - Blog posts
- **Social** - Social media posts

### Geography Labels
- **India** - India-specific content
- **Global** - International content

### Priority Levels
- **Critical** - Highest priority
- **High** - High priority
- **Normal** - Standard priority
- **Low** - Low priority

---

## 📱 Keyboard Shortcuts

*Coming in Milestone 4*

---

## 📞 Need Help?

1. Check browser console for errors
2. Review [NEWS_ADMIN_COCKPIT_MILESTONE_2_COMPLETE.md](NEWS_ADMIN_COCKPIT_MILESTONE_2_COMPLETE.md)
3. Verify all 4 tables exist
4. Ensure admin authentication working
5. Check network tab for API failures

---

**Quick Start Version:** 1.0  
**Last Updated:** December 17, 2025  
**Milestone:** 2 of 4
