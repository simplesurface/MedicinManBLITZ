/**
 * HCP Data Processor
 * Handles JSON validation, normalization, and transformation for HCP database uploads
 * 
 * Normalization Rules:
 * - Phone #1-5 → phoneNumbers array (trim, filter blanks, de-dup)
 * - Therapy Area-* → therapyAreas array (dynamic detection, trim, filter, de-dup)
 * - Website → add https:// if missing
 * - Email → validate, filter "0" and "not working"
 * - Latitude/Longitude → parse float, validate range (-90 to 90, -180 to 180)
 * - HCP_Count → parse int, handle invalid/negative
 */

const HCPDataProcessor = {
    /**
     * Main entry point: Process HCP data from JSON
     */
    async processHCPData(jsonData, therapyAreaOverride = null, existingTherapyAreas = []) {
        console.log('Processing HCP data:', jsonData.length, 'records');
        
        // Step 1: Validate JSON structure
        const validation = this.validateJSON(jsonData);
        
        if (!validation.valid) {
            return {
                success: false,
                error: 'Validation failed',
                errors: validation.errors,
                warnings: validation.warnings
            };
        }
        
        // Step 2: Normalize and transform records
        const transformResult = this.transformRecords(jsonData, therapyAreaOverride);
        
        if (!transformResult.success) {
            return {
                success: false,
                error: transformResult.error,
                errors: transformResult.errors || []
            };
        }
        
        // Step 3: Generate summary statistics
        const summary = this.generateSummary(transformResult.records);
        
        return {
            success: true,
            records: transformResult.records,
            summary: summary,
            warnings: validation.warnings.concat(transformResult.warnings || []),
            validation: validation
        };
    },
    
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
        
        // Required fields
        const requiredFields = ['Hospital_Clinic_Name', 'City', 'State', 'Hospital_Type', 'Therapy_Area_Key'];
        
        // Validate each record
        jsonData.forEach((record, index) => {
            const recordNum = index + 1;
            
            // Check required fields
            requiredFields.forEach(field => {
                if (!record[field] || record[field] === null || record[field] === undefined || record[field] === '') {
                    errors.push(`Record ${recordNum}: Missing required field "${field}"`);
                }
            });
            
            // Validate Hospital_Type enum
            const validTypes = ['Clinic', 'Hospital', 'Medical College'];
            if (record.Hospital_Type && !validTypes.includes(record.Hospital_Type)) {
                warnings.push(`Record ${recordNum}: Invalid Hospital_Type "${record.Hospital_Type}". Expected: ${validTypes.join(', ')}`);
            }
            
            // Validate coordinates if present
            if (record.Latitude !== undefined && record.Latitude !== null && record.Latitude !== '') {
                const lat = parseFloat(record.Latitude);
                if (isNaN(lat) || lat < -90 || lat > 90) {
                    warnings.push(`Record ${recordNum}: Invalid latitude "${record.Latitude}" (must be -90 to 90)`);
                }
            }
            
            if (record.Longitude !== undefined && record.Longitude !== null && record.Longitude !== '') {
                const lng = parseFloat(record.Longitude);
                if (isNaN(lng) || lng < -180 || lng > 180) {
                    warnings.push(`Record ${recordNum}: Invalid longitude "${record.Longitude}" (must be -180 to 180)`);
                }
            }
            
            // Validate HCP_Count
            if (record.HCP_Count !== undefined && record.HCP_Count !== null && record.HCP_Count !== '') {
                const count = parseInt(record.HCP_Count);
                if (isNaN(count) || count < 0) {
                    warnings.push(`Record ${recordNum}: Invalid HCP_Count "${record.HCP_Count}" (must be a non-negative integer)`);
                }
            }
            
            // Warn about missing coordinates
            if (!record.Latitude || !record.Longitude) {
                warnings.push(`Record ${recordNum}: Missing coordinates - "${record.Hospital_Clinic_Name}" will not appear on map`);
            }
        });
        
        // Check for duplicate hospital names
        const hospitalNames = jsonData.map(r => r.Hospital_Clinic_Name).filter(Boolean);
        const uniqueNames = new Set(hospitalNames);
        if (hospitalNames.length !== uniqueNames.size) {
            warnings.push(`Duplicate hospital names detected. Records will be stored separately with unique IDs.`);
        }
        
        return {
            valid: errors.length === 0,
            errors,
            warnings,
            recordCount: jsonData.length
        };
    },
    
    /**
     * Transform JSON records to database format
     */
    transformRecords(jsonData, therapyAreaOverride = null) {
        const transformed = [];
        const errors = [];
        const warnings = [];
        
        jsonData.forEach((record, index) => {
            const recordNum = index + 1;
            
            try {
                // Normalize all fields
                // NOTE: Do NOT include id, created_at, updated_at - these are system fields
                // managed automatically by the RESTful Table API
                const normalized = {
                    therapy_area: therapyAreaOverride || record.Therapy_Area_Key || 'Unknown',
                    hospital_clinic_name: this.normalizeText(record.Hospital_Clinic_Name),
                    full_address: this.normalizeText(record.Full_Address),
                    hospital_type: record.Hospital_Type || 'Hospital',
                    city: this.normalizeText(record.City),
                    state: this.normalizeText(record.State),
                    city_state: record.City_State || `${this.normalizeText(record.City)}, ${this.normalizeText(record.State)}`,
                    therapy_area_key: this.normalizeText(record.Therapy_Area_Key)
                };
                
                // Normalize coordinates
                const coords = this.normalizeCoordinates(record.Latitude, record.Longitude);
                normalized.latitude = coords.latitude;
                normalized.longitude = coords.longitude;
                
                // Normalize HCP count
                normalized.hcp_count = this.normalizeHCPCount(record.HCP_Count);
                
                // Normalize website
                normalized.website = this.normalizeWebsite(record.Website);
                
                // Normalize email
                normalized.email = this.normalizeEmail(record.Email);
                
                // Normalize phone numbers (Phone #1 through Phone #5)
                normalized.phone_numbers = this.normalizePhones(record);
                
                // Normalize therapy areas (Therapy Area-1 through Therapy Area-N)
                normalized.therapy_areas = this.normalizeTherapyAreas(record);
                
                transformed.push(normalized);
                
            } catch (error) {
                errors.push(`Record ${recordNum}: Transformation error - ${error.message}`);
                console.error(`Error transforming record ${recordNum}:`, error, record);
            }
        });
        
        if (errors.length > 0) {
            return {
                success: false,
                error: 'Some records failed transformation',
                errors,
                warnings
            };
        }
        
        return {
            success: true,
            records: transformed,
            warnings
        };
    },
    
    /**
     * Normalize text fields (trim and clean)
     */
    normalizeText(value) {
        if (!value || value === null || value === undefined) return '';
        return String(value).trim();
    },
    
    /**
     * Normalize coordinates
     */
    normalizeCoordinates(lat, lng) {
        let latitude = null;
        let longitude = null;
        
        // Parse latitude
        if (lat !== null && lat !== undefined && lat !== '') {
            const parsedLat = parseFloat(lat);
            if (!isNaN(parsedLat) && parsedLat >= -90 && parsedLat <= 90) {
                latitude = parsedLat;
            }
        }
        
        // Parse longitude
        if (lng !== null && lng !== undefined && lng !== '') {
            const parsedLng = parseFloat(lng);
            if (!isNaN(parsedLng) && parsedLng >= -180 && parsedLng <= 180) {
                longitude = parsedLng;
            }
        }
        
        return { latitude, longitude };
    },
    
    /**
     * Normalize HCP count
     */
    normalizeHCPCount(count) {
        if (!count || count === null || count === undefined || count === '') return 0;
        
        const parsed = parseInt(count);
        if (isNaN(parsed) || parsed < 0) return 0;
        
        return parsed;
    },
    
    /**
     * Normalize website URL (add https:// if missing)
     */
    normalizeWebsite(url) {
        if (!url || url === null || url === undefined) return null;
        
        const trimmed = String(url).trim();
        if (trimmed === '' || trimmed === '0') return null;
        
        // Add https:// if no protocol
        if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
            return 'https://' + trimmed;
        }
        
        return trimmed;
    },
    
    /**
     * Normalize email (validate and filter invalid)
     */
    normalizeEmail(email) {
        if (!email || email === null || email === undefined) return null;
        
        const trimmed = String(email).trim().toLowerCase();
        
        // Filter out invalid emails
        if (trimmed === '' || trimmed === '0' || trimmed.includes('not working') || trimmed.includes('na')) {
            return null;
        }
        
        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(trimmed)) {
            return null;
        }
        
        return trimmed;
    },
    
    /**
     * Normalize phone numbers from Phone #1 through Phone #5
     * Returns array of unique, non-empty phone numbers
     */
    normalizePhones(record) {
        const phones = [];
        
        // Collect phone fields (Phone #1 through Phone #5)
        for (let i = 1; i <= 5; i++) {
            const fieldName = `Phone #${i}`;
            const phone = record[fieldName];
            
            if (phone && phone !== null && phone !== undefined) {
                const trimmed = String(phone).trim();
                
                // Skip empty, null, or invalid values
                if (trimmed !== '' && trimmed !== '0' && trimmed !== 'null' && trimmed !== 'N/A') {
                    phones.push(trimmed);
                }
            }
        }
        
        // Remove duplicates while preserving order
        const unique = [];
        const seen = new Set();
        
        phones.forEach(phone => {
            if (!seen.has(phone)) {
                seen.add(phone);
                unique.push(phone);
            }
        });
        
        return unique;
    },
    
    /**
     * Normalize therapy areas from Therapy Area-1 through Therapy Area-N
     * Dynamically detects all Therapy Area-* fields
     * Returns array of unique, non-empty therapy areas
     */
    normalizeTherapyAreas(record) {
        const therapyAreas = [];
        
        // Get all keys that match "Therapy Area-\d+"
        const therapyKeys = Object.keys(record).filter(key => /^Therapy Area-\d+$/.test(key));
        
        // Sort keys numerically (Therapy Area-1, Therapy Area-2, etc.)
        therapyKeys.sort((a, b) => {
            const numA = parseInt(a.match(/\d+/)[0]);
            const numB = parseInt(b.match(/\d+/)[0]);
            return numA - numB;
        });
        
        // Extract therapy area values
        therapyKeys.forEach(key => {
            const therapy = record[key];
            
            if (therapy && therapy !== null && therapy !== undefined) {
                const trimmed = String(therapy).trim();
                
                // Skip empty or invalid values
                if (trimmed !== '' && trimmed !== '0' && trimmed !== 'null' && trimmed !== 'N/A' && trimmed !== '-') {
                    therapyAreas.push(trimmed);
                }
            }
        });
        
        // Remove duplicates while preserving order
        const unique = [];
        const seen = new Set();
        
        therapyAreas.forEach(therapy => {
            if (!seen.has(therapy)) {
                seen.add(therapy);
                unique.push(therapy);
            }
        });
        
        return unique;
    },
    
    /**
     * Generate summary statistics
     */
    generateSummary(records) {
        const summary = {
            totalRecords: records.length,
            byHospitalType: {},
            byTherapyArea: {},
            byCityState: {},
            topCities: [],
            validCoordinates: 0,
            missingCoordinates: 0,
            withPhoneNumbers: 0,
            withEmail: 0,
            withWebsite: 0,
            totalHCPs: 0,
            avgHCPsPerFacility: 0
        };
        
        // Collect statistics
        records.forEach(record => {
            // Hospital type breakdown
            const type = record.hospital_type || 'Unknown';
            summary.byHospitalType[type] = (summary.byHospitalType[type] || 0) + 1;
            
            // Therapy area breakdown
            const therapy = record.therapy_area_key || 'Unknown';
            summary.byTherapyArea[therapy] = (summary.byTherapyArea[therapy] || 0) + 1;
            
            // City/State breakdown
            const cityState = record.city_state || `${record.city}, ${record.state}`;
            summary.byCityState[cityState] = (summary.byCityState[cityState] || 0) + 1;
            
            // Coordinates
            if (record.latitude && record.longitude) {
                summary.validCoordinates++;
            } else {
                summary.missingCoordinates++;
            }
            
            // Contact info
            if (record.phone_numbers && record.phone_numbers.length > 0) {
                summary.withPhoneNumbers++;
            }
            if (record.email) {
                summary.withEmail++;
            }
            if (record.website) {
                summary.withWebsite++;
            }
            
            // HCP counts
            summary.totalHCPs += record.hcp_count || 0;
        });
        
        // Calculate averages
        summary.avgHCPsPerFacility = summary.totalRecords > 0 
            ? Math.round(summary.totalHCPs / summary.totalRecords * 10) / 10 
            : 0;
        
        // Top 10 cities
        const cityCounts = Object.entries(summary.byCityState)
            .map(([city, count]) => ({ city, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);
        summary.topCities = cityCounts;
        
        return summary;
    },
    
    /**
     * Check for duplicate records in existing database
     */
    async checkDuplicates(records, therapyArea) {
        try {
            // Fetch existing records for this therapy area
            const response = await fetch(`tables/hcp_database?limit=10000`);
            if (!response.ok) {
                console.warn('Could not fetch existing records for duplicate check');
                return {
                    hasDuplicates: false,
                    duplicates: [],
                    message: 'Duplicate check skipped'
                };
            }
            
            const result = await response.json();
            const existing = (result.data || []).filter(r => r.therapy_area_key === therapyArea);
            
            // Check for duplicate hospital names
            const existingNames = new Set(existing.map(r => r.hospital_clinic_name));
            const duplicates = records.filter(r => existingNames.has(r.hospital_clinic_name));
            
            return {
                hasDuplicates: duplicates.length > 0,
                duplicateCount: duplicates.length,
                duplicates: duplicates.map(r => r.hospital_clinic_name),
                existingCount: existing.length,
                message: duplicates.length > 0 
                    ? `Found ${duplicates.length} hospital(s) that already exist in database`
                    : 'No duplicates found'
            };
            
        } catch (error) {
            console.error('Error checking duplicates:', error);
            return {
                hasDuplicates: false,
                duplicates: [],
                message: 'Duplicate check failed'
            };
        }
    },
    
    /**
     * Generate UUID v4
     */
    generateUUID() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    },
    
    /**
     * Upload records to database
     */
    async uploadRecords(records, therapyArea) {
        console.log(`Uploading ${records.length} HCP records for ${therapyArea}...`);
        
        try {
            const batchSize = 50;
            let uploadedCount = 0;
            let failedCount = 0;
            
            // Upload in batches
            for (let i = 0; i < records.length; i += batchSize) {
                const batch = records.slice(i, i + batchSize);
                
                for (const record of batch) {
                    try {
                        const response = await fetch('tables/hcp_database', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify(record)
                        });
                        
                        if (response.ok) {
                            uploadedCount++;
                        } else {
                            failedCount++;
                            console.error('Failed to upload record:', record.hospital_clinic_name, await response.text());
                        }
                    } catch (error) {
                        failedCount++;
                        console.error('Error uploading record:', error);
                    }
                }
                
                // Progress update
                console.log(`Progress: ${uploadedCount}/${records.length} uploaded`);
            }
            
            return {
                success: failedCount === 0,
                uploadedCount,
                failedCount,
                totalRecords: records.length
            };
            
        } catch (error) {
            console.error('Error uploading records:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
};

// Make it available globally
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HCPDataProcessor;
}
