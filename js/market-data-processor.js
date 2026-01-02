/**
 * Market Data Processor
 * Handles JSON validation, transformation, and calculations for market data uploads
 */

const MarketDataProcessor = {
    /**
     * Validate JSON structure and content
     */
    validateJSON(jsonData) {
        const errors = [];
        const warnings = [];

        // Check if it's an array
        if (!Array.isArray(jsonData)) {
            errors.push('JSON must be an array of records');
            return { valid: false, errors, warnings };
        }

        if (jsonData.length === 0) {
            errors.push('JSON array is empty');
            return { valid: false, errors, warnings };
        }

        // Validate each record
        const requiredFields = ['Year', 'Quarter', 'Therapy Area', 'Segment', 'INR Crores'];
        const validQuarters = ['Q1', 'Q2', 'Q3', 'Q4'];

        jsonData.forEach((record, index) => {
            // Check required fields
            requiredFields.forEach(field => {
                if (!(field in record) || record[field] === null || record[field] === undefined) {
                    errors.push(`Record ${index + 1}: Missing required field "${field}"`);
                }
            });

            // Validate year
            if (record.Year) {
                const year = parseInt(record.Year);
                if (isNaN(year) || year < 2000 || year > 2050) {
                    errors.push(`Record ${index + 1}: Invalid year "${record.Year}" (must be 2000-2050)`);
                }
            }

            // Validate quarter
            if (record.Quarter && !validQuarters.includes(record.Quarter)) {
                errors.push(`Record ${index + 1}: Invalid quarter "${record.Quarter}" (must be Q1, Q2, Q3, or Q4)`);
            }

            // Validate market size
            if (record['INR Crores'] !== undefined) {
                const size = parseFloat(record['INR Crores']);
                if (isNaN(size) || size < 0) {
                    errors.push(`Record ${index + 1}: Invalid market size "${record['INR Crores']}" (must be a positive number)`);
                }
            }

            // Validate therapy area
            if (record['Therapy Area'] && typeof record['Therapy Area'] !== 'string') {
                errors.push(`Record ${index + 1}: Therapy Area must be a string`);
            }

            // Validate segment
            if (record.Segment && typeof record.Segment !== 'string') {
                errors.push(`Record ${index + 1}: Segment must be a string`);
            }
        });

        // Check for consistency
        const therapyAreas = [...new Set(jsonData.map(r => r['Therapy Area']))];
        if (therapyAreas.length > 1) {
            warnings.push(`Multiple therapy areas found in file: ${therapyAreas.join(', ')}. Consider uploading one therapy area at a time.`);
        }

        return {
            valid: errors.length === 0,
            errors,
            warnings,
            recordCount: jsonData.length,
            therapyAreas,
            dateRange: this.getDateRange(jsonData)
        };
    },

    /**
     * Get date range from records
     */
    getDateRange(records) {
        const periods = records.map(r => `${r.Quarter}-${r.Year}`).sort();
        return {
            start: periods[0],
            end: periods[periods.length - 1]
        };
    },

    /**
     * Transform JSON records to database format
     */
    transformRecords(jsonData, therapyAreaOverride = null) {
        const transformed = [];

        jsonData.forEach(record => {
            // Clean up the record
            const therapyArea = therapyAreaOverride || record['Therapy Area'];
            const year = parseInt(record.Year);
            const quarter = record.Quarter;
            const segment = record.Segment.trim();
            const marketSize = parseFloat(record['INR Crores']);

            // Create period string
            const period = `${quarter}-${year}`;

            transformed.push({
                therapy_area: therapyArea,
                segment: segment,
                year: year,
                quarter: quarter,
                period: period,
                period_type: 'Quarter',
                market_size: marketSize,
                market_share: null, // Will be calculated
                growth_rate: null   // Will be calculated
            });
        });

        return transformed;
    },

    /**
     * Calculate yearly aggregates from quarterly data
     */
    calculateYearlyAggregates(quarterlyRecords) {
        const yearlyData = {};

        quarterlyRecords.forEach(record => {
            const key = `${record.therapy_area}|${record.segment}|${record.year}`;

            if (!yearlyData[key]) {
                yearlyData[key] = {
                    therapy_area: record.therapy_area,
                    segment: record.segment,
                    year: record.year,
                    quarter: null,
                    period: String(record.year),
                    period_type: 'Year',
                    market_size: 0,
                    market_share: null,
                    growth_rate: null
                };
            }

            yearlyData[key].market_size += record.market_size;
        });

        // Round market sizes to 2 decimal places
        Object.values(yearlyData).forEach(record => {
            record.market_size = Math.round(record.market_size * 100) / 100;
        });

        return Object.values(yearlyData);
    },

    /**
     * Calculate total market for each period
     */
    calculateTotalMarket(records) {
        const totals = {};

        records.forEach(record => {
            const key = `${record.therapy_area}|${record.period}|${record.period_type}`;

            if (!totals[key]) {
                totals[key] = {
                    therapy_area: record.therapy_area,
                    segment: 'Total Market',
                    year: record.year,
                    quarter: record.quarter,
                    period: record.period,
                    period_type: record.period_type,
                    market_size: 0,
                    market_share: 100, // Total is always 100%
                    growth_rate: null
                };
            }

            totals[key].market_size += record.market_size;
        });

        // Round market sizes
        Object.values(totals).forEach(record => {
            record.market_size = Math.round(record.market_size * 100) / 100;
        });

        return Object.values(totals);
    },

    /**
     * Calculate market share percentages
     */
    calculateMarketShares(records, totalMarketRecords) {
        const recordsWithShares = records.map(record => {
            // Skip if already a Total Market record
            if (record.segment === 'Total Market') {
                return record;
            }

            // Find matching total
            const total = totalMarketRecords.find(t =>
                t.therapy_area === record.therapy_area &&
                t.period === record.period &&
                t.period_type === record.period_type
            );

            if (total && total.market_size > 0) {
                const share = (record.market_size / total.market_size) * 100;
                return {
                    ...record,
                    market_share: Math.round(share * 100) / 100 // Round to 2 decimals
                };
            }

            return record;
        });

        return recordsWithShares;
    },

    /**
     * Calculate growth rates (quarter-over-quarter or year-over-year)
     */
    calculateGrowthRates(records) {
        // Group by therapy area and segment
        const groups = {};

        records.forEach(record => {
            const key = `${record.therapy_area}|${record.segment}|${record.period_type}`;
            if (!groups[key]) {
                groups[key] = [];
            }
            groups[key].push(record);
        });

        // Calculate growth for each group
        Object.values(groups).forEach(group => {
            // Sort by period
            group.sort((a, b) => {
                if (a.year !== b.year) return a.year - b.year;
                if (a.quarter && b.quarter) {
                    return a.quarter.localeCompare(b.quarter);
                }
                return 0;
            });

            // Calculate growth rate for each record (compared to previous)
            for (let i = 1; i < group.length; i++) {
                const current = group[i];
                const previous = group[i - 1];

                if (previous.market_size > 0) {
                    const growthRate = ((current.market_size - previous.market_size) / previous.market_size) * 100;
                    current.growth_rate = Math.round(growthRate * 100) / 100; // Round to 2 decimals
                }
            }
        });

        return records;
    },

    /**
     * Get summary statistics
     */
    getSummary(records) {
        const therapyAreas = [...new Set(records.map(r => r.therapy_area))];
        const segments = [...new Set(records.map(r => r.segment).filter(s => s !== 'Total Market'))];
        const periods = [...new Set(records.map(r => r.period))].sort();

        const quarterlyRecords = records.filter(r => r.period_type === 'Quarter');
        const yearlyRecords = records.filter(r => r.period_type === 'Year');

        return {
            totalRecords: records.length,
            therapyAreas: therapyAreas,
            segments: segments.length,
            segmentNames: segments,
            dateRange: {
                start: periods[0],
                end: periods[periods.length - 1]
            },
            quarterlyRecords: quarterlyRecords.length,
            yearlyRecords: yearlyRecords.length,
            periods: periods.length
        };
    },

    /**
     * Process complete workflow: validate, transform, calculate
     */
    async processMarketData(jsonData, therapyAreaOverride = null, existingTherapyAreas = []) {
        try {
            // Step 1: Validate JSON
            const validation = this.validateJSON(jsonData);
            if (!validation.valid) {
                return {
                    success: false,
                    error: 'Validation failed',
                    errors: validation.errors,
                    warnings: validation.warnings
                };
            }

            // Step 2: Validate therapy area exists
            const therapyArea = therapyAreaOverride || validation.therapyAreas[0];
            const therapyAreaExists = existingTherapyAreas.some(
                ta => ta.therapy_name.toLowerCase() === therapyArea.toLowerCase()
            );

            if (!therapyAreaExists) {
                return {
                    success: false,
                    error: `Therapy Area "${therapyArea}" does not exist. Please create it first or select an existing therapy area.`,
                    suggestedTherapyArea: therapyArea,
                    availableTherapyAreas: existingTherapyAreas.map(ta => ta.therapy_name)
                };
            }

            // Normalize therapy area name to match database
            const normalizedTherapyArea = existingTherapyAreas.find(
                ta => ta.therapy_name.toLowerCase() === therapyArea.toLowerCase()
            ).therapy_name;

            // Step 3: Transform records
            console.log('Transforming records...');
            const quarterlyRecords = this.transformRecords(jsonData, normalizedTherapyArea);

            // Step 4: Calculate yearly aggregates
            console.log('Calculating yearly aggregates...');
            const yearlyRecords = this.calculateYearlyAggregates(quarterlyRecords);

            // Step 5: Combine quarterly and yearly
            const allRecords = [...quarterlyRecords, ...yearlyRecords];

            // Step 6: Calculate total market
            console.log('Calculating total market...');
            const totalMarketRecords = this.calculateTotalMarket(allRecords);

            // Step 7: Combine all records
            const allRecordsWithTotals = [...allRecords, ...totalMarketRecords];

            // Step 8: Calculate market shares
            console.log('Calculating market shares...');
            const recordsWithShares = this.calculateMarketShares(allRecordsWithTotals, totalMarketRecords);

            // Step 9: Calculate growth rates
            console.log('Calculating growth rates...');
            const finalRecords = this.calculateGrowthRates(recordsWithShares);

            // Step 10: Get summary
            const summary = this.getSummary(finalRecords);

            return {
                success: true,
                records: finalRecords,
                summary: summary,
                warnings: validation.warnings,
                breakdown: {
                    quarterlyRecords: quarterlyRecords.length,
                    yearlyRecords: yearlyRecords.length,
                    totalMarketRecords: totalMarketRecords.length,
                    totalRecords: finalRecords.length
                }
            };

        } catch (error) {
            console.error('Error processing market data:', error);
            return {
                success: false,
                error: error.message,
                errors: [error.message]
            };
        }
    },

    /**
     * Check for duplicate records in existing data
     */
    async checkDuplicates(newRecords, therapyArea) {
        try {
            // Fetch existing data for this therapy area
            const response = await fetch(`tables/market_subsegments?limit=1000`);
            const data = await response.json();

            const existingRecords = data.data.filter(r => r.therapy_area === therapyArea);

            if (existingRecords.length === 0) {
                return {
                    hasDuplicates: false,
                    duplicateCount: 0,
                    existingCount: 0
                };
            }

            // Create a set of existing keys
            const existingKeys = new Set(
                existingRecords.map(r => `${r.therapy_area}|${r.segment}|${r.period}`)
            );

            // Check how many new records are duplicates
            const duplicates = newRecords.filter(r => {
                const key = `${r.therapy_area}|${r.segment}|${r.period}`;
                return existingKeys.has(key);
            });

            return {
                hasDuplicates: duplicates.length > 0,
                duplicateCount: duplicates.length,
                existingCount: existingRecords.length,
                duplicates: duplicates.slice(0, 10) // Return first 10 for preview
            };

        } catch (error) {
            console.error('Error checking duplicates:', error);
            return {
                hasDuplicates: false,
                duplicateCount: 0,
                existingCount: 0,
                error: error.message
            };
        }
    },

    /**
     * Upload records to database
     */
    async uploadRecords(records, uploadMode = 'append', therapyArea = null, onProgress = null) {
        try {
            const tableName = 'market_subsegments';
            let uploadedCount = 0;
            let skippedCount = 0;
            let updatedCount = 0;
            let errors = [];

            // If replace mode, delete existing data first
            if (uploadMode === 'replace' && therapyArea) {
                console.log(`Deleting existing data for ${therapyArea}...`);
                await this.deleteExistingData(therapyArea);
            }

            // Upload in batches of 50
            const batchSize = 50;
            const totalBatches = Math.ceil(records.length / batchSize);

            for (let i = 0; i < records.length; i += batchSize) {
                const batch = records.slice(i, i + batchSize);
                const currentBatch = Math.floor(i / batchSize) + 1;

                if (onProgress) {
                    onProgress(i, records.length, `Uploading batch ${currentBatch}/${totalBatches}...`);
                }

                for (const record of batch) {
                    try {
                        if (uploadMode === 'update') {
                            // Check if record exists
                            const existing = await this.findExistingRecord(record);
                            if (existing) {
                                // Update existing record
                                await fetch(`tables/${tableName}/${existing.id}`, {
                                    method: 'PUT',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify(record)
                                });
                                updatedCount++;
                            } else {
                                // Insert new record
                                await fetch(`tables/${tableName}`, {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify(record)
                                });
                                uploadedCount++;
                            }
                        } else {
                            // Append mode: just insert
                            await fetch(`tables/${tableName}`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify(record)
                            });
                            uploadedCount++;
                        }
                    } catch (error) {
                        console.error('Error uploading record:', error);
                        errors.push(`Failed to upload record: ${error.message}`);
                        skippedCount++;
                    }
                }

                // Small delay to prevent overwhelming the server
                await new Promise(resolve => setTimeout(resolve, 100));
            }

            if (onProgress) {
                onProgress(records.length, records.length, 'Upload complete!');
            }

            return {
                success: true,
                uploadedCount,
                updatedCount,
                skippedCount,
                totalRecords: records.length,
                errors: errors.length > 0 ? errors : null
            };

        } catch (error) {
            console.error('Error in upload process:', error);
            return {
                success: false,
                error: error.message,
                uploadedCount: 0,
                skippedCount: records.length
            };
        }
    },

    /**
     * Delete existing data for therapy area
     */
    async deleteExistingData(therapyArea) {
        try {
            let page = 1;
            let deletedCount = 0;

            while (true) {
                const response = await fetch(`tables/market_subsegments?page=${page}&limit=100`);
                const data = await response.json();

                if (!data.data || data.data.length === 0) break;

                for (const record of data.data) {
                    if (record.therapy_area === therapyArea) {
                        await fetch(`tables/market_subsegments/${record.id}`, {
                            method: 'DELETE'
                        });
                        deletedCount++;
                    }
                }

                if (data.data.length < 100) break;
                page++;
            }

            console.log(`Deleted ${deletedCount} existing records`);
            return deletedCount;

        } catch (error) {
            console.error('Error deleting existing data:', error);
            throw error;
        }
    },

    /**
     * Find existing record by therapy area, segment, and period
     */
    async findExistingRecord(record) {
        try {
            const response = await fetch(`tables/market_subsegments?limit=1000`);
            const data = await response.json();

            return data.data.find(r =>
                r.therapy_area === record.therapy_area &&
                r.segment === record.segment &&
                r.period === record.period
            );
        } catch (error) {
            console.error('Error finding existing record:', error);
            return null;
        }
    }
};
