/**
 * Run Record Lifecycle Manager
 * Manages news_ingestion_runs table records for tracking worker execution
 */

/**
 * Create a new run record at the start of execution
 * @param {TableApiClient} api - Table API client
 * @param {object} config - Run configuration snapshot
 * @returns {Promise<object>} Created run record
 */
export async function startRunRecord(api, config = {}) {
  const now = new Date().toISOString();
  
  const runRecord = {
    run_started_at_iso: now,
    run_finished_at_iso: null,
    status: 'running',
    
    // Counters (initialized to 0)
    sources_attempted: 0,
    sources_succeeded: 0,
    sources_failed: 0,
    items_fetched: 0,
    items_normalized: 0,
    items_deduplicated: 0,
    items_classified: 0,
    items_published: 0,
    items_queued: 0,
    items_needs_review: 0,
    items_rejected: 0,
    items_written: 0,
    
    // Optional metadata
    config_snapshot: JSON.stringify({
      run_mode: config.runMode || 'prod',
      source_count: config.sourceCount || 0,
      therapy_count: config.therapyCount || 0,
      query_count: config.queryCount || 0,
      max_items_per_source: config.maxItemsPerSource || 0,
      max_items_write_per_run: config.maxItemsWritePerRun || 0,
      publish_per_therapy: config.publishPerTherapy || 0
    }),
    
    error_summary: null,
    warnings: null
  };

  try {
    const created = await api.create('news_ingestion_runs', runRecord);
    console.log(`✅ Run record created: ${created.id}`);
    return created;
  } catch (error) {
    console.error('❌ Failed to create run record:', error.message);
    throw error;
  }
}

/**
 * Update run record with final status and counters
 * @param {TableApiClient} api - Table API client
 * @param {string} runId - Run record ID
 * @param {object} updates - Final counters and status
 * @returns {Promise<object>} Updated run record
 */
export async function finishRunRecord(api, runId, updates) {
  const now = new Date().toISOString();
  
  // Determine final status based on results
  const status = determineRunStatus(updates);
  
  const patch = {
    run_finished_at_iso: now,
    status,
    
    // Counters
    sources_attempted: updates.sourcesAttempted || 0,
    sources_succeeded: updates.sourcesSucceeded || 0,
    sources_failed: updates.sourcesFailed || 0,
    items_fetched: updates.itemsFetched || 0,
    items_normalized: updates.itemsNormalized || 0,
    items_deduplicated: updates.itemsDeduplicated || 0,
    items_classified: updates.itemsClassified || 0,
    items_published: updates.itemsPublished || 0,
    items_queued: updates.itemsQueued || 0,
    items_needs_review: updates.itemsNeedsReview || 0,
    items_rejected: updates.itemsRejected || 0,
    items_written: updates.itemsWritten || 0,
    
    // Error summary (truncate to reasonable length)
    error_summary: updates.errors && updates.errors.length > 0
      ? truncateErrors(updates.errors)
      : null,
      
    // Warnings
    warnings: updates.warnings && updates.warnings.length > 0
      ? truncateWarnings(updates.warnings)
      : null
  };

  try {
    const updated = await api.patch('news_ingestion_runs', runId, patch);
    console.log(`✅ Run record finished: ${runId} (status: ${status})`);
    return updated;
  } catch (error) {
    console.error('❌ Failed to update run record:', error.message);
    throw error;
  }
}

/**
 * Update run record with error and mark as failed
 * @param {TableApiClient} api - Table API client
 * @param {string} runId - Run record ID
 * @param {Error} error - Fatal error
 * @returns {Promise<object>} Updated run record
 */
export async function failRunRecord(api, runId, error) {
  const now = new Date().toISOString();
  
  const patch = {
    run_finished_at_iso: now,
    status: 'failed',
    error_summary: `FATAL ERROR: ${error.message}\n\nStack:\n${error.stack}`
  };

  try {
    const updated = await api.patch('news_ingestion_runs', runId, patch);
    console.log(`❌ Run record marked as failed: ${runId}`);
    return updated;
  } catch (updateError) {
    console.error('❌ Failed to update run record with error:', updateError.message);
    throw updateError;
  }
}

/**
 * Determine final run status based on results
 * @param {object} updates - Run counters
 * @returns {string} 'success' | 'partial' | 'failed'
 */
function determineRunStatus(updates) {
  const sourcesSucceeded = updates.sourcesSucceeded || 0;
  const sourcesFailed = updates.sourcesFailed || 0;
  const errors = updates.errors || [];

  // Failed: no sources succeeded or fatal crash
  if (sourcesSucceeded === 0) {
    return 'failed';
  }

  // Partial: some errors but at least 1 source succeeded
  if (sourcesFailed > 0 || errors.length > 0) {
    return 'partial';
  }

  // Success: no errors and at least 1 source succeeded
  return 'success';
}

/**
 * Truncate error array to summary (top 10 errors, max 5000 chars total)
 * @param {Array<object>} errors - Error objects
 * @returns {string} Formatted error summary
 */
function truncateErrors(errors) {
  const maxErrors = 10;
  const maxLength = 5000;
  
  const topErrors = errors.slice(0, maxErrors);
  let summary = `Total Errors: ${errors.length}\n\n`;
  
  for (let i = 0; i < topErrors.length; i++) {
    const err = topErrors[i];
    const errorLine = `${i + 1}. [${err.source || 'Unknown'}] ${err.message}\n`;
    
    if (summary.length + errorLine.length > maxLength) {
      summary += `\n... (${errors.length - i} more errors truncated)`;
      break;
    }
    
    summary += errorLine;
  }
  
  return summary;
}

/**
 * Truncate warnings array to summary
 * @param {Array<string>} warnings - Warning messages
 * @returns {string} Formatted warnings summary
 */
function truncateWarnings(warnings) {
  const maxWarnings = 20;
  const maxLength = 2000;
  
  const topWarnings = warnings.slice(0, maxWarnings);
  let summary = `Total Warnings: ${warnings.length}\n\n`;
  
  for (let i = 0; i < topWarnings.length; i++) {
    const warningLine = `${i + 1}. ${topWarnings[i]}\n`;
    
    if (summary.length + warningLine.length > maxLength) {
      summary += `\n... (${warnings.length - i} more warnings truncated)`;
      break;
    }
    
    summary += warningLine;
  }
  
  return summary;
}

/**
 * Create a run counters object (for tracking during execution)
 * @returns {object} Empty counters object
 */
export function createRunCounters() {
  return {
    sourcesAttempted: 0,
    sourcesSucceeded: 0,
    sourcesFailed: 0,
    itemsFetched: 0,
    itemsNormalized: 0,
    itemsDeduplicated: 0,
    itemsClassified: 0,
    itemsPublished: 0,
    itemsQueued: 0,
    itemsNeedsReview: 0,
    itemsRejected: 0,
    itemsWritten: 0,
    errors: [],
    warnings: []
  };
}
