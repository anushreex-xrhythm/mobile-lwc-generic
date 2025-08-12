/* eslint-disable @lwc/lwc/no-api-reassignments */
/* eslint-disable @lwc/lwc/valid-api */
import { LightningElement, api, track } from 'lwc';

export default class LightningDatatable extends LightningElement {
    @api columns = [];
    @api data = [];
    @api title = '';
    @api enableRowSelection = false;
    @api maxRowSelection = 200;
    @api selectedRows = [];
    @api sortedBy = '';
    @api sortedDirection = 'asc';
    @api hideCheckboxColumn = false;
    @api showRowNumberColumn = false;
    @api resizeColumnDisabled = false;
    @api enableInfiniteLoading = false;
    @api loadMoreOffset = 20;
    @api isLoading = false;
    @api emptyStateMessage = 'No items to display.';

    @track _processedData = [];
    @track _selectedRowKeys = new Set();
    @track _sortedBy = '';
    @track _sortedDirection = 'asc';

    connectedCallback() {
        this.processData();
        this.processColumns();
    }

    get computedTableClass() {
        let classes = [
            'slds-table',
            'slds-table_cell-buffer',
            'slds-table_bordered'
        ];

        if (this.enableRowSelection) {
            classes.push('slds-table_col-bordered');
        }

        return classes.join(' ');
    }

    get displayedData() {
        return this._processedData;
    }

    get isEmpty() {
        return !this.isLoading && (!this.data || this.data.length === 0);
    }

    get allRowsSelected() {
        return (
            this._processedData.length > 0 &&
            this._processedData.every((row) => row.selected)
        );
    }

    processData() {
        if (!this.data || !Array.isArray(this.data)) {
            this._processedData = [];
            return;
        }

        this._processedData = this.data.map((row, index) => {
            const rowId = row.Id || row.id || `row-${index}`;
            const isSelected = this._selectedRowKeys.has(rowId);

            return {
                id: rowId,
                data: row,
                selected: isSelected,
                checkboxId: `checkbox-${rowId}`,
                computedRowClass: this.getRowClass(isSelected),
                computedEmailHref: this.getEmailHrefs(row),
                computedPhoneHref: this.getPhoneHrefs(row)
            };
        });

        // Apply sorting if specified
        if (this._sortedBy) {
            this.applySorting();
        }
    }

    processColumns() {
        if (!this.columns || !Array.isArray(this.columns)) {
            return;
        }

        this.columns = this.columns.map((column) => ({
            ...column,
            headerClass: this.getHeaderClass(column),
            cellClass: this.getCellClass(column),
            isText: this.isTextColumn(column),
            isEmail: column.type === 'email',
            isPhone: column.type === 'phone',
            isAction: column.type === 'action',
            sortTitle: `Sort by ${column.label}`
        }));
    }

    getRowClass(isSelected) {
        let classes = ['slds-hint-parent'];
        if (isSelected) {
            classes.push('slds-is-selected');
        }
        return classes.join(' ');
    }

    getHeaderClass(column) {
        let classes = ['slds-is-resizable', 'slds-is-sortable'];
        if (column.type === 'action') {
            classes.push('slds-cell-shrink');
        }
        return classes.join(' ');
    }

    getCellClass(column) {
        let classes = ['slds-cell-wrap'];
        if (column.type === 'action') {
            classes.push('slds-cell-shrink');
        }
        return classes.join(' ');
    }

    isTextColumn(column) {
        const textTypes = [
            'text',
            'number',
            'currency',
            'percent',
            'date',
            'datetime'
        ];
        return !column.type || textTypes.includes(column.type);
    }

    getEmailHrefs(row) {
        const hrefs = {};
        this.columns.forEach((column) => {
            if (column.type === 'email' && row[column.fieldName]) {
                hrefs[column.fieldName] = `mailto:${row[column.fieldName]}`;
            }
        });
        return hrefs;
    }

    getPhoneHrefs(row) {
        const hrefs = {};
        this.columns.forEach((column) => {
            if (column.type === 'phone' && row[column.fieldName]) {
                hrefs[column.fieldName] = `tel:${row[column.fieldName]}`;
            }
        });
        return hrefs;
    }

    handleSelectAll(event) {
        const isChecked = event.target.checked;

        if (isChecked) {
            // Select all rows
            this._selectedRowKeys.clear();
            this._processedData.forEach((row) => {
                this._selectedRowKeys.add(row.id);
                row.selected = true;
            });
        } else {
            // Deselect all rows
            this._selectedRowKeys.clear();
            this._processedData.forEach((row) => {
                row.selected = false;
            });
        }

        this.updateSelectedRows();
        this.dispatchSelectionChangeEvent();
    }

    handleRowSelection(event) {
        const rowKey = event.target.dataset.rowKey;
        const isChecked = event.target.checked;

        // Check max selection limit
        if (isChecked && this._selectedRowKeys.size >= this.maxRowSelection) {
            event.target.checked = false;
            return;
        }

        // Update selection state
        const row = this._processedData.find((r) => r.id === rowKey);
        if (row) {
            row.selected = isChecked;
            if (isChecked) {
                this._selectedRowKeys.add(rowKey);
            } else {
                this._selectedRowKeys.delete(rowKey);
            }
        }

        this.updateSelectedRows();
        this.dispatchSelectionChangeEvent();
    }

    handleSort(event) {
        const fieldName = event.target.dataset.field;

        // Toggle direction if same field, otherwise default to ascending
        if (this._sortedBy === fieldName) {
            this._sortedDirection =
                this._sortedDirection === 'asc' ? 'desc' : 'asc';
        } else {
            this._sortedBy = fieldName;
            this._sortedDirection = 'asc';
        }

        this.applySorting();
        this.dispatchSortEvent();
    }

    applySorting() {
        if (!this._sortedBy) return;

        this._processedData.sort((a, b) => {
            const aVal = a.data[this._sortedBy];
            const bVal = b.data[this._sortedBy];

            let result = 0;

            if (aVal < bVal) {
                result = -1;
            } else if (aVal > bVal) {
                result = 1;
            }

            return this._sortedDirection === 'desc' ? -result : result;
        });
    }

    handleRowAction(event) {
        const rowKey = event.target.dataset.rowKey;
        const row = this.data.find((r) => (r.Id || r.id) === rowKey);

        this.dispatchEvent(
            new CustomEvent('rowaction', {
                detail: {
                    action: { name: 'show_details' }, // This would be dynamic based on action clicked
                    row: row
                }
            })
        );
    }

    updateSelectedRows() {
        // eslint-disable-next-line @lwc/lwc/no-api-reassignments
        this.selectedRows = Array.from(this._selectedRowKeys);
    }

    dispatchSelectionChangeEvent() {
        this.dispatchEvent(
            new CustomEvent('rowselection', {
                detail: {
                    selectedRows: this.selectedRows
                }
            })
        );
    }

    dispatchSortEvent() {
        this.dispatchEvent(
            new CustomEvent('sort', {
                detail: {
                    fieldName: this._sortedBy,
                    sortDirection: this._sortedDirection
                }
            })
        );
    }

    @api
    getSelectedRows() {
        return this._processedData
            .filter((row) => row.selected)
            .map((row) => row.data);
    }

    @api
    setSelectedRows(rowKeys) {
        this._selectedRowKeys = new Set(rowKeys);
        this.processData();
        this.updateSelectedRows();
    }
}
