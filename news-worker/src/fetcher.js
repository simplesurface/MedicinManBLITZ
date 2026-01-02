/**
 * Content Fetcher
 * Fetches and parses RSS feeds and optionally HTML pages
 */

import Parser from 'rss-parser';
import fetch from 'node-fetch';

/**
 * Fetch items from a news source
 * @param {object} source - Source configuration
 * @param {object} options - Fetch options (maxItems, timeout, userAgent)
 * @returns {Promise<Array>} Array of raw items
 */
export async function fetchSource(source, options = {}) {
  const maxItems = options.maxItems || 60;
  const timeout = options.timeout || 20000;
  const userAgent = options.userAgent || 'MM-NewsWorker/1.0';

  console.log(`📡 Fetching: ${source.name} (${source.type})`);

  try {
    if (source.type === 'rss' || source.type === 'atom') {
      return await fetchRSS(source, maxItems, timeout, userAgent);
    } else if (source.type === 'html') {
      if (!options.enableHtml) {
        console.warn(`⚠️  HTML fetching disabled, skipping: ${source.name}`);
        return [];
      }
      return await fetchHTML(source, maxItems, timeout, userAgent);
    } else {
      console.warn(`⚠️  Unsupported source type: ${source.type}`);
      return [];
    }
  } catch (error) {
    console.error(`❌ Failed to fetch ${source.name}:`, error.message);
    throw error;
  }
}

/**
 * Fetch and parse RSS/Atom feed
 * @param {object} source - Source configuration
 * @param {number} maxItems - Maximum items to return
 * @param {number} timeout - Request timeout in ms
 * @param {string} userAgent - User agent string
 * @returns {Promise<Array>} Array of parsed feed items
 */
async function fetchRSS(source, maxItems, timeout, userAgent) {
  const parser = new Parser({
    timeout,
    headers: {
      'User-Agent': userAgent,
      'Accept': 'application/rss+xml, application/xml, text/xml, application/atom+xml'
    }
  });

  try {
    const feed = await parser.parseURL(source.url);
    
    if (!feed || !feed.items) {
      console.warn(`⚠️  No items found in feed: ${source.name}`);
      return [];
    }

    // Limit number of items
    const items = feed.items.slice(0, maxItems);

    console.log(`✅ Fetched ${items.length} items from ${source.name}`);

    // Transform RSS items to our internal format
    return items.map(item => ({
      title: item.title || item.contentSnippet || '(No Title)',
      link: item.link || item.guid || '',
      description: item.contentSnippet || item.content || item.summary || '',
      pubDate: item.pubDate || item.isoDate || item.published || null,
      author: item.creator || item.author || null,
      categories: item.categories || [],
      guid: item.guid || item.id || item.link,
      
      // Raw content for advanced parsing
      content: item.content || item['content:encoded'] || null,
      
      // Source reference
      source: {
        id: source.id,
        name: source.name,
        url: source.url,
        type: source.type
      }
    }));
  } catch (error) {
    // Add context to error
    error.message = `RSS fetch failed for ${source.name}: ${error.message}`;
    throw error;
  }
}

/**
 * Fetch and scrape HTML page (optional, guarded by flag)
 * @param {object} source - Source configuration
 * @param {number} maxItems - Maximum items to return
 * @param {number} timeout - Request timeout in ms
 * @param {string} userAgent - User agent string
 * @returns {Promise<Array>} Array of scraped items
 */
async function fetchHTML(source, maxItems, timeout, userAgent) {
  console.warn(`⚠️  HTML fetching is experimental and disabled by default`);
  
  // HTML scraping requires additional dependencies and selector config
  // For V1, we return empty array when HTML type is encountered
  return [];
  
  /* Future implementation would:
   * 1. Fetch HTML page with fetch()
   * 2. Parse with cheerio or similar
   * 3. Extract items using CSS selectors from source.selector_config
   * 4. Apply politeness delays between requests
   * 5. Respect robots.txt
   */
}

/**
 * Update source's last fetch status in Table API
 * @param {TableApiClient} api - Table API client
 * @param {string} sourceId - Source ID
 * @param {object} status - Fetch status info
 */
export async function updateSourceStatus(api, sourceId, status) {
  try {
    const patch = {
      last_fetch_at: new Date().toISOString(),
      last_fetch_status: status.success ? 'success' : 'error',
      last_fetch_item_count: status.itemCount || 0,
      last_error: status.error || null
    };

    await api.patch('news_sources', sourceId, patch);
    console.log(`✅ Updated source status: ${sourceId}`);
  } catch (error) {
    console.error(`⚠️  Failed to update source status:`, error.message);
    // Don't throw - this is not critical
  }
}

/**
 * Apply politeness delay between requests
 * @param {number} delayMs - Delay in milliseconds
 * @returns {Promise<void>}
 */
export function applyPolitenessDelay(delayMs) {
  if (delayMs > 0) {
    return new Promise(resolve => setTimeout(resolve, delayMs));
  }
  return Promise.resolve();
}
