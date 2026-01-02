/**
 * Benchmark Data Processor
 * Handles validation, transformation, and upload of benchmark JSON files
 * Supports multiple files per therapy area with variable schemas
 */

const BenchmarkProcessor = {
    // Valid topic names that map to vertical tabs
    VALID_TOPICS: [
        'Market Overview',
        'Field Force Productivity',
        'Field Force Coverage',
        'Other Field Force KPIs',
        'Patient Support',
        'Investment and ROI',
        'Capability Gap'
    ],

    // Topic display names for UI
    TOPIC_DISPLAY_NAMES: {
        'Market Overview': 'Market Overview',
        'Field Force Productivity': 'Field Force Productivity',
        'Field Force Coverage': 'Field Force Coverage',
        'Other Field Force KPIs': 'Other Field Force KPIs',
        'Patient Support': 'Patient Support',
        'Investment and ROI': 'Investment and ROI',
        'Capability Gap': 'Capability Gap'
    },

    /**
     * Process multiple JSON files for a therapy area
     * @param {Array} files - Array of File objects
     * @returns {Promise<Object>} - Validation results and processed data
     */
    async processFiles(files) {
        console.log('Processing', files.length, 'benchmark files');
        
        const results = {
            success: false,
            therapyArea: null,
            files: [],
            totalRecords: 0,
            recordsByTopic: {},
            errors: [],
            warnings: []
        };

        try {
            // Read and parse all files
            const fileData = await Promise.all(
                Array.from(files).map(file => this.readFile(file))
            );

            console.log('All files read successfully');

            // Validate and process each file
            for (let i = 0; i < fileData.length; i++) {
                const { filename, content } = fileData[i];
                console.log(`Processing file: ${filename}`);

                const fileResult = this.validateAndProcessFile(filename, content, results.therapyArea);
                
                if (!fileResult.valid) {
                    results.errors.push(...fileResult.errors);
                    continue;
                }

                // Set therapy area from first valid file
                if (!results.therapyArea) {
                    results.therapyArea = fileResult.therapyArea;
                }

                // Check therapy area consistency
                if (fileResult.therapyArea !== results.therapyArea) {
                    results.errors.push(`File "${filename}" has different therapy area "${fileResult.therapyArea}" (expected "${results.therapyArea}")`);
                    continue;
                }

                results.files.push(fileResult);
                results.totalRecords += fileResult.records.length;
                
                // Track records by topic
                if (!results.recordsByTopic[fileResult.topic]) {
                    results.recordsByTopic[fileResult.topic] = 0;
                }
                results.recordsByTopic[fileResult.topic] += fileResult.records.length;
            }

            // Final validation
            if (results.errors.length > 0) {
                results.success = false;
                return results;
            }

            if (results.files.length === 0) {
                results.errors.push('No valid files found');
                results.success = false;
                return results;
            }

            if (!results.therapyArea) {
                results.errors.push('No therapy area found in any file');
                results.success = false;
                return results;
            }

            results.success = true;
            console.log('All files processed successfully:', results);
            return results;

        } catch (error) {
            console.error('Error processing files:', error);
            results.errors.push(`Processing error: ${error.message}`);
            results.success = false;
            return results;
        }
    },

    /**
     * Read a file and parse JSON
     * @param {File} file
     * @returns {Promise<Object>}
     */
    readFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    const content = JSON.parse(e.target.result);
                    resolve({ filename: file.name, content });
                } catch (error) {
                    reject(new Error(`Failed to parse "${file.name}": ${error.message}`));
                }
            };
            
            reader.onerror = () => {
                reject(new Error(`Failed to read "${file.name}"`));
            };
            
            reader.readAsText(file);
        });
    },

    /**
     * Validate and process a single file
     * @param {string} filename
     * @param {Array} content - Parsed JSON array
     * @param {string} expectedTherapyArea - Expected therapy area (null for first file)
     * @returns {Object} - Validation result
     */
    validateAndProcessFile(filename, content, expectedTherapyArea = null) {
        const result = {
            valid: false,
            filename,
            therapyArea: null,
            topic: null,
            records: [],
            columns: [],
            errors: []
        };

        // Check if content is an array
        if (!Array.isArray(content)) {
            result.errors.push(`"${filename}" must contain a JSON array`);
            return result;
        }

        if (content.length === 0) {
            result.errors.push(`"${filename}" is empty`);
            return result;
        }

        // Validate first record structure
        const firstRecord = content[0];
        
        if (!firstRecord['Therapy Area']) {
            result.errors.push(`"${filename}" missing "Therapy Area" column`);
            return result;
        }

        if (!firstRecord['Topic']) {
            result.errors.push(`"${filename}" missing "Topic" column`);
            return result;
        }

        const therapyArea = firstRecord['Therapy Area'];
        const topic = firstRecord['Topic'];

        // Validate therapy area
        if (typeof therapyArea !== 'string' || therapyArea.trim() === '') {
            result.errors.push(`"${filename}" has invalid therapy area`);
            return result;
        }

        // Validate topic
        if (!this.VALID_TOPICS.includes(topic)) {
            result.errors.push(
                `"${filename}" has invalid topic "${topic}". Valid topics are: ${this.VALID_TOPICS.join(', ')}`
            );
            return result;
        }

        // Check therapy area consistency
        if (expectedTherapyArea && therapyArea !== expectedTherapyArea) {
            result.errors.push(
                `"${filename}" has therapy area "${therapyArea}" but expected "${expectedTherapyArea}"`
            );
            return result;
        }

        // Check all records have same therapy area and topic
        for (let i = 0; i < content.length; i++) {
            const record = content[i];
            
            if (record['Therapy Area'] !== therapyArea) {
                result.errors.push(
                    `"${filename}" record ${i + 1} has different therapy area "${record['Therapy Area']}"`
                );
                return result;
            }

            if (record['Topic'] !== topic) {
                result.errors.push(
                    `"${filename}" record ${i + 1} has different topic "${record['Topic']}"`
                );
                return result;
            }
        }

        // Extract column names (all keys except Therapy Area and Topic)
        const columns = Object.keys(firstRecord).filter(
            key => key !== 'Therapy Area' && key !== 'Topic'
        );

        // Transform records for database
        const transformedRecords = content.map((record, index) => {
            // Extract dynamic data (all fields except Therapy Area and Topic)
            const data = {};
            columns.forEach(col => {
                data[col] = record[col];
            });

            // Determine the metric field (first meaningful field)
            let metricValue = '';
            const metricFields = ['Metric', 'Role Type', 'HCP Tier'];
            for (const field of metricFields) {
                if (data[field]) {
                    metricValue = data[field];
                    break;
                }
            }
            if (!metricValue && columns.length > 0) {
                metricValue = data[columns[0]];
            }

            return {
                therapy_area: therapyArea,
                topic: topic,
                metric: metricValue || `Record ${index + 1}`,
                data: JSON.stringify(data)
            };
        });

        result.valid = true;
        result.therapyArea = therapyArea;
        result.topic = topic;
        result.records = transformedRecords;
        result.columns = columns;

        console.log(`File "${filename}" validated:`, {
            therapyArea,
            topic,
            recordCount: transformedRecords.length,
            columns
        });

        return result;
    },

    /**
     * Upload processed records to database
     * @param {Object} processedData - Results from processFiles()
     * @returns {Promise<Object>} - Upload result
     */
    async uploadToDatabase(processedData) {
        console.log('Starting database upload for:', processedData.therapyArea);
        
        const result = {
            success: false,
            recordsUploaded: 0,
            errors: []
        };

        try {
            // Combine all records from all files
            const allRecords = [];
            processedData.files.forEach(file => {
                allRecords.push(...file.records);
            });

            console.log(`Uploading ${allRecords.length} total records`);

            // Upload records one at a time (API expects single object, not array)
            for (let i = 0; i < allRecords.length; i++) {
                const record = allRecords[i];
                
                if ((i + 1) % 10 === 0 || i === allRecords.length - 1) {
                    console.log(`Uploading record ${i + 1} of ${allRecords.length}`);
                }

                const response = await fetch('tables/benchmarks', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(record)
                });

                if (!response.ok) {
                    const error = await response.text();
                    throw new Error(`Record ${i + 1} upload failed: ${error}`);
                }

                result.recordsUploaded++;
            }

            result.success = true;
            console.log('Upload complete:', result.recordsUploaded, 'records');
            return result;

        } catch (error) {
            console.error('Upload error:', error);
            result.errors.push(error.message);
            return result;
        }
    },

    /**
     * Get existing benchmarks for a therapy area (for duplicate checking)
     * @param {string} therapyArea
     * @returns {Promise<Array>}
     */
    async getExistingBenchmarks(therapyArea) {
        try {
            const response = await fetch(`tables/benchmarks?limit=1000`);
            const data = await response.json();
            
            return (data.data || []).filter(
                record => record.therapy_area === therapyArea
            );
        } catch (error) {
            console.error('Error fetching existing benchmarks:', error);
            return [];
        }
    },

    /**
     * Delete existing benchmarks for a therapy area
     * @param {string} therapyArea
     * @returns {Promise<Object>}
     */
    async deleteExistingBenchmarks(therapyArea) {
        console.log('Deleting existing benchmarks for:', therapyArea);
        
        try {
            const existing = await this.getExistingBenchmarks(therapyArea);
            console.log('Found', existing.length, 'existing records');

            if (existing.length === 0) {
                return { success: true, deletedCount: 0 };
            }

            // Delete in batches
            let deletedCount = 0;
            for (const record of existing) {
                await fetch(`tables/benchmarks/${record.id}`, {
                    method: 'DELETE'
                });
                deletedCount++;
            }

            console.log('Deleted', deletedCount, 'records');
            return { success: true, deletedCount };

        } catch (error) {
            console.error('Error deleting benchmarks:', error);
            return { success: false, error: error.message };
        }
    }
};

// Make available globally
window.BenchmarkProcessor = BenchmarkProcessor;
