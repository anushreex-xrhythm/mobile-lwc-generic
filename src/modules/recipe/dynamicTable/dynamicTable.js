/* eslint-disable no-alert */
/* eslint-disable no-restricted-globals */
/* eslint-disable @lwc/lwc/valid-api */
/* eslint-disable @lwc/lwc/no-api-reassignments */
import { LightningElement, api, track } from 'lwc';
import { queryRecords, deleteRecord } from 'services/salesforceApi';
import { validateSchema } from 'metadata/schemas';

export default class DynamicTable extends LightningElement {
    @api metadataConfig = {};
    @api records = [];
    @api enableSearch = true;
    @api enablePagination = true;
    @api pageSize = 25;
    @api autoLoad = true;

    @track _allRecords = [];
    @track _filteredRecords = [];
    @track _displayedRecords = [];
    @track selectedRows = [];
    @track searchTerm = '';
    @track sortedBy = '';
    @track sortedDirection = 'asc';
    @track currentPage = 1;
    @track isLoading = false;
    @track processedColumns = [];

    connectedCallback() {
        this.processMetadata();

        if (this.autoLoad && this.metadataConfig.objectApiName) {
            this.loadData();
        } else if (this.records && this.records.length > 0) {
            this.setRecords(this.records);
        }
    }

    get hasHeaderActions() {
        return (
            this.metadataConfig.actions &&
            this.metadataConfig.actions.length > 0
        );
    }

    get displayedRecords() {
        return this._displayedRecords;
    }

    get totalRecords() {
        return this._filteredRecords.length;
    }

    get totalPages() {
        return Math.ceil(this.totalRecords / this.pageSize);
    }

    get displayStartRecord() {
        if (this.totalRecords === 0) return 0;
        return (this.currentPage - 1) * this.pageSize + 1;
    }

    get displayEndRecord() {
        const endRecord = this.currentPage * this.pageSize;
        return Math.min(endRecord, this.totalRecords);
    }

    get isFirstPage() {
        return this.currentPage <= 1;
    }

    get isLastPage() {
        return this.currentPage >= this.totalPages;
    }

    get emptyStateMessage() {
        if (this.searchTerm) {
            return `No records found matching "${this.searchTerm}"`;
        }
        return this.metadataConfig.emptyStateMessage || 'No records to display';
    }

    processMetadata() {
        try {
            // Validate the schema
            validateSchema(this.metadataConfig, 'table');

            // Process columns
            this.processedColumns = this.metadataConfig.columns.map(
                (column) => ({
                    ...column,
                    sortable: column.sortable !== false, // Default to true
                    type: column.type || 'text',
                    cellAttributes: column.cellAttributes || {},
                    typeAttributes: column.typeAttributes || {}
                })
            );
        } catch (error) {
            console.error('Error processing metadata:', error);
            this.showError('Invalid table configuration');
        }
    }

    async loadData() {
        if (!this.metadataConfig.objectApiName) {
            console.warn('No object API name specified for auto-loading');
            return;
        }

        try {
            this.isLoading = true;

            // Build SOQL query from columns
            const fields = this.processedColumns
                .filter((col) => col.fieldName && col.type !== 'action')
                .map((col) => col.fieldName)
                .join(', ');

            const soql = `SELECT Id, ${fields} FROM ${this.metadataConfig.objectApiName} ORDER BY CreatedDate DESC LIMIT 1000`;

            const result = await queryRecords(soql);
            this.setRecords(result.records || []);
        } catch (error) {
            console.error('Error loading data:', error);
            this.showError(error.message || 'Failed to load data');
        } finally {
            this.isLoading = false;
        }
    }

    setRecords(records) {
        this._allRecords = records.map((record) => ({
            ...record,
            Id:
                record.Id ||
                record.id ||
                Math.random().toString(36).substr(2, 9)
        }));

        this.applyFilters();
        this.updateDisplayedRecords();
    }

    applyFilters() {
        let filtered = [...this._allRecords];

        // Apply search filter
        if (this.searchTerm) {
            const searchLower = this.searchTerm.toLowerCase();
            filtered = filtered.filter((record) => {
                return this.processedColumns.some((column) => {
                    if (!column.fieldName || column.type === 'action')
                        return false;
                    const value = record[column.fieldName];
                    return (
                        value &&
                        value.toString().toLowerCase().includes(searchLower)
                    );
                });
            });
        }

        // Apply sorting
        if (this.sortedBy) {
            filtered.sort((a, b) => {
                const aVal = a[this.sortedBy];
                const bVal = b[this.sortedBy];

                let result = 0;

                if (aVal < bVal) {
                    result = -1;
                } else if (aVal > bVal) {
                    result = 1;
                }

                return this.sortedDirection === 'desc' ? -result : result;
            });
        }

        this._filteredRecords = filtered;

        // Reset to first page when filters change
        this.currentPage = 1;
    }

    updateDisplayedRecords() {
        if (!this.enablePagination) {
            this._displayedRecords = [...this._filteredRecords];
            return;
        }

        const startIndex = (this.currentPage - 1) * this.pageSize;
        const endIndex = startIndex + this.pageSize;
        this._displayedRecords = this._filteredRecords.slice(
            startIndex,
            endIndex
        );
    }

    handleSearch(event) {
        this.searchTerm = event.target.value;
        this.applyFilters();
        this.updateDisplayedRecords();
    }

    handleSort(event) {
        this.sortedBy = event.detail.fieldName;
        this.sortedDirection = event.detail.sortDirection;

        this.applyFilters();
        this.updateDisplayedRecords();

        // Dispatch sort event
        this.dispatchEvent(
            new CustomEvent('sort', {
                detail: {
                    fieldName: this.sortedBy,
                    sortDirection: this.sortedDirection
                }
            })
        );
    }

    handleRowSelection(event) {
        this.selectedRows = event.detail.selectedRows || [];

        // Dispatch selection change event
        this.dispatchEvent(
            new CustomEvent('rowselection', {
                detail: {
                    selectedRows: this.selectedRows
                }
            })
        );
    }

    handleRowAction(event) {
        const actionName = event.detail.action.name;
        const row = event.detail.row;

        // Handle built-in actions
        switch (actionName) {
            case 'edit':
                this.handleEditRecord(row);
                break;
            case 'delete':
                this.handleDeleteRecord(row);
                break;
            case 'view':
                this.handleViewRecord(row);
                break;
            default:
                // Dispatch custom action event
                this.dispatchEvent(
                    new CustomEvent('rowaction', {
                        detail: {
                            action: actionName,
                            row: row
                        }
                    })
                );
        }
    }

    handleHeaderAction(event) {
        const actionName = event.target.name;

        // Handle built-in actions
        switch (actionName) {
            case 'createRecord':
            case 'create':
                this.handleCreateRecord();
                break;
            case 'refresh':
                this.refreshData();
                break;
            case 'export':
                this.handleExport();
                break;
            default:
                // Dispatch custom action event
                this.dispatchEvent(
                    new CustomEvent('headeraction', {
                        detail: {
                            action: actionName,
                            selectedRows: this.selectedRows
                        }
                    })
                );
        }
    }

    handleEditRecord(row) {
        this.dispatchEvent(
            new CustomEvent('editrecord', {
                detail: {
                    recordId: row.Id,
                    record: row
                }
            })
        );
    }

    async handleDeleteRecord(row) {
        // if (!confirm(`Are you sure you want to delete this ${this.metadataConfig.objectApiName}?`)) {
        //     return;
        // }

        try {
            this.isLoading = true;
            await deleteRecord(this.metadataConfig.objectApiName, row.Id);

            // Remove from local data
            this._allRecords = this._allRecords.filter(
                (record) => record.Id !== row.Id
            );
            this.applyFilters();
            this.updateDisplayedRecords();

            this.showSuccess('Record deleted successfully');
        } catch (error) {
            console.error('Error deleting record:', error);
            this.showError(error.message || 'Failed to delete record');
        } finally {
            this.isLoading = false;
        }
    }

    handleViewRecord(row) {
        this.dispatchEvent(
            new CustomEvent('viewrecord', {
                detail: {
                    recordId: row.Id,
                    record: row
                }
            })
        );
    }

    handleCreateRecord() {
        this.dispatchEvent(
            new CustomEvent('createrecord', {
                detail: {
                    objectApiName: this.metadataConfig.objectApiName
                }
            })
        );
    }

    async refreshData() {
        if (this.autoLoad && this.metadataConfig.objectApiName) {
            await this.loadData();
        } else {
            this.dispatchEvent(new CustomEvent('refresh'));
        }
    }

    handleExport() {
        // Simple CSV export
        try {
            const csvContent = this.generateCSV();
            this.downloadCSV(
                csvContent,
                `${this.metadataConfig.objectApiName || 'data'}.csv`
            );
        } catch (error) {
            console.error('Export error:', error);
            this.showError('Failed to export data');
        }
    }

    generateCSV() {
        const headers = this.processedColumns
            .filter((col) => col.type !== 'action')
            .map((col) => col.label);

        const rows = this._filteredRecords.map((record) =>
            this.processedColumns
                .filter((col) => col.type !== 'action')
                .map((col) => {
                    const value = record[col.fieldName] || '';
                    return `"${value.toString().replace(/"/g, '""')}"`;
                })
        );

        return [headers.join(','), ...rows.map((row) => row.join(','))].join(
            '\n'
        );
    }

    downloadCSV(content, filename) {
        const blob = new Blob([content], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        window.URL.revokeObjectURL(url);
    }

    handlePreviousPage() {
        if (!this.isFirstPage) {
            this.currentPage--;
            this.updateDisplayedRecords();
        }
    }

    handleNextPage() {
        if (!this.isLastPage) {
            this.currentPage++;
            this.updateDisplayedRecords();
        }
    }

    showSuccess(message) {
        console.log('Success:', message);
        this.dispatchEvent(
            new CustomEvent('showmessage', {
                detail: {
                    type: 'success',
                    message: message
                }
            })
        );
    }

    showError(message) {
        console.error('Error:', message);
        this.dispatchEvent(
            new CustomEvent('showmessage', {
                detail: {
                    type: 'error',
                    message: message
                }
            })
        );
    }

    // Public API methods
    @api
    refresh() {
        this.refreshData();
    }

    @api
    getSelectedRows() {
        return [...this.selectedRows];
    }

    @api
    clearSelection() {
        this.selectedRows = [];
        const datatable = this.template.querySelector('lightning-datatable');
        if (datatable) {
            datatable.setSelectedRows([]);
        }
    }

    @api
    addRecord(record) {
        this._allRecords.unshift(record);
        this.applyFilters();
        this.updateDisplayedRecords();
    }

    @api
    updateRecord(recordId, updates) {
        const index = this._allRecords.findIndex((r) => r.Id === recordId);
        if (index !== -1) {
            this._allRecords[index] = {
                ...this._allRecords[index],
                ...updates
            };
            this.applyFilters();
            this.updateDisplayedRecords();
        }
    }

    @api
    removeRecord(recordId) {
        this._allRecords = this._allRecords.filter((r) => r.Id !== recordId);
        this.applyFilters();
        this.updateDisplayedRecords();
    }
}
