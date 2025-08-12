/* eslint-disable @lwc/lwc/valid-api */
/* eslint-disable @lwc/lwc/no-api-reassignments */
import { LightningElement, api, track } from 'lwc';
import { createRecord, updateRecord } from 'services/salesforceApi';
import { validateSchema } from 'metadata/schemas';

export default class DynamicForm extends LightningElement {
    @api metadataConfig = {};
    @api recordId = ''; // For edit mode
    @api mode = 'create'; // create, edit, view

    @track _processedConfig = {};
    @track _formData = {};
    @track isLoading = false;
    @track errors = {};

    connectedCallback() {
        this.processMetadata();
        if (this.recordId && this.mode !== 'create') {
            this.loadRecord();
        }
    }

    get hasActions() {
        return (
            this.metadataConfig.actions &&
            this.metadataConfig.actions.length > 0
        );
    }

    processMetadata() {
        try {
            // Validate the schema
            validateSchema(this.metadataConfig, 'form');

            // Process the configuration
            this._processedConfig = {
                ...this.metadataConfig,
                sections: this.metadataConfig.sections.map((section) => ({
                    ...section,
                    fields: section.fields.map((field) =>
                        this.processField(field)
                    )
                }))
            };

            // Initialize form data
            this.initializeFormData();
        } catch (error) {
            console.error('Error processing metadata:', error);
            this.showError('Invalid form configuration');
        }
    }

    processField(field) {
        const processedField = {
            ...field,
            uniqueId: `field-${field.apiName}-${Math.random().toString(36).substr(2, 9)}`,
            value: field.defaultValue || '',
            displayValue: field.defaultValue || '', // For lookups
            checked: field.defaultValue === true, // For checkboxes
            isTextType: this.isTextType(field.type),
            isTextarea: field.type === 'textarea',
            isPicklist: field.type === 'picklist',
            isCheckbox: field.type === 'checkbox',
            isLookup: field.type === 'lookup',
            rows: field.rows || 4
        };

        // Set initial form data
        this._formData[field.apiName] = processedField.value;

        return processedField;
    }

    isTextType(type) {
        const textTypes = [
            'text',
            'email',
            'tel',
            'url',
            'password',
            'search',
            'number',
            'date',
            'datetime-local',
            'time',
            'color'
        ];
        return !type || textTypes.includes(type);
    }

    initializeFormData() {
        this._formData = {};
        this._processedConfig.sections?.forEach((section) => {
            section.fields.forEach((field) => {
                this._formData[field.apiName] = field.value;
            });
        });
    }

    async loadRecord() {
        if (!this.recordId || !this.metadataConfig.objectApiName) return;

        try {
            this.isLoading = true;

            // In a real implementation, you would load the record data here
            // For now, we'll simulate loading

            // Example: const record = await queryRecords(`SELECT ${fieldList} FROM ${this.metadataConfig.objectApiName} WHERE Id = '${this.recordId}'`);

            console.log('Loading record:', this.recordId);
        } catch (error) {
            console.error('Error loading record:', error);
            this.showError('Failed to load record');
        } finally {
            this.isLoading = false;
        }
    }

    handleFieldChange(event) {
        const fieldName = event.target.name;
        const value =
            event.target.type === 'checkbox'
                ? event.target.checked
                : event.target.value;

        // Update form data
        this._formData[fieldName] = value;

        // Update the field value in processed config
        this._processedConfig.sections.forEach((section) => {
            const field = section.fields.find((f) => f.apiName === fieldName);
            if (field) {
                if (event.target.type === 'checkbox') {
                    field.checked = value;
                } else {
                    field.value = value;
                }
            }
        });

        // Clear any existing errors for this field
        if (this.errors[fieldName]) {
            delete this.errors[fieldName];
        }

        // Dispatch field change event
        this.dispatchEvent(
            new CustomEvent('fieldchange', {
                detail: {
                    fieldName: fieldName,
                    value: value,
                    formData: { ...this._formData }
                }
            })
        );
    }

    handleLookupChange(event) {
        const fieldName = event.target.name;
        const searchTerm = event.target.value;

        // Update display value
        this._processedConfig.sections.forEach((section) => {
            const field = section.fields.find((f) => f.apiName === fieldName);
            if (field) {
                field.displayValue = searchTerm;
            }
        });

        // In a real implementation, you would perform lookup search here
        console.log('Lookup search for:', fieldName, searchTerm);

        // Dispatch lookup search event
        this.dispatchEvent(
            new CustomEvent('lookupchange', {
                detail: {
                    fieldName: fieldName,
                    searchTerm: searchTerm,
                    objectApiName: this._processedConfig.sections
                        .flatMap((s) => s.fields)
                        .find((f) => f.apiName === fieldName)?.objectApiName
                }
            })
        );
    }

    handleSubmit(event) {
        event.preventDefault();

        // Validate form
        if (!this.validateForm()) {
            return;
        }

        // Let the action handler deal with submission
        const submitAction = this.metadataConfig.actions?.find(
            (action) =>
                action.action === 'saveRecord' || action.action === 'save'
        );

        if (submitAction) {
            this.handleAction({ target: { name: submitAction.action } });
        }
    }

    async handleAction(event) {
        const actionName = event.target.name;

        try {
            this.isLoading = true;

            switch (actionName) {
                case 'saveRecord':
                case 'save':
                    await this.saveRecord();
                    break;
                case 'saveAndNew':
                    await this.saveRecord();
                    this.resetForm();
                    break;
                case 'cancel':
                    this.cancel();
                    break;
                default:
                    // Dispatch custom action event
                    this.dispatchEvent(
                        new CustomEvent('action', {
                            detail: {
                                action: actionName,
                                formData: { ...this._formData },
                                recordId: this.recordId
                            }
                        })
                    );
            }
        } catch (error) {
            console.error('Action error:', error);
            this.showError(error.message || 'An error occurred');
        } finally {
            this.isLoading = false;
        }
    }

    async saveRecord() {
        if (!this.validateForm()) {
            throw new Error('Please fix the validation errors');
        }

        const objectApiName = this.metadataConfig.objectApiName;
        if (!objectApiName) {
            throw new Error('Object API name is required');
        }

        let result;
        if (this.mode === 'create' || !this.recordId) {
            // Create new record
            result = await createRecord(objectApiName, this._formData);
            // eslint-disable-next-line @lwc/lwc/no-api-reassignments
            this.recordId = result.id;
        } else {
            // Update existing record
            result = await updateRecord(
                objectApiName,
                this.recordId,
                this._formData
            );
        }

        // Dispatch success event
        this.dispatchEvent(
            new CustomEvent('save', {
                detail: {
                    recordId: this.recordId,
                    formData: { ...this._formData },
                    result: result
                }
            })
        );

        this.showSuccess('Record saved successfully');
        return result;
    }

    validateForm() {
        let isValid = true;
        const errors = {};

        // Validate each field
        this._processedConfig.sections.forEach((section) => {
            section.fields.forEach((field) => {
                const value = this._formData[field.apiName];

                // Required field validation
                if (field.required && (!value || value === '')) {
                    errors[field.apiName] = 'This field is required';
                    isValid = false;
                }

                // Email validation
                if (
                    field.type === 'email' &&
                    value &&
                    !this.isValidEmail(value)
                ) {
                    errors[field.apiName] =
                        'Please enter a valid email address';
                    isValid = false;
                }

                // URL validation
                if (field.type === 'url' && value && !this.isValidUrl(value)) {
                    errors[field.apiName] = 'Please enter a valid URL';
                    isValid = false;
                }
            });
        });

        this.errors = errors;
        return isValid;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    isValidUrl(url) {
        try {
            // eslint-disable-next-line no-new
            new URL(url);
            return true;
        } catch {
            return false;
        }
    }

    resetForm() {
        this.initializeFormData();
        this.processMetadata();
        this.errors = {};
        // eslint-disable-next-line @lwc/lwc/no-api-reassignments
        this.recordId = '';
        // eslint-disable-next-line @lwc/lwc/no-api-reassignments
        this.mode = 'create';
    }

    cancel() {
        this.dispatchEvent(
            new CustomEvent('cancel', {
                detail: {
                    recordId: this.recordId,
                    formData: { ...this._formData }
                }
            })
        );
    }

    showSuccess(message) {
        // In a real implementation, you might use lightning-platform-show-toast-event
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
    getFormData() {
        return { ...this._formData };
    }

    @api
    setFormData(data) {
        this._formData = { ...data };
        this.processMetadata();
    }

    @api
    validate() {
        return this.validateForm();
    }

    @api
    reset() {
        this.resetForm();
    }
}
