/**
 * Item Normalizer
 * Normalizes raw fetched items into standard format with canonicalized URLs
 */

/**
 * Normalize a raw candidate item
 * @param {object} candidate - Raw item from fetcher
 * @param {object} source - Source configuration
 * @returns {object} Normalized item ready for classification
 */
export function normalizeCandidate(candidate, source) {
  const now = new Date().toISOString();

  // Canonicalize URL
  const canonicalUrl = canonicalizeUrl(candidate.link);

  // Parse and validate published date
  const publishedAt = parsePublishedDate(candidate.pubDate) || now;

  // Extract and clean title
  const title = cleanText(candidate.title || '(No Title)');

  // Extract and clean snippet/description
  const snippet = cleanText(
    candidate.description || 
    candidate.content?.substring(0, 500) || 
    ''
  );

  // Clip to max lengths
  const clippedTitle = clipText(title, 200);
  const clippedSnippet = clipText(snippet, 500);

  // Extract domain from canonical URL
  const sourceDomain = extractDomain(canonicalUrl) || extractDomain(source.url) || 'unknown';

  return {
    // Core fields
    title: clippedTitle,
    canonical_url: canonicalUrl,
    snippet: clippedSnippet,
    
    // Timestamps
    published_at: publishedAt,
    fetched_at: now,
    
    // Source references
    source_id: source.id,
    source_name: source.name,
    source_domain: sourceDomain,
    
    // Initial status (will be updated by classifier)
    status: 'queued',
    
    // Metadata
    author: candidate.author || null,
    categories: candidate.categories || [],
    
    // Scoring fields (initialized, will be set by scorer)
    final_score: 0,
    credibility_score: 0,
    relevance_score: 0,
    impact_score: 0,
    novelty_score: 0,
    
    // Classification fields (will be set by classifier)
    therapy_area: null,
    geo_label: null,
    content_type: null,
    is_important: false,
    
    // Tracking
    created_by: 'system',
    
    // Raw content for debugging (optional, truncated)
    raw_content: candidate.content?.substring(0, 1000) || null
  };
}

/**
 * Canonicalize URL - remove tracking parameters and fragments
 * @param {string} url - Raw URL
 * @returns {string} Canonicalized URL
 */
function canonicalizeUrl(url) {
  if (!url || typeof url !== 'string') {
    return '';
  }

  try {
    const urlObj = new URL(url);
    
    // Remove tracking parameters
    const trackingParams = [
      'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
      'gclid', 'fbclid', 'msclkid', 'mc_cid', 'mc_eid',
      '_ga', '_gl', 'ref', 'referrer'
    ];
    
    for (const param of trackingParams) {
      urlObj.searchParams.delete(param);
    }
    
    // Remove hash fragment
    urlObj.hash = '';
    
    // Return cleaned URL
    return urlObj.toString();
  } catch (error) {
    // Invalid URL, return as-is
    console.warn(`⚠️  Invalid URL, using as-is: ${url}`);
    return url;
  }
}

/**
 * Parse published date from various formats
 * @param {string|Date} dateValue - Date value
 * @returns {string|null} ISO date string or null
 */
function parsePublishedDate(dateValue) {
  if (!dateValue) {
    return null;
  }

  try {
    // If already a Date object
    if (dateValue instanceof Date) {
      return dateValue.toISOString();
    }

    // Try parsing as string
    const parsed = new Date(dateValue);
    
    if (isNaN(parsed.getTime())) {
      return null;
    }

    return parsed.toISOString();
  } catch (error) {
    return null;
  }
}

/**
 * Clean text - remove HTML tags, normalize whitespace
 * @param {string} text - Raw text
 * @returns {string} Cleaned text
 */
function cleanText(text) {
  if (!text || typeof text !== 'string') {
    return '';
  }

  return text
    // Remove HTML tags
    .replace(/<[^>]*>/g, '')
    // Decode common HTML entities
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    // Normalize whitespace
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Clip text to maximum length
 * @param {string} text - Text to clip
 * @param {number} maxLength - Maximum length
 * @returns {string} Clipped text
 */
function clipText(text, maxLength) {
  if (!text || text.length <= maxLength) {
    return text;
  }

  return text.substring(0, maxLength - 3) + '...';
}

/**
 * Extract domain from URL
 * @param {string} url - URL
 * @returns {string|null} Domain or null
 */
function extractDomain(url) {
  if (!url) {
    return null;
  }

  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch (error) {
    return null;
  }
}

/**
 * Batch normalize multiple candidates
 * @param {Array} candidates - Array of raw items
 * @param {object} source - Source configuration
 * @returns {Array} Array of normalized items
 */
export function normalizeAll(candidates, source) {
  return candidates.map(candidate => {
    try {
      return normalizeCandidate(candidate, source);
    } catch (error) {
      console.error(`⚠️  Failed to normalize item: ${error.message}`);
      return null;
    }
  }).filter(item => item !== null);
}
