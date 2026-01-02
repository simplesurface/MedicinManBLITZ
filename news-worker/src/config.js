/**
 * Configuration Loader
 * Loads therapy areas, sources, and queries from Table API
 */

/**
 * Load all configuration from Table API
 * @param {TableApiClient} api - Table API client
 * @returns {Promise<object>} Configuration object
 */
export async function loadConfiguration(api) {
  console.log('\n📋 Loading configuration from Table API...');
  
  try {
    // Load therapy areas
    const therapyAreas = await loadTherapyAreas(api);
    console.log(`✅ Loaded ${therapyAreas.length} therapy areas`);

    // Load active sources
    const sources = await loadSources(api);
    console.log(`✅ Loaded ${sources.length} active sources`);

    // Load enabled queries
    const queries = await loadQueries(api);
    console.log(`✅ Loaded ${queries.length} enabled queries`);

    // Organize queries by therapy area
    const queriesByTherapy = organizeQueriesByTherapy(queries);

    return {
      therapyAreas,
      sources,
      queries,
      queriesByTherapy
    };
  } catch (error) {
    console.error('❌ Failed to load configuration:', error.message);
    throw error;
  }
}

/**
 * Load therapy areas from Table API
 * @param {TableApiClient} api - Table API client
 * @returns {Promise<Array>} Array of therapy area objects
 */
async function loadTherapyAreas(api) {
  try {
    const response = await api.list('therapy_areas', { limit: 100 });
    
    if (!response || !response.data) {
      console.warn('⚠️  No therapy areas found');
      return [];
    }

    // Sort by display_order (nulls last), then by name
    const sortedData = response.data.sort((a, b) => {
      const orderA = a.display_order ?? 9999;
      const orderB = b.display_order ?? 9999;
      if (orderA !== orderB) return orderA - orderB;
      return (a.therapy_name || '').localeCompare(b.therapy_name || '');
    });

    // Extract therapy_name from each record
    return sortedData.map(row => ({
      id: row.id,
      name: row.therapy_name || row.therapy_area || row.name,
      key: row.therapy_name || row.therapy_area || row.name,
      display_order: row.display_order
    }));
  } catch (error) {
    console.error('❌ Failed to load therapy areas:', error.message);
    throw error;
  }
}

/**
 * Load active news sources from Table API
 * @param {TableApiClient} api - Table API client
 * @returns {Promise<Array>} Array of active source objects
 */
async function loadSources(api) {
  try {
    // Fetch all sources (we'll filter active ones)
    const response = await api.list('news_sources', { limit: 200 });
    
    if (!response || !response.data) {
      console.warn('⚠️  No news sources found');
      return [];
    }

    // Filter for active sources only
    const activeSources = response.data.filter(source => {
      return source.is_active !== false && source.is_active !== 'false';
    });

    console.log(`   (${response.data.length - activeSources.length} inactive sources excluded)`);

    return activeSources.map(source => ({
      id: source.id,
      name: source.source_name || source.name,
      url: source.source_url || source.url,
      type: source.source_type || 'rss',
      credibilityTier: source.credibility_tier || 'tier3',
      weight: parseFloat(source.source_weight || 1.0),
      geoScope: source.geo_scope || 'global',
      rateLimitPerDay: parseInt(source.rate_limit_per_day || 1000, 10),
      politenessDelay: parseInt(source.politeness_delay_ms || 250, 10),
      isActive: source.is_active !== false
    }));
  } catch (error) {
    console.error('❌ Failed to load sources:', error.message);
    throw error;
  }
}

/**
 * Load enabled query configurations from Table API
 * @param {TableApiClient} api - Table API client
 * @returns {Promise<Array>} Array of enabled query objects
 */
async function loadQueries(api) {
  try {
    const response = await api.list('news_queries', { limit: 200 });
    
    if (!response || !response.data) {
      console.warn('⚠️  No queries found');
      return [];
    }

    // Filter for enabled queries only
    const enabledQueries = response.data.filter(query => {
      return query.is_enabled !== false && query.is_enabled !== 'false';
    });

    console.log(`   (${response.data.length - enabledQueries.length} disabled queries excluded)`);

    return enabledQueries.map(query => ({
      id: query.id,
      therapyArea: query.therapy_area,
      includeTerms: parseTerms(query.include_terms),
      excludeTerms: parseTerms(query.exclude_terms),
      indiaBoost: parseFloat(query.india_boost || 0),
      relevanceThreshold: parseFloat(query.relevance_threshold || 0.3),
      globalMinPct: parseInt(query.global_min_pct || 10, 10),
      globalMaxPct: parseInt(query.global_max_pct || 30, 10),
      priority: parseInt(query.priority || 50, 10),
      isEnabled: query.is_enabled !== false
    }));
  } catch (error) {
    console.error('❌ Failed to load queries:', error.message);
    throw error;
  }
}

/**
 * Parse comma-separated terms into array
 * @param {string} termsString - Comma-separated terms
 * @returns {Array<string>} Array of lowercase terms
 */
function parseTerms(termsString) {
  if (!termsString || typeof termsString !== 'string') {
    return [];
  }

  return termsString
    .split(',')
    .map(term => term.trim().toLowerCase())
    .filter(term => term.length > 0);
}

/**
 * Organize queries by therapy area for efficient lookup
 * @param {Array} queries - Array of query objects
 * @returns {Map<string, Array>} Map of therapy area -> queries
 */
function organizeQueriesByTherapy(queries) {
  const map = new Map();

  for (const query of queries) {
    const therapy = query.therapyArea;
    
    if (!map.has(therapy)) {
      map.set(therapy, []);
    }
    
    map.get(therapy).push(query);
  }

  // Sort queries by priority within each therapy
  for (const [therapy, queryList] of map.entries()) {
    queryList.sort((a, b) => b.priority - a.priority);
  }

  return map;
}

/**
 * Get configuration snapshot for run record
 * @param {object} config - Full configuration object
 * @returns {object} Snapshot of key config values
 */
export function getConfigSnapshot(config) {
  return {
    sourceCount: config.sources.length,
    therapyCount: config.therapyAreas.length,
    queryCount: config.queries.length
  };
}
