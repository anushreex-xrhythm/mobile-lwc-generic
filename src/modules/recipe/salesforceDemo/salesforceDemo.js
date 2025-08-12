/* eslint-disable @lwc/lwc/no-async-operation */
/* eslint-disable @lwc/lwc/valid-api */
import { LightningElement, track } from 'lwc';
import { login, queryRecords, isConnected } from 'services/salesforceApi';
import {
    accountFormSchema,
    contactFormSchema,
    contactTableSchema
} from 'metadata/schemas';

export default class SalesforceDemo extends LightningElement {
    @track credentials = {
        username: '',
        password: '',
        token: ''
    };

    @track isConnecting = false;
    @track currentFormConfig = accountFormSchema;
    @track currentTableConfig = contactTableSchema;
    @track soqlQuery = 'SELECT Id, Name, Industry, Phone FROM Account LIMIT 10';
    @track queryResult = null;
    @track isQuerying = false;
    @track showToast = false;
    @track toastMessage = '';
    @track toastType = 'info';
    @track currentFormType = 'account';
    @track currentTableType = 'contact';
    @track autoLoadTable = true;

    get isConnected() {
        return isConnected();
    }

    get accountFormActive() {
        return this.currentFormType === 'account' ? 'brand' : 'neutral';
    }

    get contactFormActive() {
        return this.currentFormType === 'contact' ? 'brand' : 'neutral';
    }

    get contactTableActive() {
        return this.currentTableType === 'contact' ? 'brand' : 'neutral';
    }

    get accountTableActive() {
        return this.currentTableType === 'account' ? 'brand' : 'neutral';
    }

    get queryResultText() {
        return JSON.stringify(this.queryResult, null, 2);
    }

    get toastClass() {
        const baseClass = 'slds-notify slds-notify_toast slds-m-top_medium';
        switch (this.toastType) {
            case 'success':
                return `${baseClass} slds-theme_success`;
            case 'error':
                return `${baseClass} slds-theme_error`;
            case 'warning':
                return `${baseClass} slds-theme_warning`;
            default:
                return `${baseClass} slds-theme_info`;
        }
    }

    handleCredentialChange(event) {
        const { name, value } = event.target;
        this.credentials = { ...this.credentials, [name]: value };
    }

    async handleConnect() {
        if (
            !this.credentials.username ||
            !this.credentials.password ||
            !this.credentials.token
        ) {
            this.showToastMessage(
                'Please fill in all credential fields',
                'error'
            );
            return;
        }

        try {
            this.isConnecting = true;
            await login(
                this.credentials.username,
                this.credentials.password,
                this.credentials.token
            );
            this.showToastMessage(
                'Successfully connected to Salesforce!',
                'success'
            );
        } catch (error) {
            console.error('Connection failed:', error);
            this.showToastMessage(
                `Connection failed: ${error.message}`,
                'error'
            );
        } finally {
            this.isConnecting = false;
        }
    }

    handleDisconnect() {
        // In a real implementation, you would have a disconnect method
        window.location.reload();
    }

    showAccountForm() {
        this.currentFormType = 'account';
        this.currentFormConfig = accountFormSchema;
    }

    showContactForm() {
        this.currentFormType = 'contact';
        this.currentFormConfig = contactFormSchema;
    }

    showContactTable() {
        this.currentTableType = 'contact';
        this.currentTableConfig = contactTableSchema;
        this.autoLoadTable = true;
    }

    showAccountTable() {
        this.currentTableType = 'account';
        this.currentTableConfig = {
            type: 'table',
            objectApiName: 'Account',
            title: 'Account List',
            columns: [
                {
                    label: 'Account Name',
                    fieldName: 'Name',
                    type: 'text',
                    sortable: true
                },
                {
                    label: 'Industry',
                    fieldName: 'Industry',
                    type: 'text',
                    sortable: true
                },
                {
                    label: 'Phone',
                    fieldName: 'Phone',
                    type: 'phone',
                    sortable: false
                },
                {
                    label: 'Website',
                    fieldName: 'Website',
                    type: 'url',
                    sortable: false
                },
                {
                    type: 'action',
                    typeAttributes: {
                        rowActions: [
                            { label: 'View', name: 'view' },
                            { label: 'Edit', name: 'edit' },
                            { label: 'Delete', name: 'delete' }
                        ]
                    }
                }
            ],
            actions: [
                {
                    label: 'New Account',
                    variant: 'brand',
                    action: 'createAccount'
                },
                { label: 'Refresh', variant: 'neutral', action: 'refresh' }
            ],
            enableInfiniteLoading: false,
            maxRowSelection: 10
        };
        this.autoLoadTable = true;
    }

    handleFormAction(event) {
        const { action, formData } = event.detail;
        console.log('Form action:', action, formData);

        switch (action) {
            case 'cancel':
                this.showToastMessage('Form cancelled', 'info');
                break;
            default:
                console.log('Custom form action:', action);
        }
    }

    handleFormSave(event) {
        const { recordId, formData, result } = event.detail;
        console.log('Form saved:', { recordId, formData, result });
        this.showToastMessage(
            `${this.currentFormType} saved successfully!`,
            'success'
        );

        // Refresh the table if it's showing the same object type
        this.refreshCurrentTable();
    }

    handleCreateRecord(event) {
        const { objectApiName } = event.detail;
        console.log('Create record requested for:', objectApiName);

        // Switch to the appropriate form
        if (objectApiName === 'Account') {
            this.showAccountForm();
        } else if (objectApiName === 'Contact') {
            this.showContactForm();
        }

        this.showToastMessage(
            `Create new ${objectApiName} form loaded`,
            'info'
        );
    }

    handleEditRecord(event) {
        const { recordId, record } = event.detail;
        console.log('Edit record requested:', { recordId, record });
        this.showToastMessage(
            `Edit functionality would open for record ${recordId}`,
            'info'
        );
    }

    handleRowAction(event) {
        const { action, row } = event.detail;
        console.log('Row action:', action, row);

        switch (action) {
            case 'view':
                this.showToastMessage(
                    `Viewing record: ${row.Name || row.Id}`,
                    'info'
                );
                break;
            case 'edit':
                this.showToastMessage(
                    `Editing record: ${row.Name || row.Id}`,
                    'info'
                );
                break;
            default:
                this.showToastMessage(`Custom action: ${action}`, 'info');
        }
    }

    handleMessage(event) {
        const { type, message } = event.detail;
        this.showToastMessage(message, type);
    }

    handleSoqlChange(event) {
        this.soqlQuery = event.target.value;
    }

    async executeQuery() {
        if (!this.soqlQuery.trim()) {
            this.showToastMessage('Please enter a SOQL query', 'error');
            return;
        }

        try {
            this.isQuerying = true;
            this.queryResult = await queryRecords(this.soqlQuery);
            this.showToastMessage(
                `Query executed successfully. Found ${this.queryResult.totalSize} records.`,
                'success'
            );
        } catch (error) {
            console.error('Query failed:', error);
            this.showToastMessage(`Query failed: ${error.message}`, 'error');
            this.queryResult = null;
        } finally {
            this.isQuerying = false;
        }
    }

    refreshCurrentTable() {
        const dynamicTable = this.template.querySelector(
            'recipe-dynamic-table'
        );
        if (dynamicTable) {
            dynamicTable.refresh();
        }
    }

    showToastMessage(message, type = 'info') {
        this.toastMessage = message;
        this.toastType = type;
        this.showToast = true;

        // Auto-hide after 3 seconds
        setTimeout(() => {
            this.showToast = false;
        }, 3000);
    }

    // Sample data for demonstration
    get sampleAccountData() {
        return [
            {
                Id: 'sample-001',
                Name: 'Sample Account 1',
                Industry: 'Technology',
                Phone: '(555) 123-4567',
                Website: 'https://example.com'
            },
            {
                Id: 'sample-002',
                Name: 'Sample Account 2',
                Industry: 'Healthcare',
                Phone: '(555) 987-6543',
                Website: 'https://sample.org'
            }
        ];
    }

    get sampleContactData() {
        return [
            {
                Id: 'contact-001',
                FirstName: 'John',
                LastName: 'Doe',
                Email: 'john.doe@example.com',
                Phone: '(555) 111-2222',
                AccountName: 'Sample Account 1'
            },
            {
                Id: 'contact-002',
                FirstName: 'Jane',
                LastName: 'Smith',
                Email: 'jane.smith@sample.org',
                Phone: '(555) 333-4444',
                AccountName: 'Sample Account 2'
            }
        ];
    }
}
