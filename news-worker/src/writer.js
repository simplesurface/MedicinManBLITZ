/**
 * Writer
 * Writes items to Table API with rate limiting and dry-run support
 */

/**
 * Write items to news_items table
 * @param {Array} items - Items to write
 * @param {TableApiClient} api - Table API client
 * @param {object} options - Write options
 * @returns {Promise<object>} Write statistics
 */
export async function writeItems(items, api, options = {}) {
  const maxItemsPerRun = options.maxItemsPerRun || 1000;
  const runMode = options.runMode || 'prod';
  const dryRun = runMode === 'dryrun';

  console.log(`\n💾 Writing items to database...`);
  console.log(`   Mode: ${runMode}`);
  console.log(`   Items to write: ${items.length}`);
  console.log(`   Max per run: ${maxItemsPerRun}`);

  // Enforce hard cap
  if (items.length > maxItemsPerRun) {
    console.warn(`⚠️  HARD CAP EXCEEDED: ${items.length} > ${maxItemsPerRun}`);
    console.warn(`   Only writing first ${maxItemsPerRun} items`);
    items = items.slice(0, maxItemsPerRun);
  }

  const stats = {
    attempted: items.length,
    succeeded: 0,
    failed: 0,
    errors: []
  };

  // Dry run mode - simulate without writing
  if (dryRun) {
    console.log(`\n🔍 DRY RUN MODE - No items will be written`);
    console.log(`   Would write ${items.length} items:`);
    
    // Show first 3 items
    for (let i = 0; i < Math.min(3, items.length); i++) {
      const item = items[i];
      console.log(`\n   Item ${i + 1}:`);
      console.log(`      Title: ${item.title.substring(0, 60)}...`);
      console.log(`      Therapy: ${item.therapy_area}`);
      console.log(`      Status: ${item.status}`);
      console.log(`      Geo: ${item.geo_label}`);
      console.log(`      Score: ${item.final_score.toFixed(2)}`);
    }

    if (items.length > 3) {
      console.log(`\n   ... and ${items.length - 3} more items`);
    }

    stats.succeeded = items.length;
    return stats;
  }

  // Production mode - actually write
  console.log(`\n📝 Writing ${items.length} items to news_items...`);

  for (let i = 0; i < items.length; i++) {
    const item = items[i];

    try {
      // Prepare payload (remove any internal fields)
      const payload = preparePayload(item);

      // Write to Table API
      await api.create('news_items', payload);

      stats.succeeded++;

      // Progress indicator
      if ((i + 1) % 10 === 0 || i === items.length - 1) {
        console.log(`   Progress: ${i + 1}/${items.length} (${stats.failed} errors)`);
      }

    } catch (error) {
      stats.failed++;
      stats.errors.push({
        item: item.title,
        url: item.canonical_url,
        error: error.message
      });

      console.error(`   ❌ Failed to write item: ${item.title.substring(0, 50)}`);
      console.error(`      Error: ${error.message}`);

      // Continue writing other items
    }
  }

  console.log(`\n✅ Write complete:`);
  console.log(`   Succeeded: ${stats.succeeded}`);
  console.log(`   Failed: ${stats.failed}`);

  return stats;
}

/**
 * Prepare item payload for Table API
 * Removes internal fields and ensures clean structure
 * @param {object} item - Item to prepare
 * @returns {object} Clean payload
 */
function preparePayload(item) {
  // Copy only the fields needed for news_items table
  return {
    // Core fields
    title: item.title,
    canonical_url: item.canonical_url,
    snippet: item.snippet,
    
    // Timestamps
    published_at: item.published_at,
    fetched_at: item.fetched_at,
    
    // Source references
    source_id: item.source_id,
    source_name: item.source_name,
    source_domain: item.source_domain,
    
    // Status
    status: item.status,
    
    // Classification
    therapy_area: item.therapy_area,
    geo_label: item.geo_label,
    content_type: item.content_type,
    is_important: item.is_important || false,
    
    // Scores
    final_score: item.final_score,
    credibility_score: item.credibility_score,
    relevance_score: item.relevance_score,
    impact_score: item.impact_score,
    novelty_score: item.novelty_score,
    
    // Optional metadata
    author: item.author || null,
    cluster_key: item.cluster_key || null,
    
    // Tracking
    created_by: item.created_by || 'system'
  };
}

/**
 * Update source fetch status after processing
 * @param {TableApiClient} api - Table API client
 * @param {object} source - Source configuration
 * @param {object} result - Fetch result
 * @param {boolean} dryRun - Dry run mode
 */
export async function updateSourceFetchStatus(api, source, result, dryRun = false) {
  if (dryRun) {
    console.log(`   [Dry Run] Would update source: ${source.name}`);
    return;
  }

  try {
    const now = new Date().toISOString();

    const patch = {
      last_fetch_at: now,
      last_fetch_status: result.success ? 'success' : 'error',
      last_fetch_item_count: result.itemCount || 0,
      last_error: result.error || null
    };

    await api.patch('news_sources', source.id, patch);
    console.log(`   ✅ Updated source status: ${source.name}`);
  } catch (error) {
    console.warn(`   ⚠️  Failed to update source status: ${error.message}`);
    // Non-critical, continue
  }
}

/**
 * Batch update source statuses
 * @param {TableApiClient} api - Table API client
 * @param {Array} sourceResults - Array of {source, result}
 * @param {boolean} dryRun - Dry run mode
 */
export async function updateAllSourceStatuses(api, sourceResults, dryRun = false) {
  if (dryRun) {
    console.log(`\n[Dry Run] Would update ${sourceResults.length} source statuses`);
    return;
  }

  console.log(`\n📊 Updating source statuses...`);

  for (const {source, result} of sourceResults) {
    await updateSourceFetchStatus(api, source, result, dryRun);
  }

  console.log(`✅ Source statuses updated`);
}

/**
 * Enforce write rate limit
 * @param {number} itemCount - Number of items to write
 * @param {number} maxPerRun - Maximum allowed per run
 * @throws {Error} If limit exceeded
 */
export function enforceWriteLimit(itemCount, maxPerRun) {
  if (itemCount > maxPerRun) {
    throw new Error(
      `Write limit exceeded: ${itemCount} items > ${maxPerRun} max per run. ` +
      `Increase MAX_ITEMS_WRITE_PER_RUN or reduce source count.`
    );
  }
}
