#!/usr/bin/env node

/**
 * News Ingestion Worker - Main Entry Point
 * Orchestrates the full ingestion pipeline
 */

import { createTableApiClient } from './tableApi.js';
import { startRunRecord, finishRunRecord, failRunRecord, createRunCounters } from './runRecord.js';
import { loadConfiguration, getConfigSnapshot } from './config.js';
import { fetchSource, applyPolitenessDelay } from './fetcher.js';
import { normalizeAll } from './normalizer.js';
import { deduplicateItems } from './deduplicator.js';
import { classifyAll } from './classifier.js';
import { scoreAll } from './scorer.js';
import { selectItemsForPublishing } from './publisher.js';
import { writeItems, updateAllSourceStatuses } from './writer.js';

/**
 * Load environment configuration
 */
function loadEnvironment() {
  // In production, use actual env vars
  // In development, can use dotenv
  return {
    // Required
    TABLE_API_BASE_URL: process.env.TABLE_API_BASE_URL,
    TABLE_API_BEARER_TOKEN: process.env.TABLE_API_BEARER_TOKEN || '',

    // Run mode
    RUN_MODE: process.env.RUN_MODE || 'prod',

    // Limits
    MAX_SOURCES_PER_RUN: parseInt(process.env.MAX_SOURCES_PER_RUN || '50', 10),
    MAX_ITEMS_PER_SOURCE: parseInt(process.env.MAX_ITEMS_PER_SOURCE || '60', 10),
    MAX_ITEMS_WRITE_PER_RUN: parseInt(process.env.MAX_ITEMS_WRITE_PER_RUN || '1000', 10),

    // Quotas
    PUBLISH_PER_THERAPY: parseInt(process.env.PUBLISH_PER_THERAPY || '20', 10),
    GLOBAL_MIN_PCT_DEFAULT: parseInt(process.env.GLOBAL_MIN_PCT_DEFAULT || '10', 10),
    GLOBAL_MAX_PCT_DEFAULT: parseInt(process.env.GLOBAL_MAX_PCT_DEFAULT || '30', 10),

    // Network
    FETCH_TIMEOUT_MS: parseInt(process.env.FETCH_TIMEOUT_MS || '20000', 10),
    POLITENESS_DELAY_MS: parseInt(process.env.POLITENESS_DELAY_MS || '250', 10),
    USER_AGENT: process.env.USER_AGENT || 'MM-NewsWorker/1.0 (+https://github.com/your-org/mm-app)',

    // Feature flags
    ENABLE_HTML_FETCH: process.env.ENABLE_HTML_FETCH === 'true'
  };
}

/**
 * Parse command line arguments
 */
function parseArgs() {
  const args = {
    mode: null,
    backfillDays: 0
  };

  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith('--mode=')) {
      args.mode = arg.split('=')[1];
    } else if (arg.startsWith('--backfillDays=')) {
      args.backfillDays = parseInt(arg.split('=')[1], 10);
    }
  }

  return args;
}

/**
 * Main worker execution
 */
async function main() {
  console.log('🚀 News Ingestion Worker Starting...\n');

  // Load environment
  const env = loadEnvironment();
  const args = parseArgs();

  // Override run mode from CLI args
  if (args.mode) {
    env.RUN_MODE = args.mode;
  }

  console.log(`Run Mode: ${env.RUN_MODE}`);
  console.log(`Backfill Days: ${args.backfillDays || 0}`);

  // Validate required config
  if (!env.TABLE_API_BASE_URL) {
    console.error('❌ ERROR: TABLE_API_BASE_URL environment variable is required');
    process.exit(1);
  }

  // Create API client
  const api = createTableApiClient(env);

  // Health check
  console.log('\n🏥 Health check...');
  const healthy = await api.healthCheck();
  if (!healthy) {
    console.error('❌ Table API health check failed');
    process.exit(1);
  }
  console.log('✅ Table API is healthy');

  // Load configuration
  const config = await loadConfiguration(api);

  // Limit sources
  const sources = config.sources.slice(0, env.MAX_SOURCES_PER_RUN);
  console.log(`\n📡 Processing ${sources.length} sources (max: ${env.MAX_SOURCES_PER_RUN})`);

  // Create run record
  const configSnapshot = {
    ...getConfigSnapshot(config),
    runMode: env.RUN_MODE,
    maxItemsPerSource: env.MAX_ITEMS_PER_SOURCE,
    maxItemsWritePerRun: env.MAX_ITEMS_WRITE_PER_RUN,
    publishPerTherapy: env.PUBLISH_PER_THERAPY
  };

  const runRecord = await startRunRecord(api, configSnapshot);
  const counters = createRunCounters();

  try {
    // Process all sources
    const allItems = [];
    const sourceResults = [];

    for (const source of sources) {
      counters.sourcesAttempted++;

      try {
        // Fetch items from source
        const rawItems = await fetchSource(source, {
          maxItems: env.MAX_ITEMS_PER_SOURCE,
          timeout: env.FETCH_TIMEOUT_MS,
          userAgent: env.USER_AGENT,
          enableHtml: env.ENABLE_HTML_FETCH
        });

        counters.itemsFetched += rawItems.length;

        if (rawItems.length === 0) {
          console.warn(`⚠️  No items fetched from ${source.name}`);
          sourceResults.push({
            source,
            result: { success: true, itemCount: 0 }
          });
          counters.sourcesSucceeded++;
          continue;
        }

        // Normalize items
        const normalized = normalizeAll(rawItems, source);
        counters.itemsNormalized += normalized.length;

        // Classify items
        const classified = classifyAll(normalized, config.therapyAreas, config.queriesByTherapy, source);
        counters.itemsClassified += classified.length;

        // Score items
        const scored = scoreAll(classified, source);

        // Add to collection
        allItems.push(...scored);

        sourceResults.push({
          source,
          result: { success: true, itemCount: scored.length }
        });

        counters.sourcesSucceeded++;

        // Apply politeness delay
        await applyPolitenessDelay(env.POLITENESS_DELAY_MS);

      } catch (error) {
        console.error(`❌ Source failed: ${source.name}`, error.message);
        counters.sourcesFailed++;
        counters.errors.push({
          source: source.name,
          message: error.message
        });

        sourceResults.push({
          source,
          result: { success: false, itemCount: 0, error: error.message }
        });

        // Continue with other sources
      }
    }

    console.log(`\n📊 Fetching complete: ${allItems.length} total items`);

    // Deduplicate
    const deduplicated = await deduplicateItems(allItems, api, {
      lookbackDays: args.backfillDays || 30
    });
    counters.itemsDeduplicated = allItems.length - deduplicated.length;

    // Select for publishing
    const selection = selectItemsForPublishing(deduplicated, {
      publishPerTherapy: env.PUBLISH_PER_THERAPY,
      globalMinPct: env.GLOBAL_MIN_PCT_DEFAULT,
      globalMaxPct: env.GLOBAL_MAX_PCT_DEFAULT,
      queriesByTherapy: config.queriesByTherapy
    });

    counters.itemsPublished = selection.published.length;
    counters.itemsQueued = selection.queued.length;
    counters.itemsNeedsReview = selection.needsReview.length;

    // Combine all items for writing
    const itemsToWrite = [
      ...selection.published,
      ...selection.queued,
      ...selection.needsReview
    ];

    // Enforce write limit
    if (itemsToWrite.length > env.MAX_ITEMS_WRITE_PER_RUN) {
      counters.warnings.push(
        `Write limit exceeded: ${itemsToWrite.length} > ${env.MAX_ITEMS_WRITE_PER_RUN}`
      );
    }

    // Write items
    const writeStats = await writeItems(itemsToWrite, api, {
      maxItemsPerRun: env.MAX_ITEMS_WRITE_PER_RUN,
      runMode: env.RUN_MODE
    });

    counters.itemsWritten = writeStats.succeeded;

    if (writeStats.failed > 0) {
      counters.errors.push(...writeStats.errors);
    }

    // Update source statuses
    await updateAllSourceStatuses(api, sourceResults, env.RUN_MODE === 'dryrun');

    // Finish run record
    await finishRunRecord(api, runRecord.id, counters);

    console.log('\n✅ Worker execution complete!');
    console.log(`\nSummary:`);
    console.log(`  Sources: ${counters.sourcesSucceeded}/${counters.sourcesAttempted} succeeded`);
    console.log(`  Items fetched: ${counters.itemsFetched}`);
    console.log(`  Items written: ${counters.itemsWritten}`);
    console.log(`  Published: ${counters.itemsPublished}`);
    console.log(`  Queued: ${counters.itemsQueued}`);
    console.log(`  Needs Review: ${counters.itemsNeedsReview}`);
    console.log(`  Errors: ${counters.errors.length}`);

    process.exit(0);

  } catch (error) {
    console.error('\n❌ FATAL ERROR:', error.message);
    console.error(error.stack);

    // Mark run as failed
    await failRunRecord(api, runRecord.id, error);

    process.exit(1);
  }
}

// Run main function
main().catch(error => {
  console.error('Unhandled error:', error);
  process.exit(1);
});
