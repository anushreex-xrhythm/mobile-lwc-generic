/**
 * JSON Schema definitions for metadata-driven rendering
 * These schemas define the structure for forms, tables, and other UI components
 */

/**
 * Example Form Schema for Account creation
 */
export const accountFormSchema = {
    type: 'form',
    objectApiName: 'Account',
    title: 'Create New Account',
    sections: [
        {
            label: 'Account Information',
            fields: [
                {
                    apiName: 'Name',
                    label: 'Account Name',
                    type: 'text',
                    required: true,
                    placeholder: 'Enter account name'
                },
                {
                    apiName: 'Industry',
                    label: 'Industry',
                    type: 'picklist',
                    options: [
                        { label: 'Banking', value: 'Banking' },
                        { label: 'Technology', value: 'Technology' },
                        { label: 'Healthcare', value: 'Healthcare' },
                        { label: 'Manufacturing', value: 'Manufacturing' },
                        { label: 'Retail', value: 'Retail' }
                    ]
                },
                {
                    apiName: 'Phone',
                    label: 'Phone Number',
                    type: 'tel',
                    placeholder: '+1 (555) 123-4567'
                },
                {
                    apiName: 'Website',
                    label: 'Website',
                    type: 'url',
                    placeholder: 'https://www.example.com'
                }
            ]
        },
        {
            label: 'Address Information',
            fields: [
                {
                    apiName: 'BillingStreet',
                    label: 'Billing Street',
                    type: 'textarea',
                    placeholder: 'Enter billing address'
                },
                {
                    apiName: 'BillingCity',
                    label: 'Billing City',
                    type: 'text',
                    placeholder: 'Enter city'
                },
                {
                    apiName: 'BillingState',
                    label: 'Billing State',
                    type: 'text',
                    placeholder: 'Enter state'
                },
                {
                    apiName: 'BillingPostalCode',
                    label: 'Billing Postal Code',
                    type: 'text',
                    placeholder: 'Enter postal code'
                }
            ]
        }
    ],
    actions: [
        { label: 'Save', variant: 'brand', action: 'saveRecord' },
        { label: 'Save & New', variant: 'neutral', action: 'saveAndNew' },
        { label: 'Cancel', variant: 'neutral', action: 'cancel' }
    ]
};

/**
 * Example Table Schema for Contact list
 */
export const contactTableSchema = {
    type: 'table',
    objectApiName: 'Contact',
    title: 'Contact List',
    columns: [
        {
            label: 'First Name',
            fieldName: 'FirstName',
            type: 'text',
            sortable: true
        },
        {
            label: 'Last Name',
            fieldName: 'LastName',
            type: 'text',
            sortable: true
        },
        {
            label: 'Email',
            fieldName: 'Email',
            type: 'email',
            sortable: true
        },
        {
            label: 'Phone',
            fieldName: 'Phone',
            type: 'phone',
            sortable: false
        },
        {
            label: 'Account',
            fieldName: 'AccountName',
            type: 'text',
            sortable: true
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
        { label: 'New Contact', variant: 'brand', action: 'createContact' },
        { label: 'Import', variant: 'neutral', action: 'import' }
    ],
    enableInfiniteLoading: true,
    maxRowSelection: 10
};

/**
 * Example Form Schema for Contact creation
 */
export const contactFormSchema = {
    type: 'form',
    objectApiName: 'Contact',
    title: 'Create New Contact',
    sections: [
        {
            label: 'Name Information',
            fields: [
                {
                    apiName: 'FirstName',
                    label: 'First Name',
                    type: 'text',
                    required: true,
                    placeholder: 'Enter first name'
                },
                {
                    apiName: 'LastName',
                    label: 'Last Name',
                    type: 'text',
                    required: true,
                    placeholder: 'Enter last name'
                },
                {
                    apiName: 'Title',
                    label: 'Title',
                    type: 'text',
                    placeholder: 'Job title'
                }
            ]
        },
        {
            label: 'Contact Information',
            fields: [
                {
                    apiName: 'Email',
                    label: 'Email',
                    type: 'email',
                    required: true,
                    placeholder: 'name@company.com'
                },
                {
                    apiName: 'Phone',
                    label: 'Phone',
                    type: 'tel',
                    placeholder: '+1 (555) 123-4567'
                },
                {
                    apiName: 'AccountId',
                    label: 'Account',
                    type: 'lookup',
                    objectApiName: 'Account',
                    placeholder: 'Search Accounts...'
                }
            ]
        }
    ],
    actions: [
        { label: 'Save', variant: 'brand', action: 'saveRecord' },
        { label: 'Save & New', variant: 'neutral', action: 'saveAndNew' },
        { label: 'Cancel', variant: 'neutral', action: 'cancel' }
    ]
};

/**
 * Schema validation utility
 */
export function validateSchema(schema, type) {
    const requiredFields = {
        form: ['type', 'objectApiName', 'title', 'sections', 'actions'],
        table: ['type', 'objectApiName', 'title', 'columns', 'actions']
    };

    const required = requiredFields[type];
    if (!required) {
        throw new Error(`Unknown schema type: ${type}`);
    }

    for (const field of required) {
        if (!schema[field]) {
            throw new Error(`Missing required field: ${field}`);
        }
    }

    return true;
}
