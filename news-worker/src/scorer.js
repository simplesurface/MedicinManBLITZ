/**
 * Scorer
 * Scores items based on credibility, relevance, impact, and novelty
 */

/**
 * Credibility tier scores
 */
const CREDIBILITY_SCORES = {
  'tier1': 1.0,    // Top medical journals, official regulators
  'tier2': 0.8,    // Major pharma news outlets, industry publications
  'tier3': 0.6,    // General news, blogs
  'tier4': 0.4     // Social media, user content
};

/**
 * Score an item
 * @param {object} item - Classified item
 * @param {object} source - Source configuration
 * @returns {object} Item with all scores calculated
 */
export function scoreItem(item, source) {
  // Calculate individual scores
  item.credibility_score = calculateCredibilityScore(source);
  item.impact_score = calculateImpactScore(item);
  item.novelty_score = calculateNoveltyScore(item);
  
  // Relevance score already set by classifier
  if (typeof item.relevance_score !== 'number') {
    item.relevance_score = 0.5; // Default fallback
  }

  // Calculate final weighted score
  item.final_score = calculateFinalScore(item, source);

  // If credibility too low, mark for review
  if (item.credibility_score < 0.5) {
    item.status = 'needs_review';
  }

  return item;
}

/**
 * Calculate credibility score based on source tier
 * @param {object} source - Source configuration
 * @returns {number} Credibility score (0-1)
 */
function calculateCredibilityScore(source) {
  const tier = source.credibilityTier || 'tier3';
  return CREDIBILITY_SCORES[tier] || 0.6;
}

/**
 * Calculate impact score based on content signals
 * @param {object} item - Item to score
 * @returns {number} Impact score (0-1)
 */
function calculateImpactScore(item) {
  const text = `${item.title} ${item.snippet}`.toLowerCase();
  let score = 0.5; // Base score

  // Regulator/approval signals (+0.3)
  const regulatorTerms = [
    'fda approval', 'ema approval', 'cdsco approval', 'dcgi approval',
    'regulatory approval', 'drug approval', 'clearance', 'authorization'
  ];
  for (const term of regulatorTerms) {
    if (text.includes(term)) {
      score += 0.3;
      break;
    }
  }

  // Clinical trial/study signals (+0.2)
  const studyTerms = [
    'phase 3', 'phase iii', 'clinical trial', 'pivotal study',
    'breakthrough', 'landmark study', 'trial results'
  ];
  for (const term of studyTerms) {
    if (text.includes(term)) {
      score += 0.2;
      break;
    }
  }

  // Major announcement signals (+0.15)
  const announcementTerms = [
    'launches', 'introduces', 'partnership', 'acquisition',
    'merger', 'investment', 'funding'
  ];
  for (const term of announcementTerms) {
    if (text.includes(term)) {
      score += 0.15;
      break;
    }
  }

  // Cap at 1.0
  return Math.min(score, 1.0);
}

/**
 * Calculate novelty score (freshness)
 * @param {object} item - Item to score
 * @returns {number} Novelty score (0-1)
 */
function calculateNoveltyScore(item) {
  const now = new Date();
  const publishedAt = new Date(item.published_at);
  
  // Calculate age in hours
  const ageHours = (now - publishedAt) / (1000 * 60 * 60);

  // Score based on age
  if (ageHours < 6) {
    return 1.0;
  } else if (ageHours < 24) {
    return 0.9;
  } else if (ageHours < 72) {
    return 0.7;
  } else if (ageHours < 168) { // 1 week
    return 0.5;
  } else {
    return 0.3;
  }
}

/**
 * Calculate final weighted score
 * @param {object} item - Item with all component scores
 * @param {object} source - Source configuration
 * @returns {number} Final score (0-1)
 */
function calculateFinalScore(item, source) {
  // Weights
  const weights = {
    credibility: 0.3,
    relevance: 0.3,
    impact: 0.25,
    novelty: 0.15
  };

  // Weighted sum
  const score = 
    (item.credibility_score * weights.credibility) +
    (item.relevance_score * weights.relevance) +
    (item.impact_score * weights.impact) +
    (item.novelty_score * weights.novelty);

  // Apply source weight multiplier
  const sourceWeight = source.weight || 1.0;
  const finalScore = score * sourceWeight;

  // Cap between 0 and 1
  return Math.max(0, Math.min(finalScore, 1.0));
}

/**
 * Batch score multiple items
 * @param {Array} items - Items to score
 * @param {object} source - Source configuration
 * @returns {Array} Scored items
 */
export function scoreAll(items, source) {
  return items.map(item => {
    try {
      return scoreItem(item, source);
    } catch (error) {
      console.error(`⚠️  Failed to score item: ${error.message}`);
      // Set safe defaults
      item.credibility_score = 0.5;
      item.relevance_score = 0.5;
      item.impact_score = 0.5;
      item.novelty_score = 0.5;
      item.final_score = 0.5;
      return item;
    }
  });
}

/**
 * Explain score breakdown for debugging
 * @param {object} item - Scored item
 * @returns {string} Score explanation
 */
export function explainScore(item) {
  return `
Score Breakdown for: ${item.title}
  Credibility: ${item.credibility_score.toFixed(2)}
  Relevance:   ${item.relevance_score.toFixed(2)}
  Impact:      ${item.impact_score.toFixed(2)}
  Novelty:     ${item.novelty_score.toFixed(2)}
  ─────────────────────────────
  Final Score: ${item.final_score.toFixed(2)}
  
  Status: ${item.status}
  Therapy: ${item.therapy_area}
  Geo: ${item.geo_label}
  Type: ${item.content_type}
  `.trim();
}
