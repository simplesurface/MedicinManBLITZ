/**
 * Table API Client
 * Handles all interactions with the RESTful Table API
 */

import fetch from 'node-fetch';

export class TableApiClient {
  constructor(config) {
    this.baseUrl = config.baseUrl;
    this.bearerToken = config.bearerToken;
    this.timeout = config.timeout || 20000;
  }

  /**
   * List records from a table with pagination and filtering
   * @param {string} table - Table name
   * @param {object} options - Query options (limit, page, search, sort)
   * @returns {Promise<object>} Response with data array and metadata
   */
  async list(table, options = {}) {
    const params = new URLSearchParams();
    
    if (options.limit) params.append('limit', options.limit);
    if (options.page) params.append('page', options.page);
    if (options.search) params.append('search', options.search);
    if (options.sort) params.append('sort', options.sort);

    const url = `${this.baseUrl}/${table}${params.toString() ? '?' + params.toString() : ''}`;
    
    return this._fetch(url, { method: 'GET' });
  }

  /**
   * Get a single record by ID
   * @param {string} table - Table name
   * @param {string} id - Record ID
   * @returns {Promise<object>} Record object
   */
  async get(table, id) {
    const url = `${this.baseUrl}/${table}/${id}`;
    return this._fetch(url, { method: 'GET' });
  }

  /**
   * Create a new record
   * @param {string} table - Table name
   * @param {object} payload - Record data
   * @returns {Promise<object>} Created record with system fields
   */
  async create(table, payload) {
    const url = `${this.baseUrl}/${table}`;
    return this._fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  }

  /**
   * Partially update a record
   * @param {string} table - Table name
   * @param {string} id - Record ID
   * @param {object} patch - Fields to update
   * @returns {Promise<object>} Updated record
   */
  async patch(table, id, patch) {
    const url = `${this.baseUrl}/${table}/${id}`;
    return this._fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch)
    });
  }

  /**
   * Fully replace a record
   * @param {string} table - Table name
   * @param {string} id - Record ID
   * @param {object} payload - Complete record data
   * @returns {Promise<object>} Updated record
   */
  async put(table, id, payload) {
    const url = `${this.baseUrl}/${table}/${id}`;
    return this._fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  }

  /**
   * Delete a record (soft delete)
   * @param {string} table - Table name
   * @param {string} id - Record ID
   * @returns {Promise<void>}
   */
  async delete(table, id) {
    const url = `${this.baseUrl}/${table}/${id}`;
    return this._fetch(url, { method: 'DELETE' });
  }

  /**
   * Internal fetch wrapper with timeout and error handling
   */
  async _fetch(url, options = {}) {
    // Setup timeout using AbortController
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      // Add authorization header if token present
      const headers = options.headers || {};
      if (this.bearerToken) {
        headers['Authorization'] = `Bearer ${this.bearerToken}`;
      }

      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      // Handle response
      const contentType = response.headers.get('content-type');
      const isJson = contentType && contentType.includes('application/json');

      if (!response.ok) {
        const errorBody = isJson ? await response.json() : await response.text();
        throw new Error(
          `Table API Error: ${response.status} ${response.statusText}\n` +
          `URL: ${url}\n` +
          `Body: ${typeof errorBody === 'object' ? JSON.stringify(errorBody) : errorBody}`
        );
      }

      // Return parsed response (or null for 204 No Content)
      if (response.status === 204) {
        return null;
      }

      return isJson ? await response.json() : await response.text();

    } catch (error) {
      clearTimeout(timeoutId);

      // Handle timeout
      if (error.name === 'AbortError') {
        throw new Error(`Table API Timeout: Request exceeded ${this.timeout}ms\nURL: ${url}`);
      }

      // Re-throw other errors
      throw error;
    }
  }

  /**
   * Health check - test connection to Table API
   * @returns {Promise<boolean>} True if API is accessible
   */
  async healthCheck() {
    try {
      // Try to list therapy_areas as a simple health check
      await this.list('therapy_areas', { limit: 1 });
      return true;
    } catch (error) {
      console.error('Table API health check failed:', error.message);
      return false;
    }
  }
}

/**
 * Create and configure Table API client from environment variables
 */
export function createTableApiClient(env) {
  const baseUrl = env.TABLE_API_BASE_URL;
  const bearerToken = env.TABLE_API_BEARER_TOKEN;
  const timeout = parseInt(env.FETCH_TIMEOUT_MS || '20000', 10);

  if (!baseUrl) {
    throw new Error('TABLE_API_BASE_URL environment variable is required');
  }

  return new TableApiClient({
    baseUrl,
    bearerToken,
    timeout
  });
}
