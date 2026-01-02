/**
 * Deduplicator
 * Removes duplicate items based on canonical URL and optionally title clustering
 */

/**
 * Deduplicate items against existing news_items in Table API
 * @param {Array} items - Normalized items to deduplicate
 * @param {TableApiClient} api - Table API client
 * @param {object} options - Deduplication options
 * @returns {Promise<Array>} Deduplicated items (only new items)
 */
export async function deduplicateItems(items, api, options = {}) {
  console.log(`\n🔍 Deduplicating ${items.length} items...`);

  try {
    // Build URL dedupe set from existing items
    const existingUrls = await buildExistingUrlSet(api, options);
    console.log(`   Loaded ${existingUrls.size} existing URLs`);

    // Build in-memory URL set from current batch
    const batchUrls = new Set();

    // Filter items
    const newItems = [];
    let duplicateCount = 0;

    for (const item of items) {
      const url = item.canonical_url;

      // Check if URL exists in database
      if (existingUrls.has(url)) {
        duplicateCount++;
        continue;
      }

      // Check if URL already seen in this batch
      if (batchUrls.has(url)) {
        duplicateCount++;
        continue;
      }

      // URL is new
      batchUrls.add(url);
      newItems.push(item);
    }

    console.log(`✅ Deduplication complete:`);
    console.log(`   - New items: ${newItems.length}`);
    console.log(`   - Duplicates removed: ${duplicateCount}`);

    return newItems;
  } catch (error) {
    console.error('❌ Deduplication failed:', error.message);
    throw error;
  }
}

/**
 * Build set of existing URLs from news_items table
 * @param {TableApiClient} api - Table API client
 * @param {object} options - Options (lookbackDays)
 * @returns {Promise<Set>} Set of canonical URLs
 */
async function buildExistingUrlSet(api, options = {}) {
  const lookbackDays = options.lookbackDays || 30;
  const maxRecords = options.maxRecords || 2000;

  try {
    // Calculate cutoff date
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - lookbackDays);

    // Fetch recent items sorted by published_at desc
    const response = await api.list('news_items', {
      limit: maxRecords,
      sort: '-published_at'
    });

    if (!response || !response.data) {
      return new Set();
    }

    // Build URL set
    const urlSet = new Set();

    for (const item of response.data) {
      if (item.canonical_url) {
        urlSet.add(item.canonical_url);
      }
    }

    return urlSet;
  } catch (error) {
    // If table doesn't exist yet, return empty set
    if (error.message.includes('404') || error.message.includes('not found')) {
      console.warn('⚠️  news_items table not found, treating all items as new');
      return new Set();
    }

    throw error;
  }
}

/**
 * Generate cluster key from normalized title (for future title-based deduplication)
 * @param {string} title - Article title
 * @returns {string} Cluster key (hash-like identifier)
 */
export function generateClusterKey(title) {
  if (!title || typeof title !== 'string') {
    return '';
  }

  // Normalize title
  const normalized = title
    .toLowerCase()
    .replace(/[^\w\s]/g, '') // Remove punctuation
    .replace(/\s+/g, ' ')     // Normalize whitespace
    .trim()
    .substring(0, 160);        // Take first 160 chars

  // Simple hash function
  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    const char = normalized.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }

  return `cluster_${Math.abs(hash).toString(36)}`;
}

/**
 * Add cluster keys to items (for future clustering feature)
 * @param {Array} items - Normalized items
 * @returns {Array} Items with cluster_key added
 */
export function addClusterKeys(items) {
  return items.map(item => ({
    ...item,
    cluster_key: generateClusterKey(item.title)
  }));
}

/**
 * Cluster-based deduplication (optional, for future use)
 * Groups similar titles together
 * @param {Array} items - Items with cluster_key
 * @returns {Array} Deduplicated items (keeps highest scored item per cluster)
 */
export function deduplicateByClusters(items) {
  const clusters = new Map();

  // Group by cluster_key
  for (const item of items) {
    const key = item.cluster_key || generateClusterKey(item.title);

    if (!clusters.has(key)) {
      clusters.set(key, []);
    }

    clusters.get(key).push(item);
  }

  // Keep best item from each cluster
  const deduplicated = [];

  for (const [key, clusterItems] of clusters.entries()) {
    if (clusterItems.length === 1) {
      deduplicated.push(clusterItems[0]);
    } else {
      // Keep item with highest final_score
      const best = clusterItems.reduce((prev, current) => {
        return (current.final_score > prev.final_score) ? current : prev;
      });

      deduplicated.push(best);
    }
  }

  return deduplicated;
}
