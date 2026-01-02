/**
 * Classifier
 * Classifies items by geo label, content type, and therapy area
 */

/**
 * Classify an item
 * @param {object} item - Normalized item
 * @param {Array} therapyAreas - List of therapy areas
 * @param {Map} queriesByTherapy - Map of therapy area -> queries
 * @param {object} source - Source configuration
 * @returns {object} Item with classification fields set
 */
export function classifyItem(item, therapyAreas, queriesByTherapy, source) {
  // Classify geo label
  item.geo_label = classifyGeoLabel(item, source, queriesByTherapy);

  // Classify content type
  item.content_type = classifyContentType(item);

  // Classify therapy area
  const therapyResult = classifyTherapyArea(item, therapyAreas, queriesByTherapy);
  item.therapy_area = therapyResult.therapy;
  item.relevance_score = therapyResult.relevanceScore;

  // Set status based on classification confidence
  if (therapyResult.therapy === 'Others' || therapyResult.relevanceScore < 0.3) {
    item.status = 'needs_review';
  } else {
    item.status = 'queued';
  }

  return item;
}

/**
 * Classify geo label (India vs Global)
 * @param {object} item - Item to classify
 * @param {object} source - Source configuration
 * @param {Map} queriesByTherapy - Query configurations
 * @returns {string} 'india' or 'global'
 */
function classifyGeoLabel(item, source, queriesByTherapy) {
  const text = `${item.title} ${item.snippet}`.toLowerCase();

  // India markers
  const indiaMarkers = [
    'india', 'indian', 'delhi', 'mumbai', 'bangalore', 'chennai', 'kolkata',
    'hyderabad', 'pune', 'ahmedabad', 'cdsco', 'dcgi', 'aiims', 'niti aayog',
    'mohfw', 'health ministry india', 'rupee', 'inr', 'crore', 'lakh'
  ];

  // Check text for India markers
  for (const marker of indiaMarkers) {
    if (text.includes(marker)) {
      return 'india';
    }
  }

  // Check source geo_scope
  if (source.geoScope === 'india') {
    return 'india';
  }

  // Check query-level india boost (if queries have india focus)
  for (const [therapy, queries] of queriesByTherapy.entries()) {
    for (const query of queries) {
      if (query.indiaBoost > 0) {
        // Has india boost, but no markers found -> likely global
        return 'global';
      }
    }
  }

  // Default to global
  return 'global';
}

/**
 * Classify content type
 * @param {object} item - Item to classify
 * @returns {string} Content type
 */
function classifyContentType(item) {
  const url = item.canonical_url.toLowerCase();
  const text = `${item.title} ${item.snippet}`.toLowerCase();

  // Video
  if (url.includes('youtube.com') || url.includes('youtu.be') || url.includes('vimeo.com')) {
    return 'Video';
  }

  // Social media
  if (url.includes('twitter.com') || url.includes('linkedin.com') || url.includes('facebook.com')) {
    return 'Social';
  }

  // Blog
  if (url.includes('blog') || url.includes('medium.com')) {
    return 'Blog';
  }

  // Regulator
  const regulatorTerms = ['fda', 'ema', 'cdsco', 'dcgi', 'approval', 'regulatory'];
  for (const term of regulatorTerms) {
    if (text.includes(term)) {
      return 'Regulator';
    }
  }

  // Study/Research
  const studyTerms = ['study', 'trial', 'research', 'clinical', 'phase 1', 'phase 2', 'phase 3', 'phase i', 'phase ii', 'phase iii'];
  for (const term of studyTerms) {
    if (text.includes(term)) {
      return 'Study';
    }
  }

  // Press release
  const pressTerms = ['press release', 'announces', 'launches', 'partnership'];
  for (const term of pressTerms) {
    if (text.includes(term)) {
      return 'Press';
    }
  }

  // Default to News
  return 'News';
}

/**
 * Classify therapy area based on query matching
 * @param {object} item - Item to classify
 * @param {Array} therapyAreas - List of therapy areas
 * @param {Map} queriesByTherapy - Map of therapy area -> queries
 * @returns {object} {therapy, relevanceScore}
 */
function classifyTherapyArea(item, therapyAreas, queriesByTherapy) {
  const text = `${item.title} ${item.snippet}`.toLowerCase();
  const tokens = tokenize(text);

  let bestTherapy = 'Others';
  let bestScore = 0;

  // Score each therapy area
  for (const [therapy, queries] of queriesByTherapy.entries()) {
    for (const query of queries) {
      const score = scoreTherapyMatch(tokens, query);

      if (score > bestScore && score >= query.relevanceThreshold) {
        bestScore = score;
        bestTherapy = therapy;
      }
    }
  }

  return {
    therapy: bestTherapy,
    relevanceScore: bestScore
  };
}

/**
 * Score therapy match based on query terms
 * @param {Set} tokens - Set of tokens from title+snippet
 * @param {object} query - Query configuration
 * @returns {number} Relevance score (0-1)
 */
function scoreTherapyMatch(tokens, query) {
  let includeHits = 0;
  let excludeHits = 0;

  // Count include term hits
  for (const term of query.includeTerms) {
    if (tokens.has(term)) {
      includeHits++;
    }
  }

  // Count exclude term hits
  for (const term of query.excludeTerms) {
    if (tokens.has(term)) {
      excludeHits++;
    }
  }

  // If any exclude terms hit, penalize heavily
  if (excludeHits > 0) {
    return 0;
  }

  // Calculate score based on include hits
  if (query.includeTerms.length === 0) {
    return 0;
  }

  const score = includeHits / query.includeTerms.length;

  return Math.min(score, 1.0);
}

/**
 * Tokenize text into set of lowercase words
 * @param {string} text - Text to tokenize
 * @returns {Set} Set of tokens
 */
function tokenize(text) {
  if (!text || typeof text !== 'string') {
    return new Set();
  }

  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ') // Replace punctuation with space
    .split(/\s+/)
    .filter(word => word.length > 0);

  return new Set(words);
}

/**
 * Batch classify multiple items
 * @param {Array} items - Items to classify
 * @param {Array} therapyAreas - List of therapy areas
 * @param {Map} queriesByTherapy - Map of therapy area -> queries
 * @param {object} source - Source configuration
 * @returns {Array} Classified items
 */
export function classifyAll(items, therapyAreas, queriesByTherapy, source) {
  return items.map(item => {
    try {
      return classifyItem(item, therapyAreas, queriesByTherapy, source);
    } catch (error) {
      console.error(`⚠️  Failed to classify item: ${error.message}`);
      // Set safe defaults
      item.therapy_area = 'Others';
      item.geo_label = 'global';
      item.content_type = 'News';
      item.status = 'needs_review';
      item.relevance_score = 0;
      return item;
    }
  });
}
