# News Ingestion Worker

A production-ready Node.js worker that automatically fetches, processes, and publishes news items for the Market Monitoring (MM) App. Designed for GitHub Actions deployment with daily cron scheduling.

## 🎯 Features

### Core Functionality
- **RSS Feed Parsing**: Fetches and parses RSS/Atom feeds from configured sources
- **URL Deduplication**: Prevents duplicate articles based on canonical URLs
- **Smart Classification**: Automatically assigns therapy areas, geo labels, and content types
- **Intelligent Scoring**: Multi-factor scoring system (credibility, relevance, impact, novelty)
- **Quota Management**: Enforces India/global mix and per-therapy publishing quotas
- **Run Tracking**: Complete audit trail in `news_ingestion_runs` table

### Safety & Reliability
- **Dry Run Mode**: Test without writing to database
- **Rate Limiting**: Configurable politeness delays and hard caps
- **Error Handling**: Graceful degradation (one source failure doesn't crash entire run)
- **Timeout Protection**: All network requests have configurable timeouts
- **Idempotent**: Safe to run multiple times without creating duplicates

### Observability
- **Run Records**: Every execution logged with counters and status
- **Source Status Tracking**: Per-source success/failure tracking
- **Error Summary**: Top N errors captured in run record
- **Console Logging**: Detailed progress and diagnostic output

## 📋 Prerequisites

- **Node.js** 18 or higher
- **Table API** access with the following tables:
  - `therapy_areas` - List of therapy areas
  - `news_sources` - Source configurations
  - `news_queries` - Query configurations per therapy
  - `news_items` - Destination table for articles
  - `news_ingestion_runs` - Run tracking
- **Network Access**: Ability to fetch from RSS feed URLs

## 🚀 Quick Start

### Local Development

1. **Clone and install dependencies:**
   ```bash
   cd news-worker
   npm install
   ```

2. **Create `.env` file:**
   ```bash
   cp .env.example .env
   # Edit .env with your Table API credentials
   ```

3. **Run in dry-run mode (safe, no writes):**
   ```bash
   npm run test
   # Or: node src/index.js --mode=dryrun
   ```

4. **Run in production mode:**
   ```bash
   npm run run
   # Or: node src/index.js --mode=prod
   ```

### GitHub Actions Deployment

1. **Add repository secrets:**
   - `TABLE_API_BASE_URL`: Your Table API base URL (e.g., `https://your-domain.com/tables`)
   - `TABLE_API_BEARER_TOKEN`: Authentication token (optional if API is public)

2. **Workflow triggers automatically:**
   - **Daily**: Runs at 2 AM UTC via cron schedule
   - **Manual**: Trigger via Actions tab → "News Ingestion Worker" → "Run workflow"

3. **Manual trigger options:**
   - `run_mode`: `prod` | `test` | `dryrun`
   - `backfill_days`: Number of days to backfill (0 = normal)
   - `max_sources`: Override max sources per run

## ⚙️ Configuration

### Environment Variables

#### Required
| Variable | Description | Example |
|----------|-------------|---------|
| `TABLE_API_BASE_URL` | Base URL for Table API | `https://api.example.com/tables` |

#### Optional (with defaults)
| Variable | Default | Description |
|----------|---------|-------------|
| `TABLE_API_BEARER_TOKEN` | `""` | API authentication token |
| `RUN_MODE` | `prod` | Run mode: `prod`, `test`, or `dryrun` |
| `MAX_SOURCES_PER_RUN` | `50` | Maximum sources to process per run |
| `MAX_ITEMS_PER_SOURCE` | `60` | Maximum items to fetch per source |
| `MAX_ITEMS_WRITE_PER_RUN` | `1000` | Hard cap on items written per run |
| `PUBLISH_PER_THERAPY` | `20` | Target published items per therapy area |
| `GLOBAL_MIN_PCT_DEFAULT` | `10` | Minimum global content percentage |
| `GLOBAL_MAX_PCT_DEFAULT` | `30` | Maximum global content percentage |
| `FETCH_TIMEOUT_MS` | `20000` | Network request timeout (ms) |
| `POLITENESS_DELAY_MS` | `250` | Delay between source requests (ms) |
| `USER_AGENT` | `MM-NewsWorker/1.0` | HTTP User-Agent header |
| `ENABLE_HTML_FETCH` | `false` | Enable HTML scraping (experimental) |

### Run Modes

#### Production Mode (`prod`)
- Writes all items to `news_items` table
- Updates source fetch statuses
- Creates permanent run records
- **Use for**: Daily automated runs

#### Test Mode (`test`)
- Writes items with `created_by="system_test"`
- All items start in `queued` status
- **Use for**: Testing with real writes but easily identifiable

#### Dry Run Mode (`dryrun`)
- No items written to `news_items`
- No source status updates
- Creates run record for tracking
- Shows first 3 items that would be written
- **Use for**: Testing configuration changes safely

## 📊 Pipeline Overview

```
1. Load Config          → therapy_areas, news_sources, news_queries
2. Fetch Sources        → RSS parsing, rate limiting
3. Normalize            → URL canonicalization, text cleaning
4. Deduplicate          → URL-based deduplication
5. Classify             → Therapy area, geo label, content type
6. Score                → Credibility, relevance, impact, novelty
7. Select for Publish   → Apply quotas and India/global mix
8. Write Items          → POST to news_items table
9. Update Sources       → Track fetch status per source
10. Finish Run Record   → Update counters and status
```

## 🗂️ Project Structure

```
news-worker/
├── src/
│   ├── index.js          # Main orchestrator
│   ├── tableApi.js       # Table API client
│   ├── runRecord.js      # Run lifecycle management
│   ├── config.js         # Configuration loader
│   ├── fetcher.js        # RSS/HTML fetcher
│   ├── normalizer.js     # Item normalization
│   ├── deduplicator.js   # URL deduplication
│   ├── classifier.js     # Therapy/geo/type classification
│   ├── scorer.js         # Multi-factor scoring
│   ├── publisher.js      # Publishing selection & quotas
│   └── writer.js         # Database writer with dry-run
├── .github/
│   └── workflows/
│       └── news-worker.yml  # GitHub Actions workflow
├── package.json
├── .env.example
└── README.md
```

## 📝 Adding Sources and Queries

### Adding a News Source

1. **Navigate to Admin Dashboard** → News Manager → Sources tab

2. **Click "Add Source"** and configure:
   ```
   Source Name: PharmaNews India
   Source URL: https://example.com/rss/feed.xml
   Source Type: rss
   Credibility Tier: tier2
   Geo Scope: india
   Is Active: ✓
   ```

3. **Save** - Worker will pick up new source on next run

### Adding a Query Configuration

1. **Navigate to Admin Dashboard** → News Manager → Queries tab

2. **Click "Add Query"** and configure:
   ```
   Therapy Area: Cardiac/Cardiology
   Include Terms: heart, cardiac, cardiology, hypertension
   Exclude Terms: veterinary, animal
   India Boost: 0.2
   Relevance Threshold: 0.3
   Global Min %: 15
   Global Max %: 25
   Is Enabled: ✓
   ```

3. **Save** - Worker will use new query rules immediately

## 🧪 Testing

### Local Test Run

```bash
# Test with dry run (safe, no writes)
npm run test

# Test with specific backfill
node src/index.js --mode=dryrun --backfillDays=7

# Run against production API (be careful!)
node src/index.js --mode=prod
```

### Verify Run Results

1. **Check Run Record**:
   ```
   GET /tables/news_ingestion_runs?limit=1&sort=-run_started_at_iso
   ```

2. **Check Published Items**:
   ```
   GET /tables/news_items?status=published&limit=50&sort=-published_at
   ```

3. **Check Source Statuses**:
   ```
   GET /tables/news_sources?sort=-last_fetch_at
   ```

## 🔍 Troubleshooting

### Worker Fails to Start

**Error**: `TABLE_API_BASE_URL environment variable is required`

**Solution**: Set `TABLE_API_BASE_URL` in environment or `.env` file

---

**Error**: `Table API health check failed`

**Solutions**:
- Verify `TABLE_API_BASE_URL` is correct
- Check if API is accessible from runner
- Verify network connectivity

### No Items Fetched

**Check**:
1. Are sources active? (`is_active=true`)
2. Are RSS feed URLs valid and accessible?
3. Check console logs for fetch errors

**Debug**:
```bash
node src/index.js --mode=dryrun  # See detailed logs
```

### Items Not Published

**Possible causes**:
1. **Relevance too low**: Items scored below `relevance_threshold`
2. **No matching queries**: No query configured for detected therapy area
3. **Quota filled**: Already have enough published items for that therapy
4. **Marked for review**: Low credibility or classification confidence

**Check**:
- Review `status` field: `published` | `queued` | `needs_review`
- Check scoring: `final_score`, `relevance_score`, `credibility_score`
- Verify quota settings match expectations

### Duplicate Items

**Issue**: Same article appears multiple times

**Prevention**:
- Worker deduplicates by `canonical_url`
- Checks last 30 days (configurable via `lookbackDays`)

**Solution**:
- Delete duplicates manually via Admin Dashboard
- Worker will prevent future duplicates

## 🔧 Advanced Usage

### Backfill Historical Data

```bash
# Backfill last 7 days (careful with write limits!)
node src/index.js --mode=dryrun --backfillDays=7

# Test first, then run for real
node src/index.js --mode=prod --backfillDays=7
```

### Process Subset of Sources

```bash
# Set MAX_SOURCES_PER_RUN to smaller number
MAX_SOURCES_PER_RUN=10 npm run run
```

### Custom Quota Per Therapy

Update query configuration in `news_queries` table:
```json
{
  "therapy_area": "Cardiac/Cardiology",
  "global_min_pct": 20,
  "global_max_pct": 40
}
```

## 📈 Monitoring

### Key Metrics to Watch

1. **Run Status**: Should be `success` or `partial`, not `failed`
2. **Sources Succeeded**: Should be close to `sources_attempted`
3. **Items Published**: Should match target quotas
4. **Errors**: Review `error_summary` for recurring issues

### Run Record Fields

```javascript
{
  "run_started_at_iso": "2025-12-17T02:00:00Z",
  "run_finished_at_iso": "2025-12-17T02:05:32Z",
  "status": "success",
  "sources_attempted": 15,
  "sources_succeeded": 14,
  "sources_failed": 1,
  "items_fetched": 487,
  "items_normalized": 487,
  "items_deduplicated": 123,
  "items_classified": 364,
  "items_published": 280,
  "items_queued": 84,
  "items_needs_review": 0,
  "items_written": 364,
  "error_summary": "...",
  "config_snapshot": "{...}"
}
```

## 🛡️ Security Considerations

1. **API Token**: Store `TABLE_API_BEARER_TOKEN` in GitHub Secrets, never in code
2. **Rate Limiting**: Respect source rate limits and robots.txt
3. **User Agent**: Use descriptive UA to identify your worker
4. **Timeout Protection**: All requests have timeouts to prevent hangs

## 📚 Related Documentation

- [NEWS_ADMIN_COCKPIT_MILESTONE_2_COMPLETE.md](../NEWS_ADMIN_COCKPIT_MILESTONE_2_COMPLETE.md) - Admin interface documentation
- [NEWS_FEED_MILESTONE_1_COMPLETE.md](../NEWS_FEED_MILESTONE_1_COMPLETE.md) - User-facing feed documentation
- [ARCHITECTURE.md](../ARCHITECTURE.md) - Overall system architecture

## 🤝 Contributing

When adding new features:

1. Maintain idempotency (safe to run multiple times)
2. Add dry-run support for any writes
3. Log progress at key stages
4. Handle errors gracefully (don't crash entire run)
5. Update this README with new configuration options

## 📄 License

MIT License - See parent project for details

---

**Last Updated**: December 17, 2025  
**Version**: 1.0.0  
**Status**: Production Ready ✅
