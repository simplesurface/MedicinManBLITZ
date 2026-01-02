/**
 * Publisher
 * Selects items for publishing based on quotas and India/global mix
 */

/**
 * Select items for publishing across all therapy areas
 * @param {Array} items - All scored and classified items
 * @param {object} config - Publishing configuration
 * @returns {object} {published, queued, needsReview}
 */
export function selectItemsForPublishing(items, config) {
  const publishPerTherapy = config.publishPerTherapy || 20;
  const globalMinPct = config.globalMinPct || 10;
  const globalMaxPct = config.globalMaxPct || 30;

  console.log(`\n📤 Selecting items for publishing...`);
  console.log(`   Quota per therapy: ${publishPerTherapy}`);
  console.log(`   Global range: ${globalMinPct}%-${globalMaxPct}%`);

  // Group items by therapy area
  const itemsByTherapy = groupByTherapy(items);

  const published = [];
  const queued = [];
  const needsReview = [];

  // Process each therapy area
  for (const [therapy, therapyItems] of itemsByTherapy.entries()) {
    console.log(`\n   Processing: ${therapy} (${therapyItems.length} items)`);

    // Get query config for this therapy
    const queryConfig = config.queriesByTherapy?.get(therapy);
    const therapyGlobalMin = queryConfig?.[0]?.globalMinPct || globalMinPct;
    const therapyGlobalMax = queryConfig?.[0]?.globalMaxPct || globalMaxPct;

    // Select items for this therapy
    const result = selectItemsForTherapy(
      therapyItems,
      publishPerTherapy,
      therapyGlobalMin,
      therapyGlobalMax
    );

    published.push(...result.published);
    queued.push(...result.queued);
    needsReview.push(...result.needsReview);

    console.log(`      Published: ${result.published.length}`);
    console.log(`      - India: ${result.indiaCount}`);
    console.log(`      - Global: ${result.globalCount}`);
    console.log(`      Queued: ${result.queued.length}`);
    console.log(`      Needs Review: ${result.needsReview.length}`);
  }

  console.log(`\n✅ Publishing selection complete:`);
  console.log(`   Total published: ${published.length}`);
  console.log(`   Total queued: ${queued.length}`);
  console.log(`   Total needs review: ${needsReview.length}`);

  return {
    published,
    queued,
    needsReview
  };
}

/**
 * Select items for a single therapy area with quota enforcement
 * @param {Array} items - Items for this therapy
 * @param {number} quota - Target number to publish
 * @param {number} globalMinPct - Minimum global percentage
 * @param {number} globalMaxPct - Maximum global percentage
 * @returns {object} {published, queued, needsReview, indiaCount, globalCount}
 */
function selectItemsForTherapy(items, quota, globalMinPct, globalMaxPct) {
  // Separate items by status and geo
  const indiaItems = items.filter(i => i.geo_label === 'india' && i.status !== 'needs_review');
  const globalItems = items.filter(i => i.geo_label === 'global' && i.status !== 'needs_review');
  const reviewItems = items.filter(i => i.status === 'needs_review');

  // Sort by final_score descending
  indiaItems.sort((a, b) => b.final_score - a.final_score);
  globalItems.sort((a, b) => b.final_score - a.final_score);

  // Calculate target counts
  const targetGlobalMin = Math.ceil((quota * globalMinPct) / 100);
  const targetGlobalMax = Math.floor((quota * globalMaxPct) / 100);
  const targetIndia = quota - targetGlobalMax;

  // Select India items first (prioritize local content)
  const selectedIndia = indiaItems.slice(0, Math.min(targetIndia, indiaItems.length));
  const indiaCount = selectedIndia.length;

  // Calculate remaining slots
  const remaining = quota - indiaCount;

  // Calculate global target (ensure within min/max range)
  let globalCount = Math.min(remaining, globalItems.length);
  
  // Ensure global percentage is within range
  const globalPct = (globalCount / quota) * 100;
  
  if (globalPct < globalMinPct && globalItems.length > 0) {
    // Need more global items
    globalCount = Math.min(targetGlobalMin, globalItems.length);
  } else if (globalPct > globalMaxPct) {
    // Too many global items
    globalCount = targetGlobalMax;
  }

  // Select global items
  const selectedGlobal = globalItems.slice(0, globalCount);

  // Combine published items
  const published = [...selectedIndia, ...selectedGlobal];

  // Mark as published
  published.forEach(item => {
    item.status = 'published';
  });

  // Remaining items go to queued
  const queuedIndia = indiaItems.slice(selectedIndia.length);
  const queuedGlobal = globalItems.slice(selectedGlobal.length);
  const queued = [...queuedIndia, ...queuedGlobal];

  queued.forEach(item => {
    item.status = 'queued';
  });

  // Log warnings if quotas can't be met
  if (published.length < quota) {
    console.warn(`      ⚠️  Could only select ${published.length}/${quota} items (shortage)`);
  }

  const actualGlobalPct = published.length > 0 
    ? ((selectedGlobal.length / published.length) * 100).toFixed(1)
    : 0;

  if (actualGlobalPct < globalMinPct || actualGlobalPct > globalMaxPct) {
    console.warn(`      ⚠️  Global % is ${actualGlobalPct}% (target: ${globalMinPct}-${globalMaxPct}%)`);
  }

  return {
    published,
    queued,
    needsReview: reviewItems,
    indiaCount: selectedIndia.length,
    globalCount: selectedGlobal.length
  };
}

/**
 * Group items by therapy area
 * @param {Array} items - All items
 * @returns {Map<string, Array>} Map of therapy area -> items
 */
function groupByTherapy(items) {
  const map = new Map();

  for (const item of items) {
    const therapy = item.therapy_area || 'Others';

    if (!map.has(therapy)) {
      map.set(therapy, []);
    }

    map.get(therapy).push(item);
  }

  return map;
}

/**
 * Get publishing statistics
 * @param {Array} published - Published items
 * @param {Array} queued - Queued items
 * @param {Array} needsReview - Items needing review
 * @returns {object} Publishing statistics
 */
export function getPublishingStats(published, queued, needsReview) {
  const stats = {
    published: published.length,
    queued: queued.length,
    needsReview: needsReview.length,
    byTherapy: {},
    byGeo: {
      india: 0,
      global: 0
    },
    byType: {}
  };

  // Count by therapy
  for (const item of published) {
    const therapy = item.therapy_area || 'Others';
    stats.byTherapy[therapy] = (stats.byTherapy[therapy] || 0) + 1;
  }

  // Count by geo
  for (const item of published) {
    if (item.geo_label === 'india') {
      stats.byGeo.india++;
    } else {
      stats.byGeo.global++;
    }
  }

  // Count by content type
  for (const item of published) {
    const type = item.content_type || 'News';
    stats.byType[type] = (stats.byType[type] || 0) + 1;
  }

  return stats;
}
