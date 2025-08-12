import jsforce from 'jsforce';

let conn;

/**
 * Initialize connection and login to Salesforce
 * @param {string} username - Salesforce username
 * @param {string} password - Salesforce password
 * @param {string} token - Salesforce security token
 * @returns {Promise<Object>} Connection info
 */
export async function login(username, password, token) {
    try {
        conn = new jsforce.Connection({
            // Use sandbox URL for development, production URL for production
            loginUrl: 'https://test.salesforce.com' // Change to https://login.salesforce.com for production
        });

        const userInfo = await conn.login(username, password + token);
        console.log('Successfully connected to Salesforce');
        return userInfo;
    } catch (error) {
        console.error('Failed to connect to Salesforce:', error);
        throw error;
    }
}

/**
 * Execute SOQL query
 * @param {string} soql - SOQL query string
 * @returns {Promise<Object>} Query results
 */
export async function queryRecords(soql) {
    try {
        if (!conn) {
            throw new Error('Not connected to Salesforce. Please login first.');
        }

        const result = await conn.query(soql);
        return result;
    } catch (error) {
        console.error('Query failed:', error);
        throw error;
    }
}

/**
 * Create a new record
 * @param {string} objectName - Salesforce object API name
 * @param {Object} data - Record data
 * @returns {Promise<Object>} Creation result
 */
export async function createRecord(objectName, data) {
    try {
        if (!conn) {
            throw new Error('Not connected to Salesforce. Please login first.');
        }

        const result = await conn.sobject(objectName).create(data);
        return result;
    } catch (error) {
        console.error('Create record failed:', error);
        throw error;
    }
}

/**
 * Update an existing record
 * @param {string} objectName - Salesforce object API name
 * @param {string} id - Record ID
 * @param {Object} data - Updated record data
 * @returns {Promise<Object>} Update result
 */
export async function updateRecord(objectName, id, data) {
    try {
        if (!conn) {
            throw new Error('Not connected to Salesforce. Please login first.');
        }

        const result = await conn.sobject(objectName).update({
            Id: id,
            ...data
        });
        return result;
    } catch (error) {
        console.error('Update record failed:', error);
        throw error;
    }
}

/**
 * Delete a record
 * @param {string} objectName - Salesforce object API name
 * @param {string} id - Record ID
 * @returns {Promise<Object>} Deletion result
 */
export async function deleteRecord(objectName, id) {
    try {
        if (!conn) {
            throw new Error('Not connected to Salesforce. Please login first.');
        }

        const result = await conn.sobject(objectName).destroy(id);
        return result;
    } catch (error) {
        console.error('Delete record failed:', error);
        throw error;
    }
}

/**
 * Get object metadata
 * @param {string} objectName - Salesforce object API name
 * @returns {Promise<Object>} Object metadata
 */
export async function getObjectMetadata(objectName) {
    try {
        if (!conn) {
            throw new Error('Not connected to Salesforce. Please login first.');
        }

        const metadata = await conn.sobject(objectName).describe();
        return metadata;
    } catch (error) {
        console.error('Get metadata failed:', error);
        throw error;
    }
}

/**
 * Check if connection is active
 * @returns {boolean} Connection status
 */
export function isConnected() {
    return conn && conn.accessToken;
}

/**
 * Get current connection instance
 * @returns {Object|null} JSForce connection instance
 */
export function getConnection() {
    return conn;
}
