# News Worker - Quick Start Guide ⚡

**For**: Developers deploying the news ingestion worker  
**Time**: 5 minutes to deploy  
**Updated**: December 17, 2025

---

## 🚀 Deployment in 4 Steps

### 1. Add GitHub Secrets (2 minutes)

1. Go to your repository → **Settings** → **Secrets and variables** → **Actions**
2. Click **"New repository secret"**
3. Add two secrets:

```
Name: TABLE_API_BASE_URL
Value: https://your-domain.com/tables

Name: TABLE_API_BEARER_TOKEN
Value: your-api-token-here (optional if API is public)
```

---

### 2. Upload Starter Data (2 minutes)

**Option A: Via Admin Dashboard** (easiest)

1. Open Admin Dashboard → **News Manager**
2. Click **"Sources"** tab → **Import JSON**
3. Upload `news-worker/starter-pack.json` → Sources section
4. Click **"Queries"** tab → **Import JSON**
5. Upload `news-worker/starter-pack.json` → Queries section

**Option B: Via API** (if no admin UI yet)

```bash
# Navigate to news-worker folder
cd news-worker

# Run import script (create this helper):
node scripts/import-starter-pack.js
```

---

### 3. Test Run (1 minute)

1. Go to **Actions** tab in GitHub
2. Click **"News Ingestion Worker"** workflow
3. Click **"Run workflow"** button
4. Set:
   - Run mode: **dryrun**
   - Backfill days: **0**
   - Max sources: **8**
5. Click **"Run workflow"**
6. Watch logs for success ✅

**Expected**: "Worker execution complete!" with 0 errors

---

### 4. Enable Production (30 seconds)

Once dry-run succeeds:

1. Trigger workflow again with:
   - Run mode: **prod**
   - Backfill days: **0**
2. Wait 2-3 minutes for completion
3. Verify results:
   - Open dashboard → **News & Updates** sidebar
   - Should see new articles with therapy area tags
   - Check `news_ingestion_runs` table for run record

**Done!** Worker now runs daily at 2 AM UTC automatically.

---

## 📋 What Got Deployed?

### ✅ Worker Capabilities
- **Fetches** from 8 RSS sources (pharma news + regulators)
- **Classifies** articles by therapy area (8 configured)
- **Scores** based on credibility, relevance, impact, novelty
- **Publishes** 20 items per therapy with India/global mix (10-30% global)
- **Deduplicates** to prevent duplicates
- **Tracks** every run with full observability

### ✅ Included Sources (8 total)
1. PharmaLive (global)
2. FiercePharma (global)
3. BioPharmaDive (global)
4. Express Pharma (India)
5. PharmaBiz (India)
6. FDA MedWatch (official)
7. ClinicalTrials.gov Cardiology (official)
8. CDSCO India (official)

### ✅ Configured Therapy Areas (8 total)
- Cardiac/Cardiology
- Anti-Diabetic
- Respiratory
- Oncology
- Anti-Infectives
- CNS/Neurology
- Gastro-Intestinal
- Urology

---

## 🔧 Common Tasks

### Add a New Source

1. **Admin Dashboard** → News Manager → **Sources** → Add Source
2. Fill in:
   ```
   Source Name: Your Source Name
   Source URL: https://example.com/feed.xml
   Source Type: rss
   Credibility Tier: tier2
   Geo Scope: global (or india)
   Is Active: ✓
   ```
3. **Save** → Next run picks it up automatically

---

### Add a New Therapy Query

1. **Admin Dashboard** → News Manager → **Queries** → Add Query
2. Fill in:
   ```
   Therapy Area: Your Therapy Area
   Include Terms: keyword1, keyword2, keyword3
   Exclude Terms: unwanted1, unwanted2
   India Boost: 0.2
   Relevance Threshold: 0.3
   Global Min %: 10
   Global Max %: 30
   Is Enabled: ✓
   ```
3. **Save** → Next run uses new rules

---

### Trigger Manual Run

1. **Actions** tab → **News Ingestion Worker**
2. **Run workflow** → Choose options:
   - **prod**: Real run with writes
   - **test**: Test mode (marked as test)
   - **dryrun**: Safe test (no writes)
3. Click **"Run workflow"**

---

### Check Run Status

**Option 1: GitHub Actions**
- Actions tab → Recent runs → Click run → View logs

**Option 2: Table API**
```bash
GET /tables/news_ingestion_runs?limit=1&sort=-run_started_at_iso
```

Look at:
- `status`: `success`, `partial`, or `failed`
- `items_published`: Number published
- `error_summary`: Any errors

---

### View Published Items

**Option 1: Dashboard**
- Open user dashboard → **News & Updates** sidebar
- Filter by therapy area to see articles

**Option 2: Table API**
```bash
GET /tables/news_items?status=published&limit=50&sort=-published_at
```

---

## 🐛 Troubleshooting (30 seconds each)

### "Table API health check failed"

**Fix**:
1. Verify `TABLE_API_BASE_URL` secret is correct
2. Check if API is accessible from internet
3. Ensure `therapy_areas` table exists

---

### "No items fetched"

**Fix**:
1. Check if sources are active in `news_sources` table
2. Verify RSS URLs are valid (test in browser)
3. Check logs for "Failed to fetch" errors

---

### "Items not published"

**Fix**:
1. Check `status` field: may be `queued` or `needs_review`
2. Review `relevance_score`: may be below threshold (0.3)
3. Verify query configuration for therapy area exists

---

### "Workflow failed"

**Fix**:
1. Click failed run → **View logs**
2. Look for error message
3. Common causes:
   - Missing `TABLE_API_BASE_URL` secret
   - Network timeout (increase `FETCH_TIMEOUT_MS`)
   - Invalid RSS feed URL

---

## 📊 Monitoring Checklist

**Daily** (1 minute):
- [ ] Check Actions tab for green checkmark ✅
- [ ] Verify last run was today at 2 AM UTC

**Weekly** (3 minutes):
- [ ] Review `news_ingestion_runs` table
- [ ] Check `sources_succeeded / sources_attempted` ratio (should be > 90%)
- [ ] Verify `items_published` matches expectations (~160 per run for 8 therapies)

**Monthly** (5 minutes):
- [ ] Review `error_summary` for recurring issues
- [ ] Check source health: `news_sources.last_fetch_status`
- [ ] Update queries based on user feedback

---

## 🎓 Advanced Configuration

### Change Publishing Quotas

Edit GitHub workflow file `.github/workflows/news-worker.yml`:

```yaml
env:
  PUBLISH_PER_THERAPY: '30'  # Increase from 20 to 30
  GLOBAL_MIN_PCT_DEFAULT: '15'  # Increase from 10 to 15
  GLOBAL_MAX_PCT_DEFAULT: '35'  # Increase from 30 to 35
```

Commit and push → Takes effect on next run

---

### Run Backfill

To fetch historical data (e.g., last 7 days):

1. **Actions** → **News Ingestion Worker** → **Run workflow**
2. Set:
   - Run mode: **prod**
   - Backfill days: **7**
3. Run → Fetches items from last 7 days

**Warning**: Respects 1000-item write cap. May need multiple runs.

---

### Disable a Source Temporarily

**Admin Dashboard** → Sources → Find source → Toggle **"Is Active"** to OFF

Next run skips this source.

---

## 📚 Documentation Links

- **Full Setup Guide**: [news-worker/README.md](news-worker/README.md)
- **Complete Documentation**: [NEWS_WORKER_MILESTONE_3_COMPLETE.md](NEWS_WORKER_MILESTONE_3_COMPLETE.md)
- **Admin Cockpit Guide**: [NEWS_ADMIN_COCKPIT_MILESTONE_2_COMPLETE.md](NEWS_ADMIN_COCKPIT_MILESTONE_2_COMPLETE.md)

---

## ✅ Success Checklist

After deployment, verify:

- [ ] GitHub workflow completed successfully (green checkmark)
- [ ] Run record exists in `news_ingestion_runs` with `status="success"`
- [ ] Published items visible in dashboard News Feed
- [ ] Items correctly tagged with therapy areas
- [ ] India/global mix within 10-30% range
- [ ] Daily schedule active (runs at 2 AM UTC)

**All checked?** 🎉 **You're done! Worker is live and automated.**

---

**Questions?** Check [news-worker/README.md](news-worker/README.md) for detailed troubleshooting.

---

**Last Updated**: December 17, 2025  
**Deployment Time**: 5 minutes  
**Difficulty**: Easy ⭐
